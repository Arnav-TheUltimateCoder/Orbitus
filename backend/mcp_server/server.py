"""
Orbitus MCP Server Entrypoint with OAuth 2.0 Resource Server protection.

HTTP Endpoint:
  - Standalone: http://127.0.0.1:8001/mcp  (Streamable HTTP + OAuth 2.0 Bearer)
  - FastAPI mount: http://127.0.0.1:8000/mcp/mcp
  - OAuth 2.0 Protected Resource Metadata: /.well-known/oauth-protected-resource

Usage:
  Stdio:
    python -m backend.mcp_server.server

  Streamable HTTP (with OAuth 2.0):
    python -m backend.mcp_server.server --transport streamable-http --port 8001
"""

import argparse
import os
from mcp.server.auth.settings import AuthSettings
from mcp.server.fastmcp import FastMCP
from pydantic import AnyHttpUrl
from backend.mcp_server.oauth import OrbitusTokenVerifier
from backend.mcp_server.prompts import register_prompts
from backend.mcp_server.resources import register_resources
from backend.mcp_server.tools import register_tools

OAUTH_ISSUER_URL = (
    os.environ.get("ORBITUS_OAUTH_ISSUER_URL")
    or os.environ.get("NEXT_PUBLIC_APP_URL")
    or "http://localhost:3000"
).rstrip("/")

MCP_RESOURCE_URL = (
    os.environ.get("ORBITUS_MCP_RESOURCE_URL")
    or "http://localhost:8001/mcp"
).rstrip("/")

mcp = FastMCP(
    "Orbitus Campus OS",
    instructions=(
        "Orbitus Digital Campus MCP Server (OAuth 2.0 Protected). Always inspect campus state "
        "with read tools before calling write tools, and respect dry_run=True previews."
    ),
    token_verifier=OrbitusTokenVerifier(),
    auth=AuthSettings(
        issuer_url=AnyHttpUrl(OAUTH_ISSUER_URL),
        resource_server_url=AnyHttpUrl(MCP_RESOURCE_URL),
        required_scopes=["orbitus:read"],
    ),
)

register_tools(mcp)
register_resources(mcp)
register_prompts(mcp)


def main() -> None:
    parser = argparse.ArgumentParser(description="Run Orbitus MCP Server")
    parser.add_argument(
        "--transport",
        choices=["stdio", "streamable-http", "sse"],
        default="stdio",
        help="MCP transport protocol (default: stdio)",
    )
    parser.add_argument("--port", type=int, default=8001, help="HTTP port if using streamable-http/sse")
    args = parser.parse_args()

    if args.transport in ("streamable-http", "sse"):
        mcp.settings.port = args.port

    mcp.run(transport=args.transport)


if __name__ == "__main__":
    main()
