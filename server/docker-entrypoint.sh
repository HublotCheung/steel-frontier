#!/bin/sh
set -e

if [ "$(id -u)" = "0" ]; then
  case "${DB_PATH:-/data/leaderboard.db}" in
    :memory:|file:*)
      ;;
    *)
      DB_DIR="$(dirname "${DB_PATH:-/data/leaderboard.db}")"
      mkdir -p "$DB_DIR"
      chown -R node:node "$DB_DIR"
      ;;
  esac
  exec gosu node "$@"
fi

exec "$@"
