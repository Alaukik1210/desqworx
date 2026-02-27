import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { getRoomBookings } from '@/lib/services/booking'
import { handleError } from '@/lib/middleware'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    const room = await db.room.findUnique({
      where: { id },
    })

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 })
    }

    if (user.role !== 'SUPER_ADMIN' && user.companyId !== room.companyId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: 'startDate and endDate required' },
        { status: 400 }
      )
    }

    const bookings = await getRoomBookings(
      id,
      new Date(startDate),
      new Date(endDate)
    )

    return NextResponse.json(bookings)
  } catch (error) {
    return handleError(error)
  }
}
