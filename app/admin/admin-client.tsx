'use client'

import { useEffect, useState, useCallback } from 'react'
import useSWR from 'swr'
import type { AuthUser } from '@/lib/auth'
import { usePolling } from '@/hooks/use-polling'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Users, Building2, BarChart3, RefreshCw } from 'lucide-react'
import { format } from 'date-fns'

interface AdminDashboardClientProps {
  user: AuthUser
}

const fetcher = async <T,>(url: string): Promise<T[]> => {
  const response = await fetch(url)
  if (!response.ok) {
    return []
  }

  const data = await response.json()
  return Array.isArray(data) ? data : []
}

export default function AdminDashboardClient({ user }: AdminDashboardClientProps) {
  const [updateCount, setUpdateCount] = useState(0)
  const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null)

  // Fetch company data
  const { data: companies = [] } = useSWR(
    user.role === 'SUPER_ADMIN' ? '/api/companies' : null,
    fetcher
  )

  // Fetch users in company
  const { data: users = [], mutate: mutateUsers } = useSWR(
    user.companyId ? `/api/users?companyId=${user.companyId}` : null,
    fetcher
  )

  // Fetch company bookings
  const { data: bookings = [], mutate: mutateBookings } = useSWR(
    user.companyId ? `/api/bookings?filter=company` : null,
    fetcher
  )

  // Set up polling for real-time updates
  const { isPolling } = usePolling(true, {
    onUpdate: useCallback(
      (updates: unknown[]) => {
        setUpdateCount((prev) => prev + updates.length)
        setLastUpdateTime(new Date())
        mutateBookings()
        mutateUsers()
      },
      [mutateBookings, mutateUsers]
    ),
  })

  const stats = {
    totalUsers: users.length,
    totalBookings: bookings.length,
    pendingBookings: bookings.filter((b: any) => b.status === 'PENDING').length,
    confirmedBookings: bookings.filter((b: any) => b.status === 'CONFIRMED').length,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-slate-900">Admin Dashboard</h1>
              <p className="mt-2 text-slate-600">
                {user.role === 'SUPER_ADMIN'
                  ? 'System administration and analytics'
                  : 'Company management and analytics'}
              </p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 text-sm mb-2">
                <div className={`h-2 w-2 rounded-full ${isPolling ? 'bg-green-500' : 'bg-gray-400'}`} />
                {isPolling ? 'Real-time sync active' : 'Sync paused'}
              </div>
              {lastUpdateTime && (
                <div className="text-xs text-slate-600">
                  Last update: {format(lastUpdateTime, 'HH:mm:ss')}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Users</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{stats.totalUsers}</p>
                </div>
                <Users className="h-8 w-8 text-blue-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Bookings</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{stats.totalBookings}</p>
                </div>
                <Building2 className="h-8 w-8 text-green-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Pending</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{stats.pendingBookings}</p>
                </div>
                <BarChart3 className="h-8 w-8 text-amber-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Live Updates</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{updateCount}</p>
                </div>
                <RefreshCw className="h-8 w-8 text-purple-500 opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Real-time Activity</CardTitle>
                <CardDescription>
                  Monitor live booking updates and system activity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="rounded-lg bg-blue-50 p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-3 w-3 rounded-full bg-blue-500 animate-pulse" />
                      <div>
                        <p className="font-medium text-blue-900">Polling System Active</p>
                        <p className="text-sm text-blue-700">
                          Real-time updates every 3 seconds via webhook polling
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-2 text-sm">
                    <div className="flex justify-between border-b border-slate-200 pb-2">
                      <span className="text-slate-600">Total Updates</span>
                      <span className="font-semibold text-slate-900">{updateCount}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200 pb-2">
                      <span className="text-slate-600">Active Users</span>
                      <span className="font-semibold text-slate-900">{stats.totalUsers}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200 pb-2">
                      <span className="text-slate-600">Pending Approvals</span>
                      <Badge variant="outline">{stats.pendingBookings}</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Polling Documentation */}
            <Card>
              <CardHeader>
                <CardTitle>How Polling Works</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm text-slate-600">
                  <p>
                    The real-time polling system uses HTTP long-polling to fetch updates every 3 seconds. The system:
                  </p>
                  <ul className="list-disc space-y-1 ml-4">
                    <li>Queries the webhook endpoint for updates since last sync</li>
                    <li>Automatically refreshes booking data when changes detected</li>
                    <li>Handles missed updates gracefully with timestamps</li>
                    <li>Scales efficiently without requiring WebSocket infrastructure</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>
                  Manage users and their roles
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {users.length === 0 ? (
                    <p className="text-slate-600 text-center py-8">No users found</p>
                  ) : (
                    users.map((u: any) => (
                      <div
                        key={u.id}
                        className="flex items-center justify-between rounded-lg border border-slate-200 p-4"
                      >
                        <div>
                          <p className="font-medium text-slate-900">{u.name}</p>
                          <p className="text-sm text-slate-600">{u.email}</p>
                        </div>
                        <Badge variant="secondary">{u.role}</Badge>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bookings Tab */}
          <TabsContent value="bookings">
            <Card>
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>
                  View all company bookings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {bookings.length === 0 ? (
                    <p className="text-slate-600 text-center py-8">No bookings found</p>
                  ) : (
                    bookings.slice(0, 10).map((b: any) => (
                      <div
                        key={b.id}
                        className="flex items-center justify-between rounded-lg border border-slate-200 p-4"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">{b.title}</p>
                          <p className="text-sm text-slate-600">
                            {format(new Date(b.startTime), 'MMM d, yyyy HH:mm')}
                          </p>
                        </div>
                        <Badge
                          variant={
                            b.status === 'CONFIRMED'
                              ? 'default'
                              : b.status === 'PENDING'
                              ? 'secondary'
                              : 'destructive'
                          }
                        >
                          {b.status}
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
