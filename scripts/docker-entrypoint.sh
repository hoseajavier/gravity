#!/bin/sh
set -eu
: "${DATABASE_URL:?Set DATABASE_URL in Portainer}"
: "${AUTH_SECRET:?Set AUTH_SECRET in Portainer}"
: "${AUTH_URL:?Set AUTH_URL to the public HTTPS origin}"
node scripts/wait-for-db.cjs
if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  echo "Applying Gravity database migrations..."
  npm run db:deploy
fi
if [ "${SEED_DATABASE:-false}" = "true" ]; then
  echo "Preparing Jakarta cinemas and studios..."
  npm run db:seed
fi
exec "$@"
