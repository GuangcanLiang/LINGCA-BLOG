#!/bin/sh
set -eu

: "${IMAGE:?IMAGE must be an immutable image reference}"
: "${DOMAIN:?DOMAIN must be set}"

STATE_DIR="${STATE_DIR:-.deploy}"
CURRENT_FILE="$STATE_DIR/current-image"
mkdir -p "$STATE_DIR"

previous=""
if [ -f "$CURRENT_FILE" ]; then
  previous="$(cat "$CURRENT_FILE")"
fi

rollback() {
  if [ -n "$previous" ]; then
    echo "Readiness failed; rolling back to $previous"
    IMAGE="$previous" DOMAIN="$DOMAIN" docker compose up -d --no-build blog
  fi
}
trap rollback INT TERM HUP

echo "Deploying $IMAGE"
IMAGE="$IMAGE" DOMAIN="$DOMAIN" docker compose pull blog
IMAGE="$IMAGE" DOMAIN="$DOMAIN" docker compose up -d --no-build blog

attempt=0
until [ "$attempt" -ge 20 ]; do
  if IMAGE="$IMAGE" DOMAIN="$DOMAIN" docker compose exec -T blog wget -qO- http://127.0.0.1:3000/api/health/ready >/dev/null; then
    printf '%s\n' "$IMAGE" > "$CURRENT_FILE"
    IMAGE="$IMAGE" DOMAIN="$DOMAIN" docker compose up -d --no-build caddy
    trap - INT TERM HUP
    echo "Deployment is ready"
    exit 0
  fi
  attempt=$((attempt + 1))
  sleep 3
done

rollback
exit 1
