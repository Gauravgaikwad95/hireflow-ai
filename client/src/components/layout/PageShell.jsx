import Sidebar from './Sidebar.jsx';
import Navbar from './Navbar.jsx';
import useUIStore from '../../store/uiStore.js';

export default function PageShell({ children }) {
  const { sidebarOpen } = useUIStore();
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-16'}`}>
        <Navbar />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
