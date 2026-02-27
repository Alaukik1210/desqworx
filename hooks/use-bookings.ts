'use client'

import useSWR from 'swr'
import type { Booking } from '@prisma/client'

const normalizeBooking = (booking: any): Booking => ({
  ...booking,
  startTime: new Date(booking.startTime),
  endTime: new Date(booking.endTime),
  createdAt: new Date(booking.createdAt),
  updatedAt: new Date(booking.updatedAt),
})

const fetcher = async (url: string): Promise<Booking[]> => {
  const response = await fetch(url)
  if (!response.ok) {
    return []
  }

  const data = await response.json()
  if (!Array.isArray(data)) {
    return []
  }

  return data.map((booking) => normalizeBooking(booking))
}

export function useBookings(filter: 'my' | 'company' = 'my') {
  const { data, error, isLoading, mutate } = useSWR<Booking[]>(
    `/api/bookings?filter=${filter}`,
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    }
  )

  return {
    bookings: data || [],
    isLoading,
    error,
    mutate,
  }
}

export function useRoomBookings(roomId: string, startDate?: Date, endDate?: Date) {
  const startStr = startDate?.toISOString() || new Date().toISOString()
  const endStr = endDate
    ? endDate.toISOString()
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days ahead

  const { data, error, isLoading, mutate } = useSWR<Booking[]>(
    roomId ? `/api/rooms/${roomId}/bookings?startDate=${startStr}&endDate=${endStr}` : null,
    fetcher
  )

  return {
    bookings: data || [],
    isLoading,
    error,
    mutate,
  }
}

export async function createBooking(data: {
  title: string
  description?: string
  startTime: Date
  endTime: Date
  roomId: string
}) {
  const response = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...data,
      startTime: data.startTime.toISOString(),
      endTime: data.endTime.toISOString(),
    }),
  })

  if (!response.ok) {
    throw new Error((await response.json()).error)
  }

  return response.json()
}

export async function updateBooking(id: string, data: Partial<Booking>) {
  const response = await fetch(`/api/bookings/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    throw new Error((await response.json()).error)
  }

  return response.json()
}

export async function cancelBooking(id: string) {
  const response = await fetch(`/api/bookings/${id}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error((await response.json()).error)
  }

  return response.json()
}
