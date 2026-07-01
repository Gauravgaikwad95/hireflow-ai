import { Bell, Menu, Search } from 'lucide-react';
import useAuthStore from '../../store/authStore.js';
import useUIStore from '../../store/uiStore.js';
import Avatar from '../shared/Avatar.jsx';

export default function Navbar() {
  const { user } = useAuthStore();
  const { toggleSidebar } = useUIStore();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 gap-4 sticky top-0 z-10">
      <button onClick={toggleSidebar} className="text-gray-500 hover:text-gray-700 lg:hidden">
        <Menu className="w-5 h-5" />
      </button>
      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Search jobs, candidates…" className="input pl-9 bg-gray-50 border-gray-100 text-sm h-9" />
        </div>
      </div>
      <div className="flex items-center gap-3 ml-auto">
        <button className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
          <Bell className="w-5 h-5" />
        </button>
        <Avatar src={user?.avatar} name={user?.name} size="sm" className="cursor-pointer" />
      </div>
    </header>
  );
}
