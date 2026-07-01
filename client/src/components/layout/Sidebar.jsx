import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Briefcase, Users, BarChart3, Settings, LogOut, Zap, Menu, UserCircle } from 'lucide-react';
import useAuthStore from '../../store/authStore.js';
import useUIStore from '../../store/uiStore.js';
import { useLogout } from '../../hooks/useAuth.js';
import Avatar from '../shared/Avatar.jsx';
import { APP_NAME } from '../../utils/constants.js';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['company_admin', 'recruiter', 'interviewer'] },
  { to: '/jobs', icon: Briefcase, label: 'Jobs', roles: null },
  { to: '/pipeline', icon: Users, label: 'Pipeline', roles: ['company_admin', 'recruiter', 'interviewer'] },
  { to: '/analytics', icon: BarChart3, label: 'Analytics', roles: ['company_admin', 'recruiter'] },
  { to: '/settings', icon: Settings, label: 'Settings', roles: ['company_admin'] },
  { to: '/profile',  icon: UserCircle, label: 'My Profile', roles: null },
];

export default function Sidebar() {
  const location = useLocation();
  const { user } = useAuthStore();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const logout = useLogout();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/30 z-20 lg:hidden" onClick={toggleSidebar} />}

      <aside className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 flex flex-col z-30 transition-all duration-300
        ${sidebarOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full lg:translate-x-0 lg:w-16'}`}>

        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-gray-100">
          <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-brand-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Zap className="w-4 h-4 text-white" />
          </div>
          {sidebarOpen && <span className="ml-3 text-base font-bold text-gray-900">{APP_NAME}</span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label, roles }) => {
            if (roles && !roles.includes(user?.role)) return null;
            const active = location.pathname === to || location.pathname.startsWith(to + '/');
            return (
              <Link key={to} to={to} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${active ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
                <Icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-primary-600' : ''}`} />
                {sidebarOpen && <span>{label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        {user && (
          <div className="p-3 border-t border-gray-100">
            <div className="flex items-center gap-3 px-2 py-2 rounded-lg">
              <Avatar src={user.avatar} name={user.name} size="sm" />
              {sidebarOpen && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{user.role?.replace('_', ' ')}</p>
                </div>
              )}
            </div>
            <button onClick={() => logout.mutate()} className="mt-1 w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <LogOut className="w-4 h-4 flex-shrink-0" />
              {sidebarOpen && 'Sign out'}
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
