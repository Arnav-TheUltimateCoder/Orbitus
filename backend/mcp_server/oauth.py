"""
OAuth 2.0 TokenVerifier for Orbitus HTTP MCP Server (RFC 9728 / MCP Auth Spec).
Supports:
  1. Orbitus-issued HMAC-SHA256 OAuth 2.0 JWTs (from /api/oauth/token)
  2. Supabase Auth JWTs (validated via supabase.auth.get_user)
"""

import base64
import hashlib
import hmac
import json
import os
import time
from typing import Any, Dict, Optional
from mcp.server.auth.provider import AccessToken, TokenVerifier
from backend.core.config import get_supabase, logger


def _b64url_decode(segment: str) -> bytes:
    padding = "=" * ((4 - len(segment) % 4) % 4)
    return base64.urlsafe_b64decode(segment + padding)


def verify_orbitus_oauth_jwt(token: str) -> Optional[Dict[str, Any]]:
    """
    Verify an HMAC-SHA256 JWT issued by Orbitus /api/oauth/token.
    Returns decoded claims dict if valid, else None.
    """
    secret = (
        os.environ.get("ORBITUS_OAUTH_SECRET")
        or os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
        or ""
    ).strip()
    if not secret:
        return None

    parts = token.split(".")
    if len(parts) != 3:
        return None

    header_b64, payload_b64, sig_b64 = parts
    signing_input = f"{header_b64}.{payload_b64}".encode("utf-8")
    expected_sig = hmac.new(secret.encode("utf-8"), signing_input, hashlib.sha256).digest()
    expected_b64 = base64.urlsafe_b64encode(expected_sig).rstrip(b"=").decode("ascii")

    if not hmac.compare_digest(sig_b64, expected_b64):
        return None

    try:
        claims = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
    except Exception:
        return None

    exp = claims.get("exp")
    if isinstance(exp, (int, float)) and time.time() > exp:
        return None

    if claims.get("iss") != "orbitus-oauth":
        return None

    return claims


class OrbitusTokenVerifier(TokenVerifier):
    """MCP TokenVerifier validating OAuth 2.0 Bearer tokens on HTTP transport."""

    async def verify_token(self, token: str) -> Optional[AccessToken]:
        # 1. Try Orbitus OAuth 2.0 signed JWT first
        claims = verify_orbitus_oauth_jwt(token)
        if claims and claims.get("sub"):
            raw_scope = claims.get("scope", "orbitus:read")
            scopes = [s for s in str(raw_scope).split() if s]
            return AccessToken(
                token=token,
                client_id=str(claims["sub"]),
                scopes=scopes,
                expires_at=int(claims["exp"]) if claims.get("exp") else None,
                resource=claims.get("aud"),
            )

        # 2. Fallback: validate as Supabase Bearer JWT
        try:
            sb = get_supabase()
            user_res = sb.auth.get_user(token)
            auth_user = getattr(user_res, "user", None)
            if auth_user:
                return AccessToken(
                    token=token,
                    client_id=auth_user.id,
                    scopes=["orbitus:read", "orbitus:write"],
                )
        except Exception as exc:
            logger.debug("Supabase token verification failed: %s", exc)

        return None
