import asyncio
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from fastapi import HTTPException
from starlette.requests import Request

from backend.api.sync import SyncBatch, SyncMutation, sync_batch
from backend.core.security import AuthenticatedUser, UserMembership, get_current_user, require_tenant_context


class FakeTableQuery:
    def __init__(self, table_name, data_store, inserts_log):
        self.table_name = table_name
        self.data_store = data_store
        self.inserts_log = inserts_log
        self.filters = []
        self._single = False
        self._limit = None
        self._insert_payload = None
        self._upsert_payload = None

    def select(self, *_args, **_kwargs):
        return self

    def eq(self, key, value):
        self.filters.append((key, value))
        return self

    def ilike(self, key, value):
        self.filters.append((key, value.lower()))
        return self

    def limit(self, count):
        self._limit = count
        return self

    def single(self):
        self._single = True
        return self

    def insert(self, payload):
        self._insert_payload = payload
        self.inserts_log.append((self.table_name, "insert", payload))
        return self

    def upsert(self, payload, **_kwargs):
        self._upsert_payload = payload
        self.inserts_log.append((self.table_name, "upsert", payload))
        return self

    def execute(self):
        if self._insert_payload is not None or self._upsert_payload is not None:
            return SimpleNamespace(data=[self._insert_payload or self._upsert_payload])

        rows = list(self.data_store.get(self.table_name, []))
        for key, value in self.filters:
            rows = [r for r in rows if str(r.get(key, "")).lower() == str(value).lower()]
        if self._limit is not None:
            rows = rows[: self._limit]
        if self._single:
            return SimpleNamespace(data=rows[0] if rows else None)
        return SimpleNamespace(data=rows)


class FakeSupabase:
    def __init__(self, data_store, auth_user=None):
        self.data_store = data_store
        self.inserts_log = []
        self.auth = SimpleNamespace(
            get_user=lambda _token: SimpleNamespace(user=auth_user)
        )

    def table(self, name):
        return FakeTableQuery(name, self.data_store, self.inserts_log)


class SecurityAndSyncTests(unittest.TestCase):
    def test_get_current_user_handles_postgrest_response_without_user_attr(self):
        fake_db = FakeSupabase(
            {
                "users": [
                    {
                        "id": "u-1",
                        "auth_id": "auth-1",
                        "email": "admissions@pilot.orbitus.study",
                        "full_name": "Admissions Lead",
                        "school_id": "school-1",
                        "is_superadmin": False,
                        "mfa_enabled": False,
                    }
                ],
                "memberships": [
                    {
                        "id": "mem-1",
                        "user_id": "u-1",
                        "school_id": "school-1",
                        "status": "active",
                        "is_default": True,
                        "schools": {"name": "Pilot Academy"},
                    }
                ],
                "membership_roles": [
                    {
                        "membership_id": "mem-1",
                        "roles": {"name": "admissions_officer"},
                    }
                ],
            },
            auth_user=SimpleNamespace(id="auth-1", app_metadata={"school_id": "school-1"}),
        )

        with patch("backend.core.security.get_supabase", return_value=fake_db):
            resolved = asyncio.run(
                get_current_user(auth_id="auth-1", authorization="Bearer test-token")
            )

        self.assertEqual(resolved.user_id, "u-1")
        self.assertEqual(resolved.tenant_id, "school-1")
        self.assertEqual(resolved.memberships[0].roles, ["admissions_officer"])

    def test_require_tenant_context_enforces_role_boundaries(self):
        dep = require_tenant_context("admin", "admissions_officer")
        req = Request({"type": "http", "headers": []})

        student_user = AuthenticatedUser(
            auth_id="auth-2",
            user_id="u-2",
            full_name="Student User",
            memberships=[
                UserMembership(
                    membership_id="m-2",
                    school_id="school-1",
                    status="active",
                    is_default=True,
                    roles=["student"],
                )
            ],
        )
        with self.assertRaises(HTTPException) as ctx:
            asyncio.run(dep(req, student_user))
        self.assertEqual(ctx.exception.status_code, 403)

        admissions_user = AuthenticatedUser(
            auth_id="auth-3",
            user_id="u-3",
            full_name="Admissions User",
            memberships=[
                UserMembership(
                    membership_id="m-3",
                    school_id="school-1",
                    status="active",
                    is_default=True,
                    roles=["admissions_officer"],
                )
            ],
        )
        tenant_ctx = asyncio.run(dep(req, admissions_user))
        self.assertEqual(tenant_ctx.school_id, "school-1")
        self.assertEqual(tenant_ctx.roles, ["admissions_officer"])

    def test_sync_batch_writes_valid_notice_columns_and_skips_duplicates(self):
        fake_db = FakeSupabase(
            {
                "sync_receipts": [
                    {"tenant_id": "school-1", "mutation_id": "existing-mutation-0001"}
                ]
            }
        )
        ctx = SimpleNamespace(school_id="school-1", user_id="u-1")
        batch = SyncBatch(
            mutations=[
                SyncMutation(
                    mutation_id="existing-mutation-0001",
                    entity_type="notice",
                    payload={"title": "Old", "content": "Already synced"},
                ),
                SyncMutation(
                    mutation_id="new-notice-mutation-0002",
                    entity_type="notice",
                    payload={"title": "Holiday", "content": "School closed Friday", "priority": "high"},
                ),
            ]
        )

        with patch("backend.api.sync.get_supabase", return_value=fake_db):
            res = asyncio.run(sync_batch(batch, context=ctx))

        self.assertEqual(res["skipped"], ["existing-mutation-0001"])
        self.assertEqual(res["processed"], ["new-notice-mutation-0002"])
        self.assertEqual(res["errors"], [])

        notice_insert = [entry for entry in fake_db.inserts_log if entry[0] == "notices"][0][2]
        self.assertIn("content", notice_insert)
        self.assertIn("target_roles", notice_insert)
        self.assertIn("published_by", notice_insert)
        self.assertNotIn("body", notice_insert)
        self.assertNotIn("created_by", notice_insert)


if __name__ == "__main__":
    unittest.main()
