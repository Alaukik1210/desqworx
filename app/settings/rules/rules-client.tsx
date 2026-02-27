'use client'

import { useState } from 'react'
import useSWR from 'swr'
import type { AuthUser } from '@/lib/auth'
import type { BookingRule, RuleType } from '@prisma/client'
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
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Plus, Trash2, Edit2 } from 'lucide-react'
import { toast } from 'sonner'

interface RulesClientProps {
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

const RULE_TYPES: RuleType[] = [
  'MAX_DURATION',
  'MIN_NOTICE',
  'MAX_BOOKINGS_PER_DAY',
  'BLOCKED_TIME',
  'ADVANCE_BOOKING_LIMIT',
]

export default function RulesClient({ user }: RulesClientProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'MAX_DURATION' as RuleType,
    value: '',
    isActive: true,
  })

  const { data: rules = [], mutate } = useSWR<BookingRule[]>(
    user.companyId ? `/api/rules?companyId=${user.companyId}` : null,
    fetcher
  )

  const handleSubmit = async () => {
    try {
      if (!formData.name || !formData.type || !formData.value) {
        toast.error('Please fill in all required fields')
        return
      }

      const method = editingId ? 'PATCH' : 'POST'
      const url = editingId ? `/api/rules/${editingId}` : '/api/rules'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          companyId: user.companyId,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to save rule')
      }

      toast.success(editingId ? 'Rule updated' : 'Rule created')
      setIsOpen(false)
      setEditingId(null)
      setFormData({
        name: '',
        description: '',
        type: 'MAX_DURATION',
        value: '',
        isActive: true,
      })
      mutate()
    } catch (error) {
      toast.error('Failed to save rule')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/rules/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Failed to delete')
      toast.success('Rule deleted')
      mutate()
    } catch (error) {
      toast.error('Failed to delete rule')
    }
  }

  const handleEdit = (rule: BookingRule) => {
    setFormData({
      name: rule.name,
      description: rule.description || '',
      type: rule.type,
      value: rule.value,
      isActive: rule.isActive,
    })
    setEditingId(rule.id)
    setIsOpen(true)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900">Booking Rules</h1>
            <p className="mt-2 text-slate-600">Configure booking restrictions and policies</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" onClick={() => setEditingId(null)}>
                <Plus className="h-4 w-4" />
                New Rule
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>{editingId ? 'Edit Rule' : 'Create New Rule'}</DialogTitle>
                <DialogDescription>
                  {editingId ? 'Update' : 'Create'} a booking rule for your company
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Rule Name *</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Maximum booking duration"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Type *</label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) =>
                      setFormData({ ...formData, type: value as RuleType })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {RULE_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type.replace(/_/g, ' ')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Value *</label>
                  <Input
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    placeholder="e.g., 4 hours"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Optional description"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.isActive}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, isActive: checked })
                    }
                  />
                  <label className="text-sm font-medium">Active</label>
                </div>

                <Button onClick={handleSubmit} className="w-full">
                  {editingId ? 'Update Rule' : 'Create Rule'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-4">
          {rules.length === 0 ? (
            <Card>
              <CardContent className="pt-10">
                <div className="text-center py-12">
                  <p className="text-lg font-semibold text-slate-900">No rules yet</p>
                  <p className="text-slate-600">Create your first booking rule</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            rules.map((rule) => (
              <Card key={rule.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{rule.name}</CardTitle>
                      {rule.description && (
                        <CardDescription className="mt-1">{rule.description}</CardDescription>
                      )}
                    </div>
                    <Badge variant={rule.isActive ? 'default' : 'secondary'}>
                      {rule.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-600">Type</p>
                      <p className="font-semibold text-slate-900">{rule.type.replace(/_/g, ' ')}</p>
                    </div>
                    <div>
                      <p className="text-slate-600">Value</p>
                      <p className="font-semibold text-slate-900">{rule.value}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(rule)}
                      className="gap-1"
                    >
                      <Edit2 className="h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(rule.id)}
                      className="gap-1 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
