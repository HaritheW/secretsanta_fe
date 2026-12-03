import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  ScrollText,
  Settings2,
  Users,
  Shuffle,
} from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { Snowfall } from '@/components/Snowfall'
import { SettledSnow } from '@/components/SettledSnow'
import { MusicPlayer } from '@/components/MusicPlayer'
import { useAuthStore } from '@/store/authStore'

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/employees', label: 'Employees', icon: Users },
  { to: '/admin/event', label: 'Event', icon: Settings2 },
  { to: '/admin/assignments', label: 'Assignments', icon: Shuffle },
  { to: '/admin/questionnaires', label: 'Questionnaires', icon: ClipboardList },
  { to: '/admin/activity', label: 'Activity', icon: ScrollText },
]

export function AdminLayout() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  const onLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="relative min-h-full overflow-x-hidden bg-[radial-gradient(ellipse_at_top,_#123d2f_0%,_#071510_55%,_#050f0c_100%)]">
      <Snowfall />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-56"
        style={{
          background:
            'radial-gradient(ellipse 85% 90% at 50% -10%, rgba(201,162,39,0.16) 0%, rgba(201,162,39,0.07) 35%, transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto flex min-h-full max-w-7xl flex-col px-4 py-5 md:px-6 lg:px-8">
        <header className="mb-6 flex flex-col gap-4 border-b border-gold/15 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo className="h-11 w-11 rounded-xl" />
            <div>
              <p className="font-display text-2xl leading-none tracking-wide text-cream md:text-3xl">
                Secret Santa
              </p>

              <p className="mt-1 text-xs uppercase tracking-[0.22em] text-mist">Admin portal · 2026</p>

            </div>

          </div>

          <div className="flex flex-wrap items-center gap-3">
            <MusicPlayer />
            <div className="relative overflow-visible rounded-full border border-gold/20 bg-night/40 px-3 py-1.5 text-sm text-cream">
              <SettledSnow compact />
              <span className="relative z-10">{user?.name}</span>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="relative inline-flex items-center gap-2 overflow-visible rounded-xl border border-gold/25 px-3 py-2 text-sm text-cream hover:border-gold/50 hover:bg-white/5"
            >
              <SettledSnow compact />
              <LogOut size={16} className="relative z-10" />
              <span className="relative z-10">Sign out</span>

            </button>

          </div>

        </header>

        <div className="grid flex-1 gap-6 lg:grid-cols-[220px_1fr]">
          <nav className="panel h-fit rounded-2xl p-3">
            <ul className="space-y-1">
              {links.map(({ to, label, icon: Icon, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                        isActive
                          ? 'bg-gold/15 text-gold-soft'
                          : 'text-cream/80 hover:bg-white/5 hover:text-cream'
                      }`
                    }
                  >
                    <Icon size={16} />
                    {label}
                  </NavLink>

                </li>

              ))}
            </ul>

          </nav>

          <main className="pb-10">
            <Outlet />
          </main>

        </div>

      </div>

    </div>

  )
}
