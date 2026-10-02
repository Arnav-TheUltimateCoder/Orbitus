"""
ORBITUS DIGITAL CAMPUS PLATFORM
Phase 1 Unit Tests: Security Model Contracts & Role Resolution Logic
Using Python standard library unittest for zero-dependency test execution.
"""

import unittest
from datetime import datetime, timezone
from backend.core.security import (
    UserIdentity,
    UserMembership,
    AuthenticatedUser,
    SessionContext,
)

class TestSecurityModels(unittest.TestCase):
    def test_user_identity_creation(self):
        identity = UserIdentity(
            id="id-1",
            provider="google",
            provider_user_id="google-sub-12345",
            identity_data={"email": "faculty@greenvalley.edu.in", "email_verified": True},
            last_sign_in_at=datetime.now(timezone.utc),
        )
        self.assertEqual(identity.provider, "google")
        self.assertTrue(identity.identity_data["email_verified"])

    def test_user_membership_multi_role(self):
        membership = UserMembership(
            membership_id="mem-1",
            school_id="sch-greenvalley",
            school_name="Green Valley Public School",
            status="active",
            is_default=True,
            roles=["teacher", "admin"],
        )
        self.assertIn("admin", membership.roles)
        self.assertIn("teacher", membership.roles)
        self.assertEqual(membership.status, "active")

    def test_authenticated_user_multi_tenancy(self):
        user = AuthenticatedUser(
            user_id="usr-1",
            email="leader@orbitus.edu",
            full_name="Dr. Priya Venkatesh",
            is_superadmin=False,
            mfa_enabled=True,
            memberships=[
                UserMembership(
                    membership_id="mem-1",
                    school_id="sch-1",
                    school_name="Green Valley",
                    roles=["admin"],
                ),
                UserMembership(
                    membership_id="mem-2",
                    school_id="sch-2",
                    school_name="St. Marys",
                    roles=["parent"],
                ),
            ],
        )
        self.assertEqual(len(user.memberships), 2)
        self.assertTrue(user.mfa_enabled)
        sch1_roles = [m.roles for m in user.memberships if m.school_id == "sch-1"][0]
        sch2_roles = [m.roles for m in user.memberships if m.school_id == "sch-2"][0]
        self.assertEqual(sch1_roles, ["admin"])
        self.assertEqual(sch2_roles, ["parent"])

    def test_session_context(self):
        session = SessionContext(
            session_id="sess-abc",
            user_id="usr-1",
            active_membership_id="mem-1",
            active_school_id="sch-1",
            active_roles=["admin"],
            ip_address="127.0.0.1",
            user_agent="Mozilla/5.0",
            auth_time=datetime.now(timezone.utc),
            last_activity_at=datetime.now(timezone.utc),
            is_mfa_verified=True,
        )
        self.assertTrue(session.is_mfa_verified)
        self.assertEqual(session.active_school_id, "sch-1")

if __name__ == "__main__":
    unittest.main()
