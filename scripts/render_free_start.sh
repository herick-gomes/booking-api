#!/bin/sh
# Only used in the free showcase, not local Docker Compose.
set -eu

# A local, bounded Redis instance handles only transient auth limits.
# Never expose Redis externally or require a second paid/free hosted service.
export REDIS_URL=redis://127.0.0.1:6379/0
redis-server --bind 127.0.0.1 --protected-mode yes --port 6379 \
  --save "" --appendonly no --maxmemory 16mb --maxmemory-policy noeviction \
  --dir /tmp --pidfile /tmp/booking-redis.pid --logfile /tmp/booking-redis.log --daemonize yes
for attempt in 1 2 3 4 5; do
  if redis-cli -h 127.0.0.1 ping 2>/dev/null | grep -qx PONG; then break; fi
  sleep 1
done
redis-cli -h 127.0.0.1 ping | grep -qx PONG

# Free Render has no one-off migration shell. Fail closed if migrations fail.
alembic upgrade head

# Idempotent fictional data, explicitly opted into by the Blueprint.
if [ "$ENABLE_PUBLIC_SHOWCASE" = "true" ]; then
  python -m scripts.seed_free_demo
fi

# No separate RQ worker/dispatcher in the sleeping free showcase.
exec uvicorn app.free_demo:app --host 0.0.0.0 --port "$PORT" --no-proxy-headers
