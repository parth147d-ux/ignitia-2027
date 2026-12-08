#!/bin/sh
set -e

echo "Initializing IGNITIA 2027 SQLite database..."
./node_modules/.bin/prisma db push --skip-generate

echo "Starting IGNITIA 2027 Next.js production server..."
exec node server.js
