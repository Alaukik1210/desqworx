# Room Booking System

A professional, enterprise-grade room booking and reservation management system built with Next.js, Prisma, and real-time polling for seamless collaboration.

## Features

### Core Features
- **Smart Room Management**: Create and manage meeting rooms with capacity tracking
- **Real-time Booking**: Instant availability checking with slot locking
- **Calendar View**: Visual monthly calendar with booking status indicators
- **Role-Based Access Control**: SUPER_ADMIN, COMPANY_ADMIN, and EMPLOYEE roles
- **Real-time Polling**: 3-second polling intervals for live updates without WebSockets
- **Booking Collaboration**: Built-in messaging system for booking discussions
- **Booking Rules**: Configure company-specific booking policies

### Admin Features
- **Live Dashboard**: Real-time analytics and monitoring
- **Team Management**: Invite and manage company members
- **Rules Configuration**: Set booking restrictions (duration, notice, limits)
- **Activity Monitoring**: Track booking activity and live updates

## Architecture

### Database Schema (Prisma)

The system uses PostgreSQL (Neon) with the following key models:

```
User - Company - Room
        ├── Booking (with Messages)
        ├── BookingRule
        └── SlotLock (temporary 2-minute locks)
```

**Models:**
- **User**: Authentication and team members
- **Company**: Organization management
- **Room**: Meeting spaces with capacity
- **Booking**: Reservations with status tracking
- **Message**: Collaboration within bookings
- **BookingRule**: Company-specific policies
- **SlotLock**: Prevents double-booking during booking process

### API Routes

#### Bookings
- `GET/POST /api/bookings` - List and create bookings
- `GET/PATCH/DELETE /api/bookings/[id]` - Booking details and updates
- `GET/POST /api/bookings/[id]/messages` - Booking messages

#### Rooms
- `GET/POST /api/rooms` - List and create rooms
- `GET/PATCH/DELETE /api/rooms/[id]` - Room details and updates
- `GET /api/rooms/[id]/bookings` - Room bookings in date range

#### Admin
- `GET/POST /api/companies` - Company management
- `GET/POST /api/users` - Team member management
- `GET/POST/PATCH/DELETE /api/rules` - Booking rules

#### Real-time
- `POST /api/webhooks/poll` - Polling endpoint for updates

### Authentication

Uses Stack authentication with role-based access control:

```typescript
enum UserRole {
  SUPER_ADMIN     // Full system access
  COMPANY_ADMIN   // Company and team management
  EMPLOYEE        // Basic booking and collaboration
}
```

### Real-time System

The system uses **HTTP polling** instead of WebSockets:

```
Client → Poll /api/webhooks/poll (every 3 seconds)
       ← Returns updates since last poll
       → Updates local state & refreshes data
```

**Benefits:**
- No infrastructure overhead
- Works across all networks
- Automatic reconnection
- Scales without complex server management

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL (Neon database)
- Stack authentication configured

### Installation

1. **Install dependencies:**
```bash
npm install
# or: pnpm install
```

2. **Set up environment variables:**
```bash
# Use the same values in both files:
# .env        (used by Prisma CLI)
# .env.local  (used by Next.js runtime)
DATABASE_URL=postgresql://...
STACK_API_KEY=...
```

3. **Initialize database:**
```bash
npm run db:push
# or: pnpm run db:push
```

4. **Start development server:**
```bash
npm run dev
# or: pnpm run dev
```

Visit `http://localhost:3000`

## Usage

### User Flow

**1. Dashboard** (`/dashboard`)
- View your upcoming bookings
- Calendar view of room availability
- Quick stats on booking status

**2. Create Booking**
- Select room and time slot
- System checks availability in real-time
- 2-minute lock prevents double-booking
- Booking created with PENDING status

**3. Company Admin** (`/admin`)
- Monitor all company bookings
- Track live updates (update count)
- View team members and bookings
- Access real-time analytics

**4. Settings**
- **Rules** (`/settings/rules`) - Configure booking policies
- **Company** (`/settings/company`) - Manage team members

### API Examples

#### Create Booking
```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Team Meeting",
    "description": "Q1 Planning",
    "startTime": "2026-03-15T14:00:00Z",
    "endTime": "2026-03-15T15:00:00Z",
    "roomId": "room_123"
  }'
```

#### Poll for Updates
```bash
curl -X POST http://localhost:3000/api/webhooks/poll \
  -H "Content-Type: application/json" \
  -d '{
    "lastUpdated": "2026-02-26T10:00:00Z",
    "roomId": "optional_room_id"
  }'
```

#### Create Rule
```bash
curl -X POST http://localhost:3000/api/rules \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Max 4 Hour Bookings",
    "type": "MAX_DURATION",
    "value": "4 hours",
    "companyId": "company_123",
    "isActive": true
  }'
```

## File Structure

```
app/
├── page.tsx                    # Landing page
├── layout.tsx                  # Root layout
├── globals.css                 # Global styles
├── dashboard/                  # User dashboard
│   ├── page.tsx
│   └── dashboard-client.tsx
├── admin/                      # Admin dashboard
│   ├── page.tsx
│   └── admin-client.tsx
├── settings/
│   ├── rules/                  # Rules management
│   │   ├── page.tsx
│   │   └── rules-client.tsx
│   └── company/                # Company settings
│       ├── page.tsx
│       └── company-client.tsx
└── api/
    ├── bookings/               # Booking endpoints
    ├── rooms/                  # Room endpoints
    ├── users/                  # User endpoints
    ├── companies/              # Company endpoints
    ├── rules/                  # Rules endpoints
    └── webhooks/poll/          # Real-time polling

components/
├── dashboard/                  # Dashboard components
│   └── quick-stats.tsx
├── bookings/                   # Booking components
│   ├── booking-calendar.tsx
│   └── bookings-list.tsx
└── ui/                         # shadcn/ui components

lib/
├── db.ts                       # Prisma client
├── auth.ts                     # Authentication utilities
├── middleware.ts               # API middleware
└── services/
    └── booking.ts              # Booking business logic

hooks/
├── use-bookings.ts             # Booking hooks
└── use-polling.ts              # Real-time polling hook

prisma/
├── schema.prisma               # Database schema
└── migrations/                 # Migration files
```

## Key Components

### `use-polling.ts`
Custom hook for real-time polling with automatic updates:

```typescript
const { isPolling, setIsPolling, lastUpdated } = usePolling(true, {
  interval: 3000,
  roomId: 'optional_filter',
  onUpdate: (updates) => {
    // Handle updates
    mutate() // Refresh data
  }
})
```

### `use-bookings.ts`
Booking management hooks:

```typescript
const { bookings, isLoading, mutate } = useBookings('my')
await createBooking({ title, startTime, endTime, roomId })
await updateBooking(id, { status: 'CONFIRMED' })
await cancelBooking(id)
```

### `booking.ts` Service
Core booking logic:

```typescript
isSlotAvailable(roomId, startTime, endTime)
lockTimeSlot(roomId, startTime, endTime)    // 2-min lock
unlockTimeSlot(roomId, startTime, endTime)
createBooking({ title, startTime, endTime, roomId, companyId })
getRoomBookings(roomId, startDate, endDate)
```

## Security

### Authentication
- Stack authentication integration
- Role-based access control on all routes
- Auth middleware for API endpoints

### Authorization
- Company-level data isolation
- User can only access their own bookings
- Admin can manage company data
- Super admin has full access

### Data Protection
- Parameterized queries (Prisma)
- Input validation on all endpoints
- CORS handled by Next.js
- HTTP-only auth tokens

## Performance

### Optimizations
- SWR for client-side caching and revalidation
- Indexed database queries (userId, roomId, startTime)
- Efficient polling with timestamps
- Batch updates with mutation
- Lazy loading of components

### Scaling
- Stateless API design
- Database-backed real-time (no WebSocket server needed)
- Horizontal scaling ready
- Connection pooling with Neon

## Testing

### Manual Testing
1. Create multiple users with different roles
2. Test booking conflicts (should fail)
3. Verify slot locking (2-minute window)
4. Check real-time updates via polling
5. Verify access control (try accessing other company's data)

### Example Flows
```
1. Employee books meeting
   - Login → Dashboard → New Booking → Confirm
   
2. Admin monitors updates
   - Login → Admin Dashboard → Watch update counter
   
3. Rules enforcement
   - Create rule → Try booking violating rule → Verify rejection
```

## Troubleshooting

### Database Connection
```bash
# Test connection
npm run db:push

# View database
npm run db:studio
```

### Polling Not Working
- Check browser console for fetch errors
- Verify `/api/webhooks/poll` is accessible
- Check `lastUpdated` timestamps

### Authentication Issues
- Verify Stack token in cookies
- Check environment variables
- Review auth middleware logs

## Future Enhancements

- [ ] Email notifications for booking confirmations
- [ ] Booking cancellation reasons tracking
- [ ] Recurring bookings support
- [ ] Room capacity utilization analytics
- [ ] Integration with calendar services (Google, Outlook)
- [ ] Mobile app (React Native)
- [ ] Advanced search and filters
- [ ] Booking approval workflows
- [ ] Resource management (AV equipment, parking)
- [ ] Multi-language support

## Support

For issues or questions:
1. Check logs: `console.log("[v0] ...")` in browser/server
2. Review API responses for error messages
3. Verify database schema: `npm run db:studio`
4. Check environment variables

## License

MIT
