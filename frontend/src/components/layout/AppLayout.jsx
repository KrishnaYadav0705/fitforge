import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Dumbbell,
  TrendingUp,
  User,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { BrandLogo } from '../ui/BrandLogo';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/plan', label: 'My Plan', icon: Dumbbell },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
  { to: '/profile', label: 'Profile', icon: User },
];

export function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.info('You have been logged out.');
    navigate('/');
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#0a0c0b] text-[#f3f5f2] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#1f2420] bg-[#0e110f]">
        <div className="flex h-16 items-center px-6 border-b border-[#1c211d]">
          <NavLink to="/dashboard">
            <BrandLogo />
          </NavLink>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#a3e635]/12 text-[#bef264] border border-[#a3e635]/20'
                    : 'text-[#9aa39c] border border-transparent hover:bg-[#171b18] hover:text-[#f3f5f2]'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-[#1c211d]">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#9aa39c] transition-colors hover:bg-[#1a1f1b] hover:text-red-300 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#1d221e] bg-[#0a0c0b]/90 px-4 sm:px-6 lg:px-8 backdrop-blur-md">
          <div className="lg:hidden">
            <NavLink to="/dashboard">
              <BrandLogo size="sm" />
            </NavLink>
          </div>
          <div className="hidden lg:block text-xs font-medium tracking-wider uppercase text-[#6e7770]">
            Build Consistency. Track Progress. Stay Strong.
          </div>

          <div className="flex items-center gap-3">
            <NavLink
              to="/profile"
              className="flex items-center gap-2.5 rounded-full border border-[#242a25] bg-[#121513] py-1 pl-1 pr-3 transition-colors hover:border-[#374038]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#a3e635]/15 text-xs font-bold text-[#bef264]">
                {initials}
              </span>
              <span className="max-w-[120px] truncate text-sm font-medium text-[#e7ece8] hidden sm:inline">
                {user?.name || 'Member'}
              </span>
            </NavLink>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden rounded-xl border border-[#242a25] bg-[#121513] p-2 text-[#9aa39c] hover:text-red-300"
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-[#1f2420] bg-[#0e110f]/95 px-2 py-2 backdrop-blur-md"
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-medium transition-colors ${
                isActive ? 'text-[#a3e635]' : 'text-[#8d968f]'
              }`
            }
          >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
