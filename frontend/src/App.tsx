import { lazy, Suspense, useSyncExternalStore } from "react";
import { useCompare } from "./hooks/useCompare";
import { useMascotEnabled } from "./mascot/preference";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useI18n } from "./i18n/I18nContext";
import { I18nProvider } from "./i18n/I18nProvider";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Home } from "./pages/Home";
import PostSomaAnalytics from "./components/PostSomaAnalytics";
const SkillDetailPage = lazy(() => import("./pages/SkillDetailPage").then(module => ({ default: module.SkillDetailPage })));
const ComparePage = lazy(() => import("./pages/ComparePage").then(module => ({ default: module.ComparePage })));
import { CompareBar } from "./components/CompareBar";
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout").then(module => ({default:module.AdminLayout})));
const CategoryPage = lazy(() => import("./pages/CategoryPage").then(module => ({ default: module.CategoryPage })));
const AboutPage = lazy(() => import("./pages/AboutPage").then(module => ({ default: module.AboutPage })));

const SkillMascot = lazy(() => import("./mascot/Mascot"));
const desktop = window.matchMedia("(min-width: 768px)");
function subscribeDesktop(listener: () => void) {
  desktop.addEventListener("change", listener);
  return () => desktop.removeEventListener("change", listener);
}

function SkillMascotMount() {
  const { pathname } = useLocation();
  const { items } = useCompare();
  const enabled = useMascotEnabled();
  const isDesktop = useSyncExternalStore(subscribeDesktop, () => desktop.matches, () => false);
  if (!enabled || !isDesktop || pathname.startsWith("/admin") || items.length > 0) return null;
  return <Suspense fallback={null}><SkillMascot /></Suspense>;
}

function RouteLoading() {
  const { t } = useI18n();
  return (
    <div role="status" aria-label={t("detail.loading")} className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-[var(--ps-neon-cyan)] border-t-transparent animate-spin" />
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ThemeProvider>
          <I18nProvider>
            <BrowserRouter>
              <PostSomaAnalytics />
              <Suspense fallback={<RouteLoading />} >
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/skill/:id" element={<SkillDetailPage />} />
                <Route path="/skill/:owner/:repo" element={<SkillDetailPage />} />
                <Route path="/category/:slug" element={<CategoryPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/admin/*" element={<AdminLayout />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              </Suspense>
              <CompareBar />
              <SkillMascotMount />
            </BrowserRouter>
          </I18nProvider>
        </ThemeProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
