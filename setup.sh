#!/usr/bin/env bash
set -e

echo "📦 Installing dependencies..."
npm install
npm install -w apps/server
npm install -w apps/web

echo "⚙️ Setting up environment..."
if [ ! -f apps/server/.env ]; then
  cp .env.example apps/server/.env
  echo "✅ Copied .env.example → apps/server/.env"
else
  echo "ℹ️ apps/server/.env already exists, skipping copy"
fi

echo "🗄 Running Prisma generate + migrate + seed..."
npm run generate -w apps/server || (cd apps/server && npx prisma generate)
# ensure initial migration runs non-interactively
(cd apps/server && npx prisma migrate dev --name init --skip-generate)
npm run seed -w apps/server

echo "🚀 Starting dev servers (server + web)..."
npm run dev
