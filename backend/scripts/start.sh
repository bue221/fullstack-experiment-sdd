#!/bin/sh

set -e

echo "🚀 Starting backend initialization..."

setupDatabaseUrl() {
  if [ -z "${DATABASE_URL}" ]; then
    DB_HOST="${DB_HOST:-postgres}"
    DB_PORT="${DB_PORT:-5432}"
    DB_USERNAME="${DB_USERNAME:-postgres}"
    DB_PASSWORD="${DB_PASSWORD:-postgres}"
    DB_NAME="${DB_NAME:-course_management}"
    export DATABASE_URL="postgresql://${DB_USERNAME}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}?schema=public"
    echo "📝 DATABASE_URL constructed from individual parameters"
  else
    echo "📝 Using provided DATABASE_URL"
  fi
}

waitForDatabase() {
  echo "⏳ Waiting for database to be ready..."
  until pg_isready -h "${DB_HOST:-postgres}" -p "${DB_PORT:-5432}" -U "${DB_USERNAME:-postgres}" > /dev/null 2>&1; do
    echo "   Database is unavailable - sleeping"
    sleep 2
  done
  echo "✅ Database is ready!"
}

runMigrations() {
  echo "📦 Running database migrations..."
  npx prisma migrate deploy
  echo "✅ Migrations completed!"
}

runSeed() {
  echo "🌱 Running database seed..."
  npm run prisma:seed
  echo "✅ Seed completed!"
}

setupDatabaseUrl
waitForDatabase
runMigrations

if [ "${SKIP_SEED:-false}" != "true" ]; then
  runSeed
else
  echo "⏭️  Skipping seed (SKIP_SEED=true)"
fi

echo "🎯 Starting NestJS application..."
exec node dist/main.js

