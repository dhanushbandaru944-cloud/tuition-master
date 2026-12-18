import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, X, XCircle } from 'lucide-react';
import { api, getToken, setToken } from './lib/api';
import Layout from './components/Layout';
import SaaSBackdrop from './components/SaaSBackdrop';
import SmoothScrollProvider, { useSmoothScroll } from './components/SmoothScrollProvider';
import CommandPalette from './components/CommandPalette';
import StudentFormModal from './components/StudentFormModal';
import RecordPaymentModal from './components/RecordPaymentModal';
import ReceiptModal from './components/ReceiptModal';
import LoginPage from './pages/LoginPage';
import KineticWord from './components/KineticWord';
import DashboardPage from './pages/DashboardPage';
import StudentsBatchesPage from './pages/StudentsBatchesPage';
import AttendancePage from './pages/AttendancePage';
import FeesPage from './pages/FeesPage';
import TestsPage from './pages/TestsPage';
import NoticesPage from './pages/NoticesPage';

function AppShell() {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('tm_apple_theme') === 'dark';
  });

  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(() => Boolean(getToken()));
  const [activeTab, setActiveTab] = useState('dashboard');
  const [navContext, setNavContext] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [toast, setToast] = useState(null);

  const [commandOpen, setCommandOpen] = useState(false);
  const [quickBatches, setQuickBatches] = useState([]);
  const [quickStudents, setQuickStudents] = useState([]);
  const [quickAddStudentOpen, setQuickAddStudentOpen] = useState(false);
  const [quickPayOpen, setQuickPayOpen] = useState(false);
  const [quickReceiptData, setQuickReceiptData] = useState(null);

  const { scrollToTop } = useSmoothScroll();

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('theme-dark');
      localStorage.setItem('tm_apple_theme', 'dark');
    } else {
      root.classList.remove('theme-dark');
      localStorage.setItem('tm_apple_theme', 'light');
    }
  }, [darkMode]);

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

  useEffect(() => {
    if (!user) return undefined;
    const handleShortcut = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [user]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3200 ? null : prev));
    }, 3400);
  }, []);

  const handleNavigate = useCallback(
    (tab, context = null) => {
      setNavContext(context);
      setActiveTab(tab);
      scrollToTop();
    },
    [scrollToTop]
  );

  const openQuickAddStudent = useCallback(async () => {
    try {
      const res = await api.get('/batches');
      setQuickBatches(res.batches || []);
      setQuickAddStudentOpen(true);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [showToast]);

  const openQuickRecordPayment = useCallback(async () => {
    try {
      const res = await api.get('/students?status=active');
      setQuickStudents(res.students || []);
      setQuickPayOpen(true);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [showToast]);

  const handleQuickAction = useCallback(
    (actionId) => {
      if (actionId === 'add-student') {
        openQuickAddStudent();
      } else if (actionId === 'record-payment') {
        openQuickRecordPayment();
      } else if (actionId === 'scroll-top') {
        scrollToTop();
      }
    },
    [openQuickAddStudent, openQuickRecordPayment, scrollToTop]
  );

  const handleLogout = () => {
    setToken('');
    setUser(null);
    setCommandOpen(false);
    setActiveTab('dashboard');
  };

  if (authChecking) {
    return (
      <div className="saas-canvas flex min-h-screen items-center justify-center text-[var(--tm-text)]">
        <div className="text-center">
          <p className="font-display text-3xl font-semibold tracking-tight">
            <KineticWord words={['Preparing', 'Syncing', 'Opening']} intervalMs={950} />
          </p>
          <p className="mt-1.5 text-xs text-[var(--tm-faint)]">TuitionMaster Register</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <SaaSBackdrop />
        <LoginPage
          onLoginSuccess={(loggedInUser) => setUser(loggedInUser)}
          darkMode={darkMode}
          onToggleTheme={() => setDarkMode((m) => !m)}
        />
      </>
    );
  }

  return (
    <>
      <SaaSBackdrop />
      <Layout
        activeTab={activeTab}
        onSelectTab={(tab) => handleNavigate(tab, null)}
        user={user}
        onLogout={handleLogout}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((m) => !m)}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onQuickAddStudent={openQuickAddStudent}
      >
        {activeTab === 'dashboard' && (
          <DashboardPage
            key={`dashboard-${refreshTick}`}
            user={user}
            onNavigate={handleNavigate}
            showToast={showToast}
          />
        )}
        {activeTab === 'students' && (
          <StudentsBatchesPage
            key={`students-${refreshTick}`}
            navContext={navContext}
            showToast={showToast}
          />
        )}
        {activeTab === 'attendance' && (
          <AttendancePage
            key={`attendance-${refreshTick}`}
            navContext={navContext}
            showToast={showToast}
          />
        )}
        {activeTab === 'fees' && (
          <FeesPage key={`fees-${refreshTick}`} showToast={showToast} />
        )}
        {activeTab === 'tests' && (
          <TestsPage key={`tests-${refreshTick}`} showToast={showToast} />
        )}
        {activeTab === 'notices' && (
          <NoticesPage key={`notices-${refreshTick}`} showToast={showToast} />
        )}
      </Layout>

      <CommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={handleNavigate}
        onQuickAction={handleQuickAction}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((m) => !m)}
      />

      <StudentFormModal
        isOpen={quickAddStudentOpen}
        onClose={() => setQuickAddStudentOpen(false)}
        batches={quickBatches}
        onSaved={() => {
          showToast('Student added to workspace!');
          setRefreshTick((t) => t + 1);
        }}
      />

      <RecordPaymentModal
        isOpen={quickPayOpen}
        onClose={() => setQuickPayOpen(false)}
        students={quickStudents}
        onRecorded={async (payment) => {
          showToast(`Payment recorded (${payment.receipt_number})!`);
          setRefreshTick((t) => t + 1);
          try {
            const res = await api.get(`/fees/payments/${payment.id}/receipt`);
            setQuickReceiptData(res.receipt);
          } catch {
            // Receipt remains accessible from the Fees ledger
          }
        }}
      />

      <ReceiptModal receipt={quickReceiptData} onClose={() => setQuickReceiptData(null)} />

      {toast && (
        <div
          key={toast.id}
          role="status"
          className="no-print saas-card fixed bottom-24 right-4 z-50 w-max max-w-[calc(100vw-2rem)] overflow-hidden text-sm font-medium text-[var(--tm-text)] lg:bottom-6"
        >
          <div className="flex items-center gap-2.5 px-4 py-3">
            {toast.type === 'error' ? (
              <XCircle className="h-4.5 w-4.5 shrink-0 text-[var(--tm-danger)]" />
            ) : (
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[var(--tm-success)]" />
            )}
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-1 rounded p-1 text-[var(--tm-muted)] transition hover:text-[var(--tm-text)]"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div
            className={`toast-progress h-[2px] w-full ${
              toast.type === 'error' ? 'bg-[var(--tm-danger)]' : 'bg-[var(--tm-success)]'
            }`}
          />
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <SmoothScrollProvider>
      <AppShell />
    </SmoothScrollProvider>
  );
}
