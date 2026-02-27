'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import type { Booking } from '@prisma/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cancelBooking } from '@/hooks/use-bookings'
import { Clock, MapPin, User, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

interface BookingsListProps {
  bookings: Booking[]
}

export default function BookingsList({ bookings }: BookingsListProps) {
  const [deleting, setDeleting] = useState<string | null>(null)

  const handleCancel = async (bookingId: string) => {
    try {
      setDeleting(bookingId)
      await cancelBooking(bookingId)
      toast.success('Booking cancelled')
    } catch (error) {
      toast.error('Failed to cancel booking')
      console.error(error)
    } finally {
      setDeleting(null)
    }
  }

  const statusColors = {
    PENDING: 'bg-amber-100 text-amber-800',
    CONFIRMED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
    COMPLETED: 'bg-blue-100 text-blue-800',
  } as const

  if (bookings.length === 0) {
    return (
      <Card>
        <CardContent className="pt-10">
          <div className="text-center py-12">
            <Clock className="mx-auto h-12 w-12 text-slate-400 mb-4" />
            <p className="text-lg font-semibold text-slate-900">No bookings yet</p>
            <p className="text-slate-600">Create your first booking to get started</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {bookings.map((booking) => (
        <Card key={booking.id} className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg">{booking.title}</CardTitle>
                {booking.description && (
                  <CardDescription className="mt-1">{booking.description}</CardDescription>
                )}
              </div>
              <Badge className={statusColors[booking.status]}>
                {booking.status}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            <div className="grid gap-3 text-sm">
              <div className="flex items-center gap-2 text-slate-600">
                <Clock className="h-4 w-4" />
                <span>
                  {format(booking.startTime, 'MMM d, yyyy h:mm a')} -{' '}
                  {format(booking.endTime, 'h:mm a')}
                </span>
              </div>
              {booking.roomId && (
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="h-4 w-4" />
                  <span>Room ID: {booking.roomId.slice(0, 8)}</span>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCancel(booking.id)}
                disabled={deleting === booking.id || booking.status === 'CANCELLED'}
                className="gap-1"
              >
                <Trash2 className="h-4 w-4" />
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
