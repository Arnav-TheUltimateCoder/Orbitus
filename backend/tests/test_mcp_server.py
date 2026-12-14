"""Unit tests for Orbitus MCP Server registration and RBAC guards."""

import asyncio
import base64
import hashlib
import hmac
import json
import os
import time
import unittest

from backend.mcp_server.context import OrbitusMCPContext, require_roles
from backend.mcp_server.oauth import OrbitusTokenVerifier
from backend.mcp_server.server import mcp


def _make_test_jwt(payload: dict, secret: str) -> str:
    def b64(data: bytes) -> str:
        return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")

    h = b64(json.dumps({"alg": "HS256", "typ": "JWT"}).encode("utf-8"))
    p = b64(json.dumps(payload).encode("utf-8"))
    sig = hmac.new(secret.encode("utf-8"), f"{h}.{p}".encode("utf-8"), hashlib.sha256).digest()
    return f"{h}.{p}.{b64(sig)}"


class TestOrbitusMCPServer(unittest.TestCase):
    def test_tools_registered(self):
        tools = asyncio.run(mcp.list_tools())
        names = {t.name for t in tools}
        expected = {
            "get_my_context",
            "get_campus_overview",
            "search_students",
            "list_users_for_messaging",
            "send_message",
            "publish_notice",
            "get_fee_status",
            "send_fee_reminder",
            "record_fee_payment",
            "get_attendance_report",
            "mark_attendance",
            "create_assignment",
            "get_bus_live_status",
            "list_schools",
        }
        self.assertTrue(expected.issubset(names), f"Missing tools: {expected - names}")

    def test_resources_registered(self):
        resources = asyncio.run(mcp.list_resources())
        uris = {str(r.uri) for r in resources}
        expected = {
            "orbitus://tenant/current",
            "orbitus://academics/structure",
            "orbitus://comms/notices",
            "orbitus://transport/fleet",
        }
        self.assertTrue(expected.issubset(uris), f"Missing resources: {expected - uris}")

    def test_prompts_registered(self):
        prompts = asyncio.run(mcp.list_prompts())
        names = {p.name for p in prompts}
        expected = {
            "daily_campus_briefing",
            "substitution_planner",
            "student_360_review",
            "fee_reminder_draft",
        }
        self.assertTrue(expected.issubset(names), f"Missing prompts: {expected - names}")

    def test_require_roles_enforcement(self):
        teacher_ctx = OrbitusMCPContext(
            user_id="u1",
            email="t@school.edu",
            full_name="Teacher",
            school_id="s1",
            roles=["teacher"],
            is_superadmin=False,
        )
        require_roles(teacher_ctx, "admin", "teacher")
        with self.assertRaises(PermissionError):
            require_roles(teacher_ctx, "admin", "accountant")

        super_ctx = OrbitusMCPContext(
            user_id="u0",
            email="super@orbitus.study",
            full_name="SuperAdmin",
            school_id="s1",
            roles=[],
            is_superadmin=True,
        )
        require_roles(super_ctx, "accountant")

    def test_oauth2_token_verifier_and_auth_settings(self):
        self.assertIsNotNone(mcp.settings.auth)
        self.assertIn("orbitus:read", mcp.settings.auth.required_scopes or [])

        os.environ["ORBITUS_OAUTH_SECRET"] = "test-orbitus-oauth-secret-key"
        verifier = OrbitusTokenVerifier()
        now = int(time.time())
        valid_jwt = _make_test_jwt(
            {
                "iss": "orbitus-oauth",
                "sub": "user-123",
                "school_id": "school-456",
                "roles": ["admin"],
                "scope": "orbitus:read orbitus:write",
                "iat": now,
                "exp": now + 3600,
            },
            "test-orbitus-oauth-secret-key",
        )
        access = asyncio.run(verifier.verify_token(valid_jwt))
        self.assertIsNotNone(access)
        self.assertEqual(access.client_id, "user-123")
        self.assertIn("orbitus:write", access.scopes)

        bad_jwt = _make_test_jwt(
            {"iss": "orbitus-oauth", "sub": "user-123", "exp": now - 10},
            "test-orbitus-oauth-secret-key",
        )
        self.assertIsNone(asyncio.run(verifier.verify_token(bad_jwt)))
        self.assertIsNone(asyncio.run(verifier.verify_token("tampered.token.value")))


if __name__ == "__main__":
    unittest.main()
