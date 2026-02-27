import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { handleError } from '@/lib/middleware'
import { db } from '@/lib/db'

interface PollUpdate {
  type: 'BOOKING_UPDATED' | 'MESSAGE_ADDED' | 'BOOKING_CANCELLED'
  bookingId: string
  timestamp: Date
  data?: any
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    const body = await request.json()
    const { lastUpdated, roomId } = body

    if (!lastUpdated) {
      return NextResponse.json(
        { error: 'lastUpdated is required' },
        { status: 400 }
      )
    }

    const since = new Date(lastUpdated)
    const updates: PollUpdate[] = []

    // Get recent booking updates
    const recentBookings = await db.booking.findMany({
      where: {
        updatedAt: { gt: since },
        ...(roomId ? { roomId } : user.companyId ? { companyId: user.companyId } : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        messages: {
          where: { createdAt: { gt: since } },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: 50,
    })

    // Process booking updates
    for (const booking of recentBookings) {
      updates.push({
        type: 'BOOKING_UPDATED',
        bookingId: booking.id,
        timestamp: booking.updatedAt,
        data: booking,
      })

      // Add message updates
      for (const message of booking.messages) {
        updates.push({
          type: 'MESSAGE_ADDED',
          bookingId: booking.id,
          timestamp: message.createdAt,
          data: message,
        })
      }
    }

    // Get recently cancelled bookings
    const cancelledBookings = await db.booking.findMany({
      where: {
        status: 'CANCELLED',
        updatedAt: { gt: since },
        ...(roomId ? { roomId } : user.companyId ? { companyId: user.companyId } : {}),
      },
      orderBy: { updatedAt: 'desc' },
      take: 50,
    })

    for (const booking of cancelledBookings) {
      updates.push({
        type: 'BOOKING_CANCELLED',
        bookingId: booking.id,
        timestamp: booking.updatedAt,
        data: { id: booking.id, status: 'CANCELLED' },
      })
    }

    // Sort updates by timestamp
    updates.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())

    return NextResponse.json({
      updates,
      timestamp: new Date(),
    })
  } catch (error) {
    return handleError(error)
  }
}
