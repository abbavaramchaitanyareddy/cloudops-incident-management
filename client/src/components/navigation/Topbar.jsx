import { useNavigate } from 'react-router-dom';
import { Menu, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { getInitials } from '../../utils/formatters';

export const Topbar = ({ onOpenMenu, title }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quickSearch, setQuickSearch] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const q = quickSearch.trim();
    if (q) {
      navigate(`/incidents?search=${encodeURIComponent(q)}`);
      setQuickSearch('');
    } else {
      navigate('/incidents');
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-base font-bold text-slate-900 sm:text-lg">{title}</h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <form onSubmit={handleSearch} className="relative hidden md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            placeholder="Search incidents..."
            className="w-60 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 transition focus:w-72 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </form>

        <button
          type="button"
          onClick={() => navigate('/incidents/new')}
          className="btn-primary py-2 text-xs sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Incident</span>
          <span className="sm:hidden">New</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="hidden h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-violet-500 text-xs font-bold text-white shadow-sm transition hover:opacity-90 sm:flex"
          title={`Signed in as ${user?.name}`}
          aria-label="Open profile"
        >
          {getInitials(user?.name)}
        </button>
      </div>
    </header>
  );
};
