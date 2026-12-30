import { Link } from 'react-router-dom';
import { CloudOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const NotFoundPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-50 to-violet-50 text-brand-600 ring-1 ring-brand-200/60">
        <CloudOff className="h-10 w-10" />
      </div>
      <p className="mt-6 font-mono text-sm font-bold uppercase tracking-widest text-brand-600">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        The resource or route you requested does not exist or may have been moved.
      </p>
      <Link
        to={isAuthenticated ? '/dashboard' : '/login'}
        className="btn-primary mt-7"
      >
        <ArrowLeft className="h-4 w-4" />
        {isAuthenticated ? 'Back to Dashboard' : 'Go to Sign In'}
      </Link>
    </div>
  );
};
