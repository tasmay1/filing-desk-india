#!/usr/bin/env bash
set -euo pipefail
umask 077
root="$(mktemp -d)"
export GNUPGHOME="$root/keys" BACKUP_DIRECTORY="$root/backups"
mkdir -m 700 "$GNUPGHOME" "$BACKUP_DIRECTORY"
cleanup_keys(){ gpgconf --kill gpg-agent || true; rm -rf -- "$root"; }
trap cleanup_keys EXIT
gpg --batch --pinentry-mode loopback --passphrase '' --quick-generate-key 'Disposable recovery test <discard@example.invalid>' rsa2048 encr 1d
BACKUP_RECIPIENT="$(gpg --batch --with-colons --list-keys | awk -F: '$1=="fpr"{print $10;exit}')"
export BACKUP_RECIPIENT
if BACKUP_RECIPIENT="" bash scripts/archive-database.sh --test-stream </dev/null 2>/dev/null; then exit 1; fi
CHECK_RESTORE=1 bash scripts/test-database.sh
