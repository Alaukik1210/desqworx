# Quick Start Guide

## 1. Database Setup

Your project uses **Neon PostgreSQL**. The database integration is already connected.

```bash
# Generate Prisma client
npx prisma generate

# Push schema to database
npm run db:push

# Optional: View data in Prisma Studio
npm run db:studio
```

## 2. Install Dependencies

```bash
# All dependencies are specified in package.json
# Use npm by default
npm install

# Optional if you prefer pnpm:
# pnpm install
```

## 3. Configure Authentication

Your project uses **Stack authentication**. Make sure your environment variables include:

```bash
# Prisma CLI reads .env
# Next.js runtime reads .env.local
# Keep both files with the same values in local development.
STACK_API_KEY=your_key
DATABASE_URL=neon_connection_string
```

## 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## 5. Key Pages

Once authenticated via Stack:

- **Dashboard** → `/dashboard` - Your bookings and calendar
- **Admin** → `/admin` - Company analytics and monitoring (Admin only)
- **Rules** → `/settings/rules` - Configure booking policies (Admin only)
- **Company** → `/settings/company` - Manage team members (Admin only)

## 6. Test the System

### Create a Test Booking:
1. Go to Dashboard
2. Click "New Booking"
3. Select a room and time slot
4. Create booking (status: PENDING)

### Monitor Real-time Updates:
1. Go to Admin Dashboard
2. Watch "Live Updates" counter
3. Create another booking from different browser/window
4. See live counter increment

### Create a Booking Rule:
1. Go to Settings > Rules
2. Click "New Rule"
3. Set rule (e.g., MAX_DURATION: 4 hours)
4. Save and apply to bookings

## 7. Database Schema

Run migrations automatically created:

```bash
npm run db:migrate
```

Key tables:
- `User` - Team members
- `Company` - Organizations
- `Room` - Meeting spaces
- `Booking` - Reservations
- `Message` - Booking comments
- `BookingRule` - Policies
- `SlotLock` - Double-booking prevention

## 8. API Testing

```bash
# Get your bookings
curl http://localhost:3000/api/bookings?filter=my

# List rooms
curl http://localhost:3000/api/rooms

# Poll for updates
curl -X POST http://localhost:3000/api/webhooks/poll \
  -H "Content-Type: application/json" \
  -d '{"lastUpdated": "2026-02-26T00:00:00Z"}'
```

## 9. Troubleshooting

**Database connection error:**
```bash
# Verify connection in Vercel settings
# Check DATABASE_URL in .env.local
npm run db:push
```

**Authentication not working:**
```bash
# Verify Stack configuration
# Check browser console for errors
# Review cookies (should have stack-token)
```

**Real-time polling not updating:**
```bash
# Check browser network tab for /api/webhooks/poll requests
# Should see requests every 3 seconds
# Check timestamps in responses
```

## 10. Next Steps

1. **Customize branding** - Update logo and colors in globals.css
2. **Add email notifications** - Integrate email service
3. **Set booking rules** - Configure company policies
4. **Invite team members** - Add users via Company settings
5. **Monitor analytics** - Check Admin dashboard

## Architecture Summary

```
Next.js App Router
├── Server: Prisma + PostgreSQL (Neon)
├── API: Role-based REST endpoints
├── Auth: Stack authentication
├── Real-time: HTTP polling (3s interval)
├── UI: shadcn/ui + TailwindCSS
└── State: SWR for client-side caching
```

## Performance Tips

- Dashboard loads bookings on demand with SWR caching
- Polling uses timestamps to fetch only updates
- Database queries use indexed fields (userId, roomId, startTime)
- Components split for better code splitting

## Deploy to Vercel

1. Push to GitHub
2. Connect to Vercel
3. Add environment variables (DATABASE_URL, STACK_API_KEY)
4. Deploy!

```bash
git add .
git commit -m "Initial booking system setup"
git push origin main
```

That's it! Your room booking system is ready to use.
