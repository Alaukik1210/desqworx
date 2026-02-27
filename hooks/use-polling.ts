'use client'

import { useEffect, useRef, useState } from 'react'

interface PollUpdate {
  type: 'BOOKING_UPDATED' | 'MESSAGE_ADDED' | 'BOOKING_CANCELLED'
  bookingId: string
  timestamp: Date
  data?: any
}

export function usePolling(
  enabled: boolean = true,
  options?: {
    interval?: number
    roomId?: string
    onUpdate?: (updates: PollUpdate[]) => void
  }
) {
  const [isPolling, setIsPolling] = useState(enabled)
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (!isPolling) return

    const poll = async () => {
      try {
        const response = await fetch('/api/webhooks/poll', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lastUpdated: lastUpdated.toISOString(),
            roomId: options?.roomId,
          }),
        })

        if (!response.ok) {
          console.error('[v0] Polling error:', response.statusText)
          return
        }

        const result = await response.json()
        const updates = result.updates || []

        if (updates.length > 0) {
          setLastUpdated(new Date(result.timestamp))
          options?.onUpdate?.(updates)
        }
      } catch (error) {
        console.error('[v0] Polling error:', error)
      }
    }

    // Initial poll
    poll()

    // Set up interval
    const interval = options?.interval || 3000 // 3 seconds
    pollIntervalRef.current = setInterval(poll, interval)

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current)
      }
    }
  }, [isPolling, lastUpdated, options?.interval, options?.roomId, options?.onUpdate])

  return {
    isPolling,
    setIsPolling,
    lastUpdated,
  }
}
