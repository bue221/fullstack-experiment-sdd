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

generatePrismaClient() {
  echo "🔧 Generating Prisma client..."
  node_modules/.bin/prisma generate
  echo "✅ Prisma client generated!"
}

runMigrations() {
  echo "📦 Running database migrations..."
  node_modules/.bin/prisma migrate deploy
  echo "✅ Migrations completed!"
}

runSeed() {
  echo "🌱 Running database seed..."
  if npm run prisma:seed; then
    echo "✅ Seed completed!"
  else
    echo "⚠️  Seed failed or data already exists, continuing..."
  fi
}

setupDatabaseUrl
waitForDatabase
generatePrismaClient
runMigrations

if [ "${SKIP_SEED:-false}" != "true" ]; then
  runSeed
else
  echo "⏭️  Skipping seed (SKIP_SEED=true)"
fi

echo "🎯 Starting NestJS application..."
exec node dist/src/main.js

