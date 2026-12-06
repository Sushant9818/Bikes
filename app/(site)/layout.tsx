import Navbar from '@/components/Navbar'
import { Breadcrumb } from '@/components/Breadcrumb'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <Navbar />
      <Breadcrumb />
      <main>{children}</main>
    </div>
  )
}
