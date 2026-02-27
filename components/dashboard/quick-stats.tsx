'use client'

import type { Booking } from '@prisma/client'
import { Card, CardContent } from '@/components/ui/card'
import { Calendar, CheckCircle2, Clock, XCircle } from 'lucide-react'
import { useMemo } from 'react'

interface QuickStatsProps {
  bookings: Booking[]
}

export default function QuickStats({ bookings }: QuickStatsProps) {
  const stats = useMemo(() => {
    const now = new Date()
    const confirmed = bookings.filter(b => b.status === 'CONFIRMED').length
    const pending = bookings.filter(b => b.status === 'PENDING').length
    const cancelled = bookings.filter(b => b.status === 'CANCELLED').length
    const upcoming = bookings.filter(b => b.startTime > now && b.status !== 'CANCELLED').length

    return {
      total: bookings.length,
      confirmed,
      pending,
      cancelled,
      upcoming,
    }
  }, [bookings])

  const statCards = [
    {
      title: 'Total Bookings',
      value: stats.total,
      icon: Calendar,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Confirmed',
      value: stats.confirmed,
      icon: CheckCircle2,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Pending',
      value: stats.pending,
      icon: Clock,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
    },
    {
      title: 'Upcoming',
      value: stats.upcoming,
      icon: Calendar,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {statCards.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.title} className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">{stat.title}</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{stat.value}</p>
                </div>
                <div className={`rounded-lg ${stat.bgColor} p-3`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
