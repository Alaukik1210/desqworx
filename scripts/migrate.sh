#!/bin/bash

echo "Setting up Prisma database..."

# Generate Prisma client
echo "Generating Prisma client..."
npx prisma generate

# Run database migration
echo "Running database migrations..."
npx prisma db push --skip-generate

echo "Database setup complete!"
