import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { Toaster as Sonner } from 'sonner';

// Layout
import AppLayout from '@/components/layout/AppLayout';

// Pages
import Dashboard from '@/pages/Dashboard';
import Resources from '@/pages/Resources';
import Videos from '@/pages/Videos';
import Training from '@/pages/Training';
import Tools from '@/pages/Tools';
import Announcements from '@/pages/Announcements';

// Admin
import AdminLayout from '@/pages/admin/AdminLayout';
import AdminModules from '@/pages/admin/AdminModules';
import AdminResources from '@/pages/admin/AdminResources';
import AdminTraining from '@/pages/admin/AdminTraining';
import AdminAnnouncements from '@/pages/admin/AdminAnnouncements';
import AdminTools from '@/pages/admin/AdminTools';
import AdminVideos from '@/pages/admin/AdminVideos';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <h1 className="text-2xl font-bold text-primary">UpConta</h1>
          <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/videos" element={<Videos />} />
        <Route path="/training" element={<Training />} />
        <Route path="/tools" element={<Tools />} />
        <Route path="/announcements" element={<Announcements />} />

        {/* Admin routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminModules />} />
          <Route path="resources" element={<AdminResources />} />
          <Route path="training" element={<AdminTraining />} />
          <Route path="announcements" element={<AdminAnnouncements />} />
          <Route path="tools" element={<AdminTools />} />
          <Route path="videos" element={<AdminVideos />} />
        </Route>
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
        <Sonner richColors position="top-right" />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;