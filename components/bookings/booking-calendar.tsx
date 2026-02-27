'use client'

import { useState, useMemo } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay } from 'date-fns'
import useSWR from 'swr'
import type { Booking } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface BookingCalendarProps {
  userId: string
}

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

export default function BookingCalendar({ userId }: BookingCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  
  // Fetch bookings for the current month
  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  
  const { data: bookings = [] } = useSWR<Booking[]>(
    `/api/bookings?filter=my`,
    fetcher
  )

  const monthDays = eachDayOfInterval({
    start: monthStart,
    end: monthEnd,
  })

  const bookingsByDate = useMemo(() => {
    const map = new Map<string, Booking[]>()
    bookings.forEach((booking) => {
      const dateKey = format(booking.startTime, 'yyyy-MM-dd')
      if (!map.has(dateKey)) {
        map.set(dateKey, [])
      }
      map.get(dateKey)?.push(booking)
    })
    return map
  }, [bookings])

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const firstDayOfMonth = monthStart.getDay()
  const fillerDays = Array(firstDayOfMonth).fill(null)

  return (
    <div className="space-y-6">
      {/* Month Navigation */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={goToPreviousMonth}
            className="gap-1"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={goToNextMonth}
            className="gap-1"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="grid gap-4">
        {/* Week day headers */}
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((day) => (
            <div
              key={day}
              className="rounded-lg bg-slate-100 py-3 text-center font-semibold text-slate-700"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 gap-2">
          {/* Filler days */}
          {fillerDays.map((_, i) => (
            <div key={`filler-${i}`} className="rounded-lg bg-slate-50" />
          ))}

          {/* Month days */}
          {monthDays.map((day) => {
            const dateKey = format(day, 'yyyy-MM-dd')
            const dayBookings = bookingsByDate.get(dateKey) || []
            const isCurrentDay = isToday(day)

            return (
              <div
                key={dateKey}
                className={`rounded-lg border-2 p-2 min-h-24 transition-colors ${
                  isCurrentDay
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="text-sm font-semibold text-slate-900">
                  {format(day, 'd')}
                </div>
                <div className="mt-1 space-y-1">
                  {dayBookings.slice(0, 2).map((booking) => (
                    <div
                      key={booking.id}
                      className={`truncate rounded px-2 py-1 text-xs font-medium text-white ${
                        booking.status === 'CONFIRMED'
                          ? 'bg-green-500'
                          : booking.status === 'PENDING'
                          ? 'bg-amber-500'
                          : 'bg-red-500'
                      }`}
                      title={booking.title}
                    >
                      {booking.title}
                    </div>
                  ))}
                  {dayBookings.length > 2 && (
                    <div className="text-xs text-slate-500">
                      +{dayBookings.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Booking Legend */}
      <div className="flex gap-4 pt-4 border-t border-slate-200">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-green-500" />
          <span className="text-sm text-slate-600">Confirmed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-amber-500" />
          <span className="text-sm text-slate-600">Pending</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-red-500" />
          <span className="text-sm text-slate-600">Cancelled</span>
        </div>
      </div>
    </div>
  )
}
