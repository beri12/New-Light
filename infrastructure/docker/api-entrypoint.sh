#!/bin/sh
# Hosts mount volumes owned by root. Give the upload folder to the node user,
# then drop root before anything else runs.
set -e
if [ "$(id -u)" = "0" ]; then
  mkdir -p "${UPLOAD_DIR:-uploads}"
  chown node "${UPLOAD_DIR:-uploads}"
  exec su-exec node "$@"
fi
exec "$@"
