import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser, requireAuth } from '@/lib/auth'
import { createBooking, getUserBookings, getCompanyBookings } from '@/lib/services/booking'
import { handleError } from '@/lib/middleware'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth()
    const { searchParams } = new URL(request.url)
    const filter = searchParams.get('filter') || 'my'

    if (filter === 'my') {
      const bookings = await getUserBookings(user.id)
      return NextResponse.json(bookings)
    }

    if (filter === 'company') {
      if (!user.companyId) {
        return NextResponse.json({ error: 'Not part of a company' }, { status: 400 })
      }
      const bookings = await getCompanyBookings(user.companyId)
      return NextResponse.json(bookings)
    }

    return NextResponse.json({ error: 'Invalid filter' }, { status: 400 })
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()

    if (!user.companyId) {
      return NextResponse.json({ error: 'Not part of a company' }, { status: 400 })
    }

    const body = await request.json()
    const {
      title,
      description,
      startTime,
      endTime,
      roomId,
    } = body

    if (!title || !startTime || !endTime || !roomId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const room = await db.room.findUnique({
      where: { id: roomId },
    })

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 })
    }

    if (room.companyId !== user.companyId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const booking = await createBooking({
      title,
      description,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      userId: user.id,
      roomId,
      companyId: user.companyId,
    })

    return NextResponse.json(booking, { status: 201 })
  } catch (error) {
    return handleError(error)
  }
}
