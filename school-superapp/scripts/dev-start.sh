#!/usr/bin/env bash
set -euo pipefail

echo "Starting School Superapp services"
docker compose -f infra/docker/docker-compose.yml up --build
