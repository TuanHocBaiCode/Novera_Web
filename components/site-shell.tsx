import Header from '@/components/header'
import Footer from '@/components/footer'
import Drawers from '@/components/drawers'

export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-500">
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
      <Drawers />
    </div>
  )
}
