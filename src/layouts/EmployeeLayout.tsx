import { Outlet, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { ForestBackdrop } from '@/assets/illustrations/ForestBackdrop'
import { BrandLogo } from '@/components/BrandLogo'
import { Snowfall } from '@/components/Snowfall'
import { SettledSnow } from '@/components/SettledSnow'
import { InboxMailButton } from '@/components/InboxMailButton'
import { MusicPlayer } from '@/components/MusicPlayer'
import { useAuthStore } from '@/store/authStore'

export function EmployeeLayout() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  return (
    <div className="relative h-dvh max-h-dvh overflow-hidden bg-[#050f0c]">
      <ForestBackdrop className="z-0" />
      <Snowfall density={72} />

      <div className="relative z-10 mx-auto flex h-full max-w-5xl flex-col px-4 pt-7 pb-3 md:px-6 md:pt-8">
        <header className="mb-1 flex shrink-0 items-center justify-between gap-3 overflow-visible pt-2 pb-2">
          <div className="flex items-center gap-3">
            <BrandLogo className="h-10 w-10 rounded-xl" />
            <div className="drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
              <p className="font-display text-xl leading-none text-cream md:text-2xl">
                Secret Santa
              </p>

              <p className="mt-0.5 text-[10px] tracking-[0.16em] text-mist uppercase">
                {user?.name?.split(' ')[0] || user?.name}
              </p>

            </div>

          </div>

          <div className="flex items-center gap-2">
            <InboxMailButton />
            <MusicPlayer />
            <button
              type="button"
              onClick={async () => {
                await logout()
                navigate('/login')
              }}
              className="relative inline-flex items-center gap-2 overflow-visible rounded-xl border border-gold/25 bg-night/40 px-3 py-2 text-sm text-cream backdrop-blur-md hover:border-gold/50 hover:bg-white/5"
              aria-label="Sign out"
            >
              <SettledSnow compact />
              <LogOut size={15} className="relative z-10" />
              <span className="relative z-10 hidden sm:inline">Sign out</span>

            </button>

          </div>

        </header>

        <main className="min-h-0 flex-1 overflow-hidden">
          <Outlet />
        </main>

      </div>

    </div>

  )
}
