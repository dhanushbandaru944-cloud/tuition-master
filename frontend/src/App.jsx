import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { api, getToken, setToken } from './lib/api';
import Layout from './components/Layout';
import ChalkCanvas from './components/ChalkCanvas';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import StudentsBatchesPage from './pages/StudentsBatchesPage';
import AttendancePage from './pages/AttendancePage';
import FeesPage from './pages/FeesPage';
import TestsPage from './pages/TestsPage';
import NoticesPage from './pages/NoticesPage';

export default function App() {
  const [eveningSlate, setEveningSlate] = useState(() => {
    return localStorage.getItem('tm_chalkboard_shade') === 'evening';
  });

  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(() => Boolean(getToken()));
  const [activeTab, setActiveTab] = useState('dashboard');
  const [navContext, setNavContext] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    if (eveningSlate) {
      root.classList.add('theme-evening');
      localStorage.setItem('tm_chalkboard_shade', 'evening');
    } else {
      root.classList.remove('theme-evening');
      localStorage.setItem('tm_chalkboard_shade', 'classic');
    }
  }, [eveningSlate]);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setAuthChecking(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => {
        setToken('');
        setUser(null);
      })
      .finally(() => setAuthChecking(false));
  }, []);

  useEffect(() => {
    const handleUnauth = () => {
      setUser(null);
    };
    window.addEventListener('tm:unauthorized', handleUnauth);
    return () => window.removeEventListener('tm:unauthorized', handleUnauth);
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3200 ? null : prev));
    }, 3400);
  }, []);

  const handleNavigate = useCallback((tab, context = null) => {
    setNavContext(context);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLogout = () => {
    setToken('');
    setUser(null);
    setActiveTab('dashboard');
  };

  if (authChecking) {
    return (
      <div className="chalkboard-bg flex min-h-screen items-center justify-center text-[#F4F1E6]">
        <p className="font-chalk text-2xl tracking-wide">Wiping the chalkboard...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <ChalkCanvas />
        <LoginPage
          onLoginSuccess={(loggedInUser) => setUser(loggedInUser)}
          eveningSlate={eveningSlate}
          onToggleShade={() => setEveningSlate((s) => !s)}
        />
      </>
    );
  }

  return (
    <>
      <ChalkCanvas />
      <Layout
        activeTab={activeTab}
        onSelectTab={(tab) => handleNavigate(tab, null)}
        user={user}
        onLogout={handleLogout}
        eveningSlate={eveningSlate}
        onToggleShade={() => setEveningSlate((s) => !s)}
      >
        {activeTab === 'dashboard' && (
          <DashboardPage onNavigate={handleNavigate} showToast={showToast} />
        )}
        {activeTab === 'students' && (
          <StudentsBatchesPage navContext={navContext} showToast={showToast} />
        )}
        {activeTab === 'attendance' && (
          <AttendancePage navContext={navContext} showToast={showToast} />
        )}
        {activeTab === 'fees' && <FeesPage showToast={showToast} />}
        {activeTab === 'tests' && <TestsPage showToast={showToast} />}
        {activeTab === 'notices' && <NoticesPage showToast={showToast} />}
      </Layout>

      {toast && (
        <div className="no-print wood-frame fixed bottom-24 right-4 z-50 flex items-center gap-2.5 rounded-lg px-4 py-3 text-sm font-medium text-[#F4F1E6] lg:bottom-6">
          {toast.type === 'error' ? (
            <XCircle className="h-4.5 w-4.5 shrink-0 text-[#E8985E]" />
          ) : (
            <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#8FD19E]" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </>
  );
}
