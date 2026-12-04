import ProductCard from '@/components/ProductCard'
import type { Part } from '@prisma/client'

interface PartCardProps {
  part: Part
  serialNumber?: number
  onEdit?: (part: Part) => void
  onDelete?: (part: Part) => void
  onAddToCart?: (part: Part) => void
}

export default function PartCard({ part, serialNumber, onEdit, onDelete, onAddToCart }: PartCardProps) {
  return (
    <ProductCard
      item={part}
      type="part"
      serialNumber={serialNumber}
      onEdit={onEdit ? (item) => onEdit(item as Part) : undefined}
      onDelete={onDelete ? (item) => onDelete(item as Part) : undefined}
      onAddToCart={onAddToCart ? (item) => onAddToCart(item as Part) : undefined}
    />
  )
}
