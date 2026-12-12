#!/usr/bin/env bash
# Requires an existing protected libpq environment and a verified public key.
set -euo pipefail
umask 077
: "${BACKUP_RECIPIENT:?Provide the verified OpenPGP fingerprint}"
: "${BACKUP_DIRECTORY:?Provide the absolute encrypted backup destination}"
[[ "$BACKUP_RECIPIENT" =~ ^[0-9A-F]{40}$ && "$BACKUP_DIRECTORY" == /* && -d "$BACKUP_DIRECTORY" && ! -L "$BACKUP_DIRECTORY" ]] || exit 2
gpg --batch --list-keys "$BACKUP_RECIPIENT" >/dev/null
if [[ "${1:-}" != "--test-stream" ]]; then
  [[ $# == 0 && "${PGSSLMODE:-}" == verify-full && -f "${PGSSLROOTCERT:-}" && -n "${PGHOST:-}" && -n "${PGUSER:-}" && "${PGDATABASE:-}" == postgres ]] || exit 2
  [[ "$PGHOST" == db.abqnflbykuoytalagqcu.supabase.co || ( "$PGHOST" == *.pooler.supabase.com && "$PGUSER" == postgres.abqnflbykuoytalagqcu && "${PGPORT:-5432}" == 5432 ) ]] || exit 2
fi
cd "$BACKUP_DIRECTORY"
tmp=$(mktemp -d .incomplete.XXXXXXXX)
cleanup_archive(){ rm -rf -- "$tmp"; }
trap cleanup_archive EXIT
dump_archive(){
  if [[ "${1:-}" == "--test-stream" ]]; then
    cat
  else
    pg_dump --no-password --format=custom --no-owner --no-acl --schema=public --schema=filing_private --lock-wait-timeout=10s
  fi
}
dump_archive "$@" | gpg --batch --no-tty --trust-model always --no-auto-key-retrieve --no-encrypt-to --recipient "$BACKUP_RECIPIENT" --output "$tmp/app.dump.gpg" --encrypt
(cd "$tmp"; sha256sum app.dump.gpg > SHA256SUMS; sha256sum --check SHA256SUMS)
name="filing-desk-$(date -u +%Y%m%dT%H%M%SZ)-${tmp##*.}"
mv -T -- "$tmp" "$name"
trap - EXIT
printf 'Encrypted archive written to %s\n' "$name"
