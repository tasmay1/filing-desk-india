#!/usr/bin/env bash
set -euo pipefail
project_root="$(cd "$(dirname "$0")/.." && pwd)"
container_name="filing-desk-policy-test-$$"
docker_local() {
  env -u DOCKER_HOST -u DOCKER_CONTEXT -u DOCKER_TLS -u DOCKER_TLS_VERIFY -u DOCKER_CERT_PATH docker --host=unix:///var/run/docker.sock "$@"
}
cleanup() {
  docker_local rm --volumes --force "$container_name" >/dev/null 2>&1 || true
}
trap cleanup EXIT
docker_local run -d --network none --name "$container_name" -e POSTGRES_HOST_AUTH_METHOD=trust postgres:17-alpine >/dev/null
# During initdb the image starts a temporary server on the Unix socket.
# Only the final server accepts TCP on the container's loopback interface.
for attempt in {1..30}; do
  if docker_local exec "$container_name" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1; then
    break
  fi
  if (( attempt == 30 )); then
    echo "Local PostgreSQL did not start within 30 seconds" >&2
    exit 1
  fi
  sleep 1
done
docker_local exec -i "$container_name" psql -U postgres -v ON_ERROR_STOP=1 < "$project_root/supabase/tests/bootstrap.sql"
for migration in "$project_root"/supabase/migrations/*.sql; do
  docker_local exec -i "$container_name" psql -U postgres -v ON_ERROR_STOP=1 < "$migration"
done
docker_local exec -i "$container_name" psql -U postgres -v ON_ERROR_STOP=1 < "$project_root/supabase/tests/access.sql"
docker_local exec -i "$container_name" psql -U postgres -v ON_ERROR_STOP=1 < "$project_root/supabase/tests/controls.sql"
docker_local exec -i "$container_name" psql -U postgres -v ON_ERROR_STOP=1 < "$project_root/supabase/tests/billing.sql"
docker_local exec -i "$container_name" psql -U postgres -v ON_ERROR_STOP=1 < "$project_root/supabase/tests/import.sql"
docker_local exec -i "$container_name" psql -U postgres -v ON_ERROR_STOP=1 < "$project_root/supabase/tests/agent.sql"
docker_local exec -i "$container_name" psql -U postgres -v ON_ERROR_STOP=1 < "$project_root/supabase/tests/agent_ipo.sql"
docker_local exec -i "$container_name" psql -U postgres -v ON_ERROR_STOP=1 < "$project_root/supabase/tests/agent_ipo_details.sql"
docker_local exec -i "$container_name" psql -U postgres -v ON_ERROR_STOP=1 < "$project_root/supabase/tests/subscriptions.sql"
docker_local exec -i "$container_name" psql -U postgres -v ON_ERROR_STOP=1 < "$project_root/supabase/tests/ipos_markets.sql"
docker_local exec -i "$container_name" psql -U postgres -v ON_ERROR_STOP=1 < "$project_root/supabase/tests/registration.sql"
if [[ "${CHECK_RESTORE:-}" = "1" ]]; then
  docker_local exec "$container_name" pg_dump -U postgres -Fc postgres | bash scripts/archive-database.sh --test-stream
  archive=("$BACKUP_DIRECTORY"/filing-desk-*)
  (cd "${archive[0]}"; sha256sum -c SHA256SUMS)
  docker_local exec "$container_name" createdb -U postgres recovery
  gpg --batch --decrypt "${archive[0]}/app.dump.gpg" | docker_local exec -i "$container_name" pg_restore -U postgres --exit-on-error -d recovery
  printf x >> "${archive[0]}/app.dump.gpg"
  if (cd "${archive[0]}"; sha256sum -c SHA256SUMS >/dev/null 2>&1); then exit 1; fi
  for test in access controls; do
    docker_local exec -i "$container_name" psql -U postgres -d recovery -v ON_ERROR_STOP=1 < "$project_root/supabase/tests/$test.sql"
  done
  echo "PASS restored local PostgreSQL archive and rechecked access and quotas"
fi
