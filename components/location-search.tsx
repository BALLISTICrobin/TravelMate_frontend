"use client"

import { useEffect, useMemo, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'

type Suggestion = { label: string; lat: number; lon: number }

interface LocationSearchProps {
  onSelect: (s: Suggestion) => void
  placeholder?: string
}

export default function LocationSearch({ onSelect, placeholder = 'Search a place...' }: LocationSearchProps) {
  const [q, setQ] = useState('')
  const [items, setItems] = useState<Suggestion[]>([])
  const [open, setOpen] = useState(false)

  // debounce query
  const debounced = useMemo(() => {
    let t: any
    return (val: string) => {
      clearTimeout(t)
      t = setTimeout(async () => {
        if (!val.trim()) { setItems([]); setOpen(false); return }
        try {
          const res = await fetch(`/api/geocode?q=${encodeURIComponent(val)}`)
          const json = await res.json()
          setItems(json.results || [])
          setOpen(true)
        } catch {
          setItems([])
          setOpen(false)
        }
      }, 250)
    }
  }, [])

  useEffect(() => { debounced(q) }, [q, debounced])

  return (
    <div className="relative">
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        className="bg-white border-gray-300"
      />
      {open && items.length > 0 && (
        <Card className="absolute z-20 mt-1 w-full bg-white border border-gray-200 shadow-lg">
          <ul className="max-h-64 overflow-auto">
            {items.map((s, i) => (
              <li
                key={`${s.label}-${i}`}
                className="px-3 py-2 text-sm hover:bg-gray-50 cursor-pointer"
                onClick={() => { setQ(s.label); setOpen(false); onSelect(s) }}
              >
                {s.label}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
