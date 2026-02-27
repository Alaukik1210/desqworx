import { db } from '../db'
import type { Booking, BookingStatus } from '@prisma/client'

export interface CreateBookingInput {
  title: string
  description?: string
  startTime: Date
  endTime: Date
  userId: string
  roomId: string
  companyId: string
}

export interface UpdateBookingInput {
  title?: string
  description?: string
  status?: BookingStatus
}

// Check if a time slot is available
export async function isSlotAvailable(
  roomId: string,
  startTime: Date,
  endTime: Date,
  excludeBookingId?: string
): Promise<boolean> {
  const conflictingBookings = await db.booking.findMany({
    where: {
      roomId,
      status: { in: ['PENDING', 'CONFIRMED'] },
      AND: [
        { startTime: { lt: endTime } },
        { endTime: { gt: startTime } },
      ],
      NOT: excludeBookingId ? { id: excludeBookingId } : undefined,
    },
  })

  return conflictingBookings.length === 0
}

// Lock a time slot temporarily (2 minutes)
export async function lockTimeSlot(
  roomId: string,
  startTime: Date,
  endTime: Date
): Promise<boolean> {
  try {
    await db.slotLock.create({
      data: {
        roomId,
        startTime,
        endTime,
        expiresAt: new Date(Date.now() + 2 * 60 * 1000), // 2 minutes
      },
    })
    return true
  } catch (error) {
    // Slot is already locked
    return false
  }
}

// Unlock a time slot
export async function unlockTimeSlot(
  roomId: string,
  startTime: Date,
  endTime: Date
): Promise<void> {
  await db.slotLock.deleteMany({
    where: {
      roomId,
      startTime,
      endTime,
    },
  })
}

// Check if slot is locked
export async function isSlotLocked(
  roomId: string,
  startTime: Date,
  endTime: Date
): Promise<boolean> {
  const lock = await db.slotLock.findUnique({
    where: {
      roomId_startTime_endTime: {
        roomId,
        startTime,
        endTime,
      },
    },
  })

  if (!lock) return false

  // Check if lock has expired
  if (lock.expiresAt < new Date()) {
    await db.slotLock.delete({
      where: {
        id: lock.id,
      },
    })
    return false
  }

  return true
}

// Clean up expired locks
export async function cleanupExpiredLocks(): Promise<void> {
  await db.slotLock.deleteMany({
    where: {
      expiresAt: { lt: new Date() },
    },
  })
}

// Create a booking
export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const isAvailable = await isSlotAvailable(
    input.roomId,
    input.startTime,
    input.endTime
  )

  if (!isAvailable) {
    throw new Error('Time slot is not available')
  }

  const isLocked = await isSlotLocked(input.roomId, input.startTime, input.endTime)
  if (isLocked) {
    throw new Error('Time slot is being booked by another user')
  }

  const booking = await db.booking.create({
    data: {
      title: input.title,
      description: input.description,
      startTime: input.startTime,
      endTime: input.endTime,
      userId: input.userId,
      roomId: input.roomId,
      companyId: input.companyId,
      status: 'PENDING',
    },
  })

  return booking
}

// Update booking
export async function updateBooking(
  bookingId: string,
  input: UpdateBookingInput
): Promise<Booking> {
  const booking = await db.booking.update({
    where: { id: bookingId },
    data: {
      title: input.title,
      description: input.description,
      status: input.status,
    },
  })

  return booking
}

// Cancel booking
export async function cancelBooking(bookingId: string): Promise<Booking> {
  return updateBooking(bookingId, { status: 'CANCELLED' })
}

// Get booking details with messages
export async function getBookingDetails(bookingId: string) {
  return db.booking.findUnique({
    where: { id: bookingId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      room: {
        select: {
          id: true,
          name: true,
        },
      },
      messages: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          createdAt: 'asc',
        },
      },
    },
  })
}

// Get user's bookings
export async function getUserBookings(userId: string) {
  return db.booking.findMany({
    where: { userId },
    include: {
      room: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      startTime: 'asc',
    },
  })
}

// Get room bookings in time range
export async function getRoomBookings(
  roomId: string,
  startDate: Date,
  endDate: Date
) {
  return db.booking.findMany({
    where: {
      roomId,
      AND: [
        { startTime: { lt: endDate } },
        { endTime: { gt: startDate } },
      ],
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      startTime: 'asc',
    },
  })
}

// Get company bookings
export async function getCompanyBookings(companyId: string) {
  return db.booking.findMany({
    where: { companyId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      room: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      startTime: 'desc',
    },
  })
}
