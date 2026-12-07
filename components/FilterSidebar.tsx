'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ChevronDown, X } from 'lucide-react'

interface FilterSidebarProps {
  minPrice: string
  maxPrice: string
  sort: string | ''
  onMinPriceChange: (val: string) => void
  onMaxPriceChange: (val: string) => void
  onSortChange: (val: string) => void
  onClearFilters: () => void
  activeFilterCount: number
  isMobile?: boolean
  onClose?: () => void
}

export default function FilterSidebar({
  minPrice,
  maxPrice,
  sort,
  onMinPriceChange,
  onMaxPriceChange,
  onSortChange,
  onClearFilters,
  activeFilterCount,
  isMobile,
  onClose,
}: FilterSidebarProps) {
  const [expanded, setExpanded] = useState({ price: true, sort: true })

  const toggleSection = (section: 'price' | 'sort') => {
    setExpanded(prev => ({ ...prev, [section]: !prev[section] }))
  }

  const handleClear = () => {
    onClearFilters()
    setExpanded({ price: true, sort: true })
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">Filters</h2>
        {activeFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="text-xs text-[#C70010]"
          >
            Clear all
          </Button>
        )}
        {isMobile && onClose && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="ml-auto"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <div className="border-b border-zinc-200 dark:border-zinc-800" />

      <div>
        <button
          onClick={() => toggleSection('price')}
          className="w-full flex items-center justify-between py-2 hover:text-[#C70010] transition-colors"
        >
          <span className="font-medium text-zinc-900 dark:text-zinc-100">Price</span>
          <ChevronDown
            className={`w-4 h-4 transition-transform ${
              expanded.price ? 'rotate-180' : ''
            }`}
          />
        </button>
        {expanded.price && (
          <div className="mt-4 space-y-3">
            <div>
              <Label htmlFor="minPrice" className="text-xs text-zinc-600 dark:text-zinc-400">
                Min Price
              </Label>
              <Input
                id="minPrice"
                type="number"
                placeholder="Rs 0"
                value={minPrice}
                onChange={(e) => onMinPriceChange(e.target.value)}
                className="mt-1 rounded-lg"
              />
            </div>
            <div>
              <Label htmlFor="maxPrice" className="text-xs text-zinc-600 dark:text-zinc-400">
                Max Price
              </Label>
              <Input
                id="maxPrice"
                type="number"
                placeholder="Any"
                value={maxPrice}
                onChange={(e) => onMaxPriceChange(e.target.value)}
                className="mt-1 rounded-lg"
              />
            </div>
          </div>
        )}
      </div>

      <div className="border-b border-zinc-200 dark:border-zinc-800" />

      <div>
        <button
          onClick={() => toggleSection('sort')}
          className="w-full flex items-center justify-between py-2 hover:text-[#C70010] transition-colors"
        >
          <span className="font-medium text-zinc-900 dark:text-zinc-100">Sort By</span>
          <ChevronDown
            className={`w-4 h-4 transition-transform ${
              expanded.sort ? 'rotate-180' : ''
            }`}
          />
        </button>
        {expanded.sort && (
          <div className="mt-4 space-y-2">
            {[
              { value: '', label: 'Default' },
              { value: 'price_asc', label: 'Price: Low to High' },
              { value: 'price_desc', label: 'Price: High to Low' },
            ].map((option) => (
              <label key={option.value} className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-zinc-50 dark:hover:bg-zinc-800">
                <input
                  type="radio"
                  name="sort"
                  value={option.value}
                  checked={sort === option.value}
                  onChange={(e) => onSortChange(e.target.value)}
                  className="w-4 h-4"
                />
                <span className="text-sm text-zinc-700 dark:text-zinc-300">{option.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
