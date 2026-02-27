'use client'

import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import useSWR from 'swr'
import type { User } from '@prisma/client'
import type { AuthUser } from '@/lib/auth'
import { usePolling } from '@/hooks/use-polling'
import { useBookings } from '@/hooks/use-bookings'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import BookingCalendar from '@/components/bookings/booking-calendar'
import BookingsList from '@/components/bookings/bookings-list'
import QuickStats from '@/components/dashboard/quick-stats'
import { Calendar, Plus, BookOpen } from 'lucide-react'

interface DashboardClientProps {
  user: AuthUser
}

export default function DashboardClient({ user }: DashboardClientProps) {
  const [activeTab, setActiveTab] = useState('calendar')
  const { bookings, mutate: mutateBookings } = useBookings('my')
  const { isPolling } = usePolling(true, {
    onUpdate: (updates) => {
      // Refresh bookings when there are updates
      mutateBookings()
    },
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-slate-900">Welcome, {user.name}</h1>
              <p className="mt-2 text-slate-600">Manage your room bookings efficiently</p>
            </div>
            <Button size="lg" className="gap-2">
              <Plus className="h-5 w-5" />
              New Booking
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <QuickStats bookings={bookings} />

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-8">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="calendar" className="gap-2">
              <Calendar className="h-4 w-4" />
              Calendar
            </TabsTrigger>
            <TabsTrigger value="bookings" className="gap-2">
              <BookOpen className="h-4 w-4" />
              My Bookings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="calendar" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Room Calendar</CardTitle>
                <CardDescription>
                  View and manage room availability
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BookingCalendar userId={user.id} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bookings" className="mt-6">
            <BookingsList bookings={bookings} />
          </TabsContent>
        </Tabs>

        {/* Real-time Status */}
        <div className="mt-6 flex items-center gap-2 text-sm text-slate-600">
          <div className={`h-2 w-2 rounded-full ${isPolling ? 'bg-green-500' : 'bg-gray-400'}`} />
          {isPolling ? 'Real-time sync active' : 'Sync paused'}
        </div>
      </div>
    </div>
  )
}
