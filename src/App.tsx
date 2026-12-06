import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { Loader2, RefreshCw } from 'lucide-react';
import { MobileBottomNav } from './components/MobileBottomNav';
import { getHomePathForRole, ProtectedRoute } from './components/ProtectedRoute';
import { RoleShell } from './components/RoleShell';
import type { FarmerTab } from './components/TopBar';
import {
  INACTIVITY_TIMEOUT_MS,
  logoutFirebase,
  resolveSessionFromUser,
} from './lib/auth';
import { encryptQrPayload } from './lib/crypto';
import { auth } from './lib/firebase';
import {
  clearFarmerScanHistoryInFirestore,
  createProductWithPacketsInFirestore,
  loadFarmerWorkspace,
  loadGovernmentWorkspace,
  loadManufacturerWorkspace,
  loadPacketSecretsForBatch,
  recordScanInFirestore,
  submitFakeReportInFirestore,
  toggleBatchRecallInFirestore,
  updateFarmerPreferencesInFirestore,
  updateReportCaseInFirestore,
  updateSellerStatusInFirestore,
  verifyAndRedeemScratchCodeInFirestore,
  verifyOuterQrInFirestore,
} from './lib/firestoreDb';
import { TRANSLATIONS } from './lib/i18n';
import { AdminDashboardPage, type AdminTab } from './pages/AdminDashboardPage';
import { DiseaseLibraryPage } from './pages/DiseaseLibraryPage';
import { FarmerVerifyPage } from './pages/FarmerVerifyPage';
import { LoginLandingPage } from './pages/LoginLandingPage';
import { FarmerLogin } from './pages/login/FarmerLogin';
import { GovernmentLogin } from './pages/login/GovernmentLogin';
import { ManufacturerLogin } from './pages/login/ManufacturerLogin';
import { SellerPortalPage } from './pages/SellerPortalPage';
import { SmartAdvicePage } from './pages/SmartAdvicePage';
import type {
  AuthRole,
  AuthSession,
  FakeReport,
  FarmerPreferences,
  InspectionStage,
  Language,
  Packet,
  Product,
  ScanHistoryItem,
  Seller,
  SellerStatus,
} from './types';

function normalizePath(rawPath: string): string {
  const clean = rawPath.split('?')[0].replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

function getSavedLanguage(): Language {
  try {
    const saved = window.localStorage.getItem('agrisecure_lang');
    if (saved === 'en' || saved === 'hi' || saved === 'mr') return saved;
  } catch {
    // Ignore storage read failure
  }
  return 'en';
}

export default function App() {
  const [language, setLanguage] = useState<Language>(getSavedLanguage);
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [accessDeniedNotice, setAccessDeniedNotice] = useState<string | null>(null);
  const [landingNotice, setLandingNotice] = useState<string | null>(null);

  // Live Firestore workspace state
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [activeSeller, setActiveSeller] = useState<Seller | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [packets, setPackets] = useState<Packet[]>([]);
  const [packetSecrets, setPacketSecrets] = useState<Record<string, string>>({});
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);
  const [fakeReports, setFakeReports] = useState<FakeReport[]>([]);
  const [fakeDetectionsCount, setFakeDetectionsCount] = useState(0);
  const [farmerPrefs, setFarmerPrefs] = useState<FarmerPreferences>({
    soil: 'Black',
    season: 'Kharif',
  });

  const [pendingQrPayload, setPendingQrPayload] = useState<string | null>(null);
  const [highlightedDiseaseId, setHighlightedDiseaseId] = useState<string | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  const t = TRANSLATIONS[language];

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
    try {
      window.localStorage.setItem('agrisecure_lang', nextLang);
    } catch {
      // Ignore storage write failure
    }
  };

  const resetWorkspaceState = useCallback(() => {
    setSellers([]);
    setActiveSeller(null);
    setProducts([]);
    setPackets([]);
    setPacketSecrets({});
    setScanHistory([]);
    setFakeReports([]);
    setFakeDetectionsCount(0);
    setPendingQrPayload(null);
    setHighlightedDiseaseId(null);
    setWorkspaceError(null);
  }, []);

  const navigate = useCallback((path: string, replace = false) => {
    const normalized = normalizePath(path);
    if (normalizePath(window.location.pathname) !== normalized) {
      if (replace) {
        window.history.replaceState(null, '', normalized);
      } else {
        window.history.pushState(null, '', normalized);
      }
    }
    setCurrentPath(normalized);
  }, []);

  // Listen to Firebase Auth state across reloads and devices
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        setSession(null);
        resetWorkspaceState();
        setAuthReady(true);
        return;
      }

      void resolveSessionFromUser(firebaseUser)
        .then((resolved) => {
          setSession(resolved);
          if (resolved?.farmerPrefs) {
            setFarmerPrefs(resolved.farmerPrefs);
          }
          if (!resolved) {
            resetWorkspaceState();
          }
        })
        .catch((err) => {
          setWorkspaceError(err instanceof Error ? err.message : 'Unable to restore session.');
        })
        .finally(() => {
          setAuthReady(true);
        });
    });

    return () => unsubscribe();
  }, [resetWorkspaceState]);

  const loadWorkspaceForSession = useCallback(async (activeSession: AuthSession) => {
    setWorkspaceLoading(true);
    setWorkspaceError(null);
    try {
      if (activeSession.role === 'farmer') {
        const data = await loadFarmerWorkspace(activeSession.userId);
        setProducts(data.products);
        setScanHistory(data.scanHistory);
        if (activeSession.farmerPrefs) {
          setFarmerPrefs(activeSession.farmerPrefs);
        }
      } else if (activeSession.role === 'manufacturer' && activeSession.sellerId) {
        const data = await loadManufacturerWorkspace(activeSession.userId, activeSession.sellerId);
        setActiveSeller(data.seller);
        setProducts(data.products);
        setPackets(data.packets);
        setFakeReports(data.fakeReports);
      } else if (activeSession.role === 'government') {
        const data = await loadGovernmentWorkspace();
        setSellers(data.sellers);
        setProducts(data.products);
        setPackets(data.packets);
        setFakeReports(data.fakeReports);
        setFakeDetectionsCount(data.fakeDetectionsCount);
      }
    } catch (err) {
      setWorkspaceError(err instanceof Error ? err.message : 'Unable to load workspace data.');
    } finally {
      setWorkspaceLoading(false);
    }
  }, []);

  // Load Firestore data whenever a session activates
  useEffect(() => {
    if (!session) return;
    void loadWorkspaceForSession(session);
  }, [session?.userId, session?.role, session?.sellerId, loadWorkspaceForSession]);

  // Sync browser Back/Forward with ProtectedRoute & auth state
  useEffect(() => {
    const handlePopState = () => {
      const nextPath = normalizePath(window.location.pathname);
      if (
        !session &&
        (nextPath.startsWith('/farmer') ||
          nextPath.startsWith('/manufacturer') ||
          nextPath.startsWith('/government'))
      ) {
        window.history.replaceState(null, '', '/');
        setCurrentPath('/');
        return;
      }
      setCurrentPath(nextPath);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [session]);

  // Redirect already-logged-in user away from `/` or `/login/*` to their own dashboard
  useEffect(() => {
    if (!session) return;
    if (currentPath === '/' || currentPath.startsWith('/login')) {
      navigate(getHomePathForRole(session.role), true);
    }
  }, [session, currentPath, navigate]);

  // Auto-logout after 30 minutes of inactivity
  useEffect(() => {
    if (!session) return;

    lastActivityRef.current = Date.now();
    const activityEvents = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    const handleActivity = () => {
      lastActivityRef.current = Date.now();
    };

    for (const ev of activityEvents) {
      window.addEventListener(ev, handleActivity, { passive: true });
    }

    const interval = setInterval(() => {
      if (Date.now() - lastActivityRef.current > INACTIVITY_TIMEOUT_MS) {
        void logoutFirebase().finally(() => {
          setSession(null);
          resetWorkspaceState();
          setLandingNotice(t.sessionExpiredMsg);
          window.history.replaceState(null, '', '/');
          setCurrentPath('/');
        });
      }
    }, 15000);

    return () => {
      for (const ev of activityEvents) {
        window.removeEventListener(ev, handleActivity);
      }
      clearInterval(interval);
    };
  }, [session, resetWorkspaceState, t.sessionExpiredMsg]);

  const handleLoginSuccess = (newSession: AuthSession) => {
    setSession(newSession);
    if (newSession.farmerPrefs) {
      setFarmerPrefs(newSession.farmerPrefs);
    }
    setAccessDeniedNotice(null);
    setLandingNotice(null);
    navigate(getHomePathForRole(newSession.role), true);
  };

  const handleLogout = () => {
    void logoutFirebase().finally(() => {
      setSession(null);
      resetWorkspaceState();
      setAccessDeniedNotice(null);
      window.history.replaceState(null, '', '/');
      setCurrentPath('/');
    });
  };

  const handleProtectedRedirect = useCallback(
    (targetPath: string, deniedMessage?: string) => {
      if (deniedMessage) {
        setAccessDeniedNotice(deniedMessage);
      }
      navigate(targetPath, true);
    },
    [navigate]
  );

  // ---------- FIRESTORE MUTATION HANDLERS ----------

  const handleUpdateSellerStatus = async (sellerId: string, status: SellerStatus) => {
    await updateSellerStatusInFirestore(sellerId, status);
    setSellers((prev) => prev.map((s) => (s.id === sellerId ? { ...s, status } : s)));
  };

  const handleAddProductWithPackets = async (
    productData: Omit<Product, 'id' | 'createdAt' | 'ownerUid'>,
    quantity: number
  ): Promise<Product> => {
    if (!session) {
      throw new Error('Not signed in.');
    }
    const { product, packets: createdPackets } = await createProductWithPacketsInFirestore(
      session.userId,
      productData,
      quantity
    );

    const newSecrets: Record<string, string> = {};
    for (const pkt of createdPackets) {
      if (pkt.scratchCode) {
        newSecrets[pkt.id] = pkt.scratchCode;
      }
    }

    setPacketSecrets((prev) => ({ ...prev, ...newSecrets }));
    setProducts((prev) => [product, ...prev]);
    setPackets((prev) => [...createdPackets, ...prev]);
    return product;
  };

  const handleLoadBatchSecrets = useCallback(
    async (packetIds: string[]) => {
      const missing = packetIds.filter((id) => !packetSecrets[id]);
      if (missing.length === 0) return;
      const loaded = await loadPacketSecretsForBatch(missing);
      setPacketSecrets((prev) => ({ ...prev, ...loaded }));
    },
    [packetSecrets]
  );

  const handleVerifyOuterQr = useCallback(
    async (productId: string, batchNumber: string) => {
      return await verifyOuterQrInFirestore(productId, batchNumber);
    },
    []
  );

  const handleVerifyScratchCode = useCallback(
    async (productId: string, rawCode: string) => {
      if (!session) {
        throw new Error('Sign in required to verify packets.');
      }
      return await verifyAndRedeemScratchCodeInFirestore(productId, rawCode, session.userId);
    },
    [session]
  );

  const handleRecordScan = async (
    item: Omit<ScanHistoryItem, 'id' | 'userId' | 'scannedAt'>,
    isFakeDetection: boolean
  ) => {
    if (!session) return;
    const saved = await recordScanInFirestore(session.userId, item, isFakeDetection);
    setScanHistory((prev) => [saved, ...prev]);
  };

  const handleSubmitFakeReport = async (
    report: Omit<FakeReport, 'id' | 'reporterUid' | 'reportedAt'>
  ) => {
    if (!session) return;
    const created = await submitFakeReportInFirestore(session.userId, report);
    setFakeReports((prev) => [created, ...prev]);
  };

  const handleUpdateReportCase = async (
    reportId: string,
    updates: { caseStatus?: InspectionStage; inspectorNote?: string; sampleId?: string }
  ) => {
    await updateReportCaseInFirestore(reportId, updates);
    setFakeReports((prev) =>
      prev.map((rep) => (rep.id === reportId ? { ...rep, ...updates } : rep))
    );
  };

  const handleToggleBatchRecall = async (
    productId: string,
    recalled: boolean,
    by: 'manufacturer' | 'government',
    reason?: string
  ) => {
    await toggleBatchRecallInFirestore(productId, recalled, by, reason);
    const nowIso = new Date().toISOString();
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              isRecalled: recalled,
              recallReason: recalled ? reason : undefined,
              recalledBy: recalled ? by : undefined,
              recalledAt: recalled ? nowIso : undefined,
            }
          : p
      )
    );
  };

  const handleUpdateFarmerPrefs = (nextPrefs: FarmerPreferences) => {
    setFarmerPrefs(nextPrefs);
    if (session) {
      void updateFarmerPreferencesInFirestore(session.userId, nextPrefs);
    }
  };

  const handleClearHistory = async () => {
    const ids = scanHistory.map((item) => item.id);
    await clearFarmerScanHistoryInFirestore(ids);
    setScanHistory([]);
  };

  const handleTestProductInVerify = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    const qrPayload = encryptQrPayload({
      productId: prod.id,
      batchNumber: prod.batchNumber,
    });
    navigate('/farmer/verify');
    setPendingQrPayload(qrPayload);
  };

  const handleOpenDisease = (diseaseId: string) => {
    setHighlightedDiseaseId(diseaseId);
    navigate('/farmer/diseases');
  };

  const handleNavigateLogin = (role: AuthRole) => {
    setLandingNotice(null);
    navigate(`/login/${role}`);
  };

  // ---------- AUTH BOOTSTRAP LOADING ----------
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#1B6E3B] mx-auto" aria-hidden="true" />
          <p className="text-sm font-semibold text-[#394A3D]">Connecting to Agri Secure...</p>
        </div>
      </div>
    );
  }

  // ---------- UNAUTHENTICATED ROUTES ----------
  if (!session) {
    if (currentPath === '/login/farmer') {
      return (
        <FarmerLogin
          language={language}
          onLanguageChange={handleLanguageChange}
          onSuccess={handleLoginSuccess}
          onBack={() => navigate('/')}
          t={t}
        />
      );
    }

    if (currentPath === '/login/manufacturer') {
      return (
        <ManufacturerLogin
          language={language}
          onLanguageChange={handleLanguageChange}
          onSuccess={handleLoginSuccess}
          onBack={() => navigate('/')}
          t={t}
        />
      );
    }

    if (currentPath === '/login/government') {
      return (
        <GovernmentLogin
          language={language}
          onLanguageChange={handleLanguageChange}
          onSuccess={handleLoginSuccess}
          onBack={() => navigate('/')}
          t={t}
        />
      );
    }

    if (currentPath !== '/') {
      return (
        <ProtectedRoute
          session={null}
          allowedRole="farmer"
          onRedirect={handleProtectedRedirect}
          accessDeniedText={t.accessDeniedMsg}
        >
          <div />
        </ProtectedRoute>
      );
    }

    return (
      <LoginLandingPage
        language={language}
        onLanguageChange={handleLanguageChange}
        onNavigateLogin={handleNavigateLogin}
        noticeMessage={landingNotice}
        onDismissNotice={() => setLandingNotice(null)}
        t={t}
      />
    );
  }

  const renderWorkspaceGate = (content: React.ReactNode) => {
    if (workspaceLoading) {
      return (
        <div className="py-16 text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#1B6E3B] mx-auto" aria-hidden="true" />
          <p className="text-sm font-semibold text-[#4B5B4E]">Loading live registry...</p>
        </div>
      );
    }

    if (workspaceError) {
      return (
        <div className="bg-white rounded-2xl border border-[#FECDCA] p-8 text-center space-y-4 max-w-lg mx-auto mt-8">
          <p className="text-sm font-semibold text-[#912018]">{workspaceError}</p>
          <button
            type="button"
            onClick={() => void loadWorkspaceForSession(session)}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#1B6E3B] text-white text-xs font-semibold"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Retry
          </button>
        </div>
      );
    }

    return content;
  };

  // ---------- PROTECTED FARMER PORTAL (/farmer/*) ----------
  if (currentPath.startsWith('/farmer')) {
    const farmerTab: FarmerTab =
      currentPath === '/farmer/advice'
        ? 'advice'
        : currentPath === '/farmer/diseases'
          ? 'diseases'
          : currentPath === '/farmer/history'
            ? 'history'
            : 'verify';

    const setFarmerRoute = (tab: FarmerTab) => {
      navigate(`/farmer/${tab}`);
    };

    return (
      <ProtectedRoute
        session={session}
        allowedRole="farmer"
        onRedirect={handleProtectedRedirect}
        accessDeniedText={t.accessDeniedMsg}
      >
        <RoleShell
          session={session}
          currentPath={`/farmer/${farmerTab}`}
          onNavigate={(p) => navigate(p)}
          onLogout={handleLogout}
          language={language}
          onLanguageChange={handleLanguageChange}
          accessDeniedNotice={accessDeniedNotice}
          onDismissAccessDenied={() => setAccessDeniedNotice(null)}
          t={t}
        >
          <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-12">
            {renderWorkspaceGate(
              <>
                {(farmerTab === 'verify' || farmerTab === 'history') && (
                  <FarmerVerifyPage
                    mode={farmerTab}
                    language={language}
                    scanHistory={scanHistory}
                    farmerPrefs={farmerPrefs}
                    pendingQrPayload={pendingQrPayload}
                    onConsumePendingQr={() => setPendingQrPayload(null)}
                    onVerifyOuterQr={handleVerifyOuterQr}
                    onVerifyScratchCode={handleVerifyScratchCode}
                    onRecordScan={handleRecordScan}
                    onSubmitFakeReport={handleSubmitFakeReport}
                    onClearHistory={handleClearHistory}
                    onGoToAdvice={() => setFarmerRoute('advice')}
                    onOpenDisease={handleOpenDisease}
                    t={t}
                  />
                )}

                {farmerTab === 'advice' && (
                  <SmartAdvicePage
                    language={language}
                    farmerPrefs={farmerPrefs}
                    onUpdatePrefs={handleUpdateFarmerPrefs}
                    products={products}
                    onTestLinkedProduct={handleTestProductInVerify}
                    t={t}
                  />
                )}

                {farmerTab === 'diseases' && (
                  <DiseaseLibraryPage
                    language={language}
                    products={products}
                    highlightedDiseaseId={highlightedDiseaseId}
                    onVerifyProduct={handleTestProductInVerify}
                    t={t}
                  />
                )}
              </>
            )}
          </main>

          <MobileBottomNav activeTab={farmerTab} onTabChange={setFarmerRoute} t={t} />
        </RoleShell>
      </ProtectedRoute>
    );
  }

  // ---------- PROTECTED MANUFACTURER PORTAL (/manufacturer/*) ----------
  if (currentPath.startsWith('/manufacturer')) {
    const mfgTab: 'products' | 'reports' | 'analytics' =
      currentPath === '/manufacturer/reports'
        ? 'reports'
        : currentPath === '/manufacturer/analytics'
          ? 'analytics'
          : 'products';

    return (
      <ProtectedRoute
        session={session}
        allowedRole="manufacturer"
        onRedirect={handleProtectedRedirect}
        accessDeniedText={t.accessDeniedMsg}
      >
        <RoleShell
          session={session}
          currentPath={`/manufacturer/${mfgTab}`}
          onNavigate={(p) => navigate(p)}
          onLogout={handleLogout}
          language={language}
          onLanguageChange={handleLanguageChange}
          accessDeniedNotice={accessDeniedNotice}
          onDismissAccessDenied={() => setAccessDeniedNotice(null)}
          t={t}
        >
          <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-12">
            {renderWorkspaceGate(
              <SellerPortalPage
                language={language}
                activeSeller={activeSeller}
                products={products}
                packets={packets}
                packetSecrets={packetSecrets}
                fakeReports={fakeReports}
                onLoadBatchSecrets={handleLoadBatchSecrets}
                onAddProductWithPackets={handleAddProductWithPackets}
                onToggleBatchRecall={(productId, recalled, reason) =>
                  handleToggleBatchRecall(productId, recalled, 'manufacturer', reason)
                }
                activeTab={mfgTab}
                onTabChange={(next) => navigate(`/manufacturer/${next}`)}
                t={t}
              />
            )}
          </main>
        </RoleShell>
      </ProtectedRoute>
    );
  }

  // ---------- PROTECTED GOVERNMENT PORTAL (/government/*) ----------
  if (currentPath.startsWith('/government')) {
    const adminTab: AdminTab =
      currentPath === '/government/pipeline'
        ? 'pipeline'
        : currentPath === '/government/sellers'
          ? 'sellers'
          : currentPath === '/government/products'
            ? 'products'
            : currentPath === '/government/reports'
              ? 'reports'
              : 'overview';

    const routeForAdminTab = (tab: AdminTab): string =>
      tab === 'overview' ? '/government/dashboard' : `/government/${tab}`;

    return (
      <ProtectedRoute
        session={session}
        allowedRole="government"
        onRedirect={handleProtectedRedirect}
        accessDeniedText={t.accessDeniedMsg}
      >
        <RoleShell
          session={session}
          currentPath={routeForAdminTab(adminTab)}
          onNavigate={(p) => navigate(p)}
          onLogout={handleLogout}
          language={language}
          onLanguageChange={handleLanguageChange}
          accessDeniedNotice={accessDeniedNotice}
          onDismissAccessDenied={() => setAccessDeniedNotice(null)}
          t={t}
        >
          <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-12">
            {renderWorkspaceGate(
              <AdminDashboardPage
                sellers={sellers}
                products={products}
                packets={packets}
                fakeReports={fakeReports}
                fakeDetectionsCount={fakeDetectionsCount}
                onUpdateSellerStatus={handleUpdateSellerStatus}
                onUpdateReportCase={handleUpdateReportCase}
                onToggleBatchRecall={(productId, recalled, reason) =>
                  handleToggleBatchRecall(productId, recalled, 'government', reason)
                }
                activeTab={adminTab}
                onTabChange={(next) => navigate(routeForAdminTab(next))}
                t={t}
              />
            )}
          </main>
        </RoleShell>
      </ProtectedRoute>
    );
  }

  // Unknown route while logged in -> redirect cleanly to own role dashboard
  return (
    <ProtectedRoute
      session={session}
      allowedRole={session.role}
      onRedirect={handleProtectedRedirect}
      accessDeniedText={t.accessDeniedMsg}
    >
      <div />
    </ProtectedRoute>
  );
}
