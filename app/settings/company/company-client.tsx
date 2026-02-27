'use client'

import { useState } from 'react'
import useSWR from 'swr'
import type { AuthUser } from '@/lib/auth'
import type { User } from '@prisma/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Trash2, Edit2, Building2 } from 'lucide-react'
import { toast } from 'sonner'

interface CompanyClientProps {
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

export default function CompanyClient({ user }: CompanyClientProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    role: 'EMPLOYEE',
  })

  const { data: users = [], mutate } = useSWR<(User & { _count?: any })[]>(
    user.companyId ? `/api/users?companyId=${user.companyId}` : null,
    fetcher
  )

  const handleInvite = async () => {
    try {
      if (!formData.email || !formData.name) {
        toast.error('Please fill in all required fields')
        return
      }

      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          companyId: user.companyId,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to invite user')
      }

      toast.success('User invited successfully')
      setIsOpen(false)
      setFormData({
        email: '',
        name: '',
        role: 'EMPLOYEE',
      })
      mutate()
    } catch (error) {
      toast.error('Failed to invite user')
    }
  }

  const handleRemove = async (userId: string) => {
    try {
      // This would require an additional DELETE endpoint for users
      // For now, we'll show a placeholder message
      toast.info('User removal requires admin confirmation')
    } catch (error) {
      toast.error('Failed to remove user')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3">
              <Building2 className="h-10 w-10 text-blue-600" />
              <div>
                <h1 className="text-4xl font-bold text-slate-900">Company Settings</h1>
                <p className="mt-1 text-slate-600">
                  Company ID: {user.companyId?.slice(0, 12)}...
                </p>
              </div>
            </div>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Invite Member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite Team Member</DialogTitle>
                <DialogDescription>
                  Add a new member to your team
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Name *</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Full name"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Email *</label>
                  <Input
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    type="email"
                    placeholder="email@company.com"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Role</label>
                  <Select value={formData.role} onValueChange={(value) => 
                    setFormData({ ...formData, role: value })
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EMPLOYEE">Employee</SelectItem>
                      <SelectItem value="COMPANY_ADMIN">Company Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button onClick={handleInvite} className="w-full">
                  Send Invitation
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Team Members */}
        <Card>
          <CardHeader>
            <CardTitle>Team Members</CardTitle>
            <CardDescription>
              Manage your company's team members and their roles
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {users.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-slate-600">No team members yet</p>
                </div>
              ) : (
                users.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 p-4"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">{u.name}</p>
                      <p className="text-sm text-slate-600">{u.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{u.role}</Badge>
                      {u.id !== user.id && user.role === 'COMPANY_ADMIN' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemove(u.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Company Information */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Company Information</CardTitle>
            <CardDescription>
              General settings and information about your company
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="text-sm font-medium text-slate-600">Company ID</label>
                <p className="mt-1 font-mono text-sm text-slate-900">{user.companyId}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600">Your Role</label>
                <p className="mt-1 text-slate-900">
                  <Badge>{user.role}</Badge>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
