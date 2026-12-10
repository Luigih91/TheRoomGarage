#!/usr/bin/env bash
set -euo pipefail
umask 077
repo=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
usage='Uso: backup.sh create DESTINAZIONE_NUOVA | restore BACKUP DESTINAZIONE_NUOVA'
case "${1:-}" in
  create)
    [[ $# == 2 ]] || { echo "$usage" >&2; exit 2; }
    git -C "$repo" diff --quiet
    git -C "$repo" diff --cached --quiet
    [[ -z $(git -C "$repo" ls-files --others --exclude-standard) ]] || exit 2
    destination=$(realpath -m "$2")
    case "$destination/" in "$repo/"*) echo 'Destinazione fuori dal repository' >&2; exit 2;; esac
    mkdir -- "$destination"
    git -C "$repo" bundle create "$destination/repository.bundle" HEAD
    git -C "$repo" bundle verify "$destination/repository.bundle"
    git -C "$repo" rev-parse HEAD > "$destination/HEAD"
    (
      cd "$destination"
      sha256sum repository.bundle HEAD > SHA256SUMS
    )
    ;;
  restore)
    [[ $# == 3 ]] || { echo "$usage" >&2; exit 2; }
    source_dir=$(realpath "$2")
    destination=$(realpath -m "$3")
    [[ ! -e "$destination" && ! -L "$destination" ]] || exit 2
    (cd "$source_dir" && sha256sum -c SHA256SUMS)
    git clone --no-checkout -- "$source_dir/repository.bundle" "$destination"
    git -C "$destination" switch --detach "$(cat "$source_dir/HEAD")"
    python3 "$destination/migration/archive.py" inventory |
      cmp - "$destination/migration/inventory.json"
    ;;
  *) echo "$usage" >&2; exit 2;;
esac
