import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../components/navigation/Sidebar';
import { Topbar } from '../components/navigation/Topbar';

const getPageTitle = (pathname) => {
  if (pathname === '/dashboard') return 'Operations Dashboard';
  if (pathname === '/incidents') return 'Incident Management';
  if (pathname === '/incidents/new') return 'Report New Incident';
  if (pathname.endsWith('/edit')) return 'Edit Incident';
  if (pathname.startsWith('/incidents/')) return 'Incident Details';
  if (pathname === '/admin/users') return 'User & Role Management';
  if (pathname === '/profile') return 'User Profile';
  return 'CloudOps';
};

export const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title={getPageTitle(pathname)} onOpenMenu={() => setSidebarOpen(true)} />

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
