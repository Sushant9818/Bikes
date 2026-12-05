'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRecentlyViewed } from './RecentlyViewedProvider';
import { Clock } from 'lucide-react';
import { PRODUCT_BLUR_DATA_URL } from '@/lib/blur-data-url';

export function RecentlyViewedSection() {
  const { viewedParts } = useRecentlyViewed();

  if (viewedParts.length === 0) {
    return null;
  }

  return (
    <section className="py-12 bg-zinc-50 dark:bg-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 mb-8">
          <Clock className="h-6 w-6 text-zinc-600 dark:text-zinc-300" />
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Recently Viewed</h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {viewedParts.map((part) => (
            <Link
              key={part.id}
              href={`/parts/${part.id}`}
              className="group"
            >
              <div className="bg-white dark:bg-zinc-800 rounded-lg overflow-hidden hover:shadow-lg dark:hover:shadow-lg dark:shadow-gray-900 transition-shadow">
                {part.imageUrl && (
                  <div className="aspect-square bg-zinc-200 dark:bg-zinc-700 overflow-hidden relative">
                    <Image
                      src={part.imageUrl}
                      alt={part.partName}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                      className="object-cover group-hover:scale-110 transition-transform duration-300"
                      priority={false}
                      placeholder="blur"
                      blurDataURL={PRODUCT_BLUR_DATA_URL}
                    />
                  </div>
                )}
                <div className="p-3">
                  <h3 className="font-semibold text-zinc-900 dark:text-white text-sm line-clamp-2">
                    {part.partName}
                  </h3>
                  <p className="text-blue-600 dark:text-blue-400 font-bold text-sm mt-2">
                    Rs {part.price.toFixed(0)}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
