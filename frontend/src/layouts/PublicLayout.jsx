import { Outlet } from 'react-router-dom';
import { PublicNavbar } from '../components/PublicNavbar.jsx';
import { PublicFooter } from '../components/PublicFooter.jsx';

export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-100">
      <PublicNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
