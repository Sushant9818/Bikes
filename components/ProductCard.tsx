import Link from 'next/link'
import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import AdminCardActions from '@/components/AdminCardActions'
import { Eye, ShoppingCart } from 'lucide-react'
import { formatNPR } from '@/lib/currency'
import { getImageUrl, PLACEHOLDER_IMAGE } from '@/lib/images'
import { vehicleDescription, vehicleTypeLabel, partDescription, partCategoryLabel } from '@/lib/catalogDescriptions'
import { PRODUCT_BLUR_DATA_URL } from '@/lib/blur-data-url'
import type { Vehicle, Part } from '@prisma/client'

type ProductItem = Vehicle | Part

interface ProductCardProps {
  item: ProductItem
  type: 'vehicle' | 'part'
  serialNumber?: number
  priority?: boolean
  onEdit?: (item: ProductItem) => void
  onDelete?: (item: ProductItem) => void
  onAddToCart?: (item: ProductItem) => void
}

export default function ProductCard({ item, type, serialNumber, priority = false, onEdit, onDelete, onAddToCart }: ProductCardProps) {
  const isVehicle = type === 'vehicle'
  const quantity = isVehicle ? (item as Vehicle).quantity ?? 0 : (item as Part).quantity ?? 0
  const isLowStock = quantity <= 5

  const imgSrc = getImageUrl(item)
  const isAdminCard = Boolean(onEdit || onDelete)
  const showAddToCart = Boolean(onAddToCart) && !isAdminCard

  const getName = () => isVehicle ? (item as Vehicle).modelName : (item as Part).partName
  const getTypeLabel = () => isVehicle ? vehicleTypeLabel((item as Vehicle).type) : partCategoryLabel((item as Part).type)
  const getDescription = () => isVehicle ? vehicleDescription(item as Vehicle) : partDescription(item as Part)
  const getPrice = () => isVehicle ? (item as Vehicle).price : (item as Part).price
  const getDetailLink = () => isVehicle ? `/products/${item.id}` : `/parts/${item.id}`

  const badgeBgColor = isVehicle ? 'bg-[#C70010]/10 text-[#C70010]' : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'

  return (
    <article className="group relative flex flex-col h-full bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-md hover:shadow-xl hover:border-[#C70010]/30 hover:-translate-y-1 transition-all duration-300 dark:bg-zinc-900 dark:border-zinc-800">
      {serialNumber != null && (
        <span className="absolute top-3 right-3 z-20 min-w-[2rem] text-center bg-[#C70010] text-white text-xs font-bold px-2.5 py-2 rounded-full shadow-lg">
          #{serialNumber}
        </span>
      )}
      <Link href={getDetailLink()} className="relative aspect-[4/3] bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-700 overflow-hidden block">
        <Image
          src={imgSrc}
          alt={getName()}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover group-hover:scale-110 transition-transform duration-500"
          priority={priority}
          placeholder="blur"
          blurDataURL={PRODUCT_BLUR_DATA_URL}
        />
        {isLowStock && <Badge variant="destructive" className="absolute bottom-3 left-3 z-10 shadow">Low Stock</Badge>}
      </Link>
      <div className="flex flex-col flex-1 p-5">
        <Badge className={`w-fit mb-2 border-0 ${badgeBgColor}`}>{getTypeLabel()}</Badge>
        <Link href={getDetailLink()}>
          <h3 className="font-bold text-lg text-zinc-900 leading-tight mb-2 hover:text-[#C70010] transition-colors dark:text-zinc-100">{getName()}</h3>
        </Link>
        <p className="text-sm text-zinc-500 line-clamp-2 mb-4 flex-1 dark:text-zinc-300">{getDescription()}</p>
        <div className="flex items-center justify-between gap-2 mb-3">
          <p className="font-bold text-xl text-[#C70010]">{formatNPR(getPrice())}</p>
          <Badge variant={isLowStock ? 'destructive' : 'secondary'} className="text-xs">
            {isVehicle ? 'Stock' : 'Qty'}: {quantity}
          </Badge>
        </div>
        {isAdminCard ? (
          <div className="space-y-2 mt-auto">
            <AdminCardActions onEdit={onEdit ? () => onEdit(item) : undefined} onDelete={onDelete ? () => onDelete(item) : undefined} />
            <Button asChild size="sm" variant="ghost" className="w-full rounded-xl text-zinc-600 dark:text-zinc-300">
              <Link href={getDetailLink()}>View details</Link>
            </Button>
          </div>
        ) : showAddToCart ? (
          <div className="flex gap-2 mt-auto pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <Button asChild size="sm" className="flex-1 bg-[#C70010] hover:bg-[#C5000F] rounded-xl">
              <Link href={getDetailLink()}><Eye className="w-4 h-4 mr-1" />View</Link>
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="border-[#C70010] text-[#C70010] hover:bg-[#C70010] hover:text-white rounded-xl"
              onClick={() => onAddToCart?.(item)}
            >
              <ShoppingCart className="w-4 h-4 mr-1" /> Add
            </Button>
          </div>
        ) : (
          <Button asChild size="sm" className="w-full mt-auto bg-[#C70010] hover:bg-[#C5000F] rounded-xl">
            <Link href={getDetailLink()}>View Details</Link>
          </Button>
        )}
      </div>
    </article>
  )
}
