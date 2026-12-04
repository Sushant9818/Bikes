'use client'

import { useEffect, useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Store {
  id: number
  name: string
  address: string
  phone: string
}

interface StoreSelectorProps {
  value: string
  onChange: (storeId: string) => void
  error?: string
}

export default function StoreSelector({ value, onChange, error }: StoreSelectorProps) {
  const [stores, setStores] = useState<Store[]>([])
  const [loading, setLoading] = useState(true)
  const errorId = error ? 'store-error' : undefined

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const response = await fetch('/api/stores')
        const data = await response.json()
        setStores(data.stores)
      } catch (error) {
        console.error('Failed to load stores:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchStores()
  }, [])

  if (loading) return <div className="text-zinc-600 dark:text-zinc-300">Loading stores...</div>

  const selectedStore = stores.find((s) => String(s.id) === value)

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">
        Pick-up Location
      </label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger 
          className={`w-full ${error ? 'border-red-500 dark:border-red-500' : ''}`}
          aria-describedby={errorId}
        >
          <SelectValue placeholder="Select a store" />
        </SelectTrigger>
        <SelectContent>
          {stores.map((store) => (
            <SelectItem key={store.id} value={String(store.id)}>
              {store.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <div 
          id={errorId}
          className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-sm text-red-700 dark:text-red-400"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {selectedStore && !error && (
        <div className="mt-3 p-3 bg-zinc-50 dark:bg-zinc-900 rounded text-sm text-zinc-600 dark:text-zinc-300">
          <p className="font-medium text-zinc-700 dark:text-zinc-300">{selectedStore.name}</p>
          <p>{selectedStore.address}</p>
          <p>{selectedStore.phone}</p>
        </div>
      )}
    </div>
  )
}
