import type { ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { useAuth } from './auth/AuthContext';
import { AppLayout } from './components/AppLayout';
import { AlertsPage } from './pages/AlertsPage';
import { AuditPage } from './pages/AuditPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ChangePasswordPage } from './pages/ChangePasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { MfaSetupPage } from './pages/MfaSetupPage';
import { MfaVerifyPage } from './pages/MfaVerifyPage';
import { MovementsPage } from './pages/MovementsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductsPage } from './pages/ProductsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SessionsPage } from './pages/SessionsPage';
import { SettingsPage } from './pages/SettingsPage';
import { UnitsPage } from './pages/UnitsPage';
import { UsersPage } from './pages/UsersPage';

const STAGE_ROUTES = {
  MFA_REQUIRED: '/connexion/mfa',
  PASSWORD_CHANGE_REQUIRED: '/connexion/mot-de-passe',
  MFA_SETUP_REQUIRED: '/connexion/configuration-mfa',
  FULL: '/',
} as const;

function FullScreen({ children }: { children: ReactNode }) {
  return <div className="flex min-h-screen items-center justify-center p-4">{children}</div>;
}

/** Garde : session complète exigée ; sinon redirection vers l'étape attendue. */
function Protected({ children, admin }: { children: ReactNode; admin?: boolean }) {
  const { session, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullScreen>Chargement…</FullScreen>;
  if (!session?.authenticated)
    return <Navigate to="/connexion" replace state={{ from: location.pathname }} />;
  if (session.stage !== 'FULL') return <Navigate to={STAGE_ROUTES[session.stage!]} replace />;
  if (admin && session.user?.role !== 'ADMIN') return <Navigate to="/" replace />;
  return <AppLayout>{children}</AppLayout>;
}

/** Garde des étapes intermédiaires de connexion. */
function StageRoute({
  stage,
  children,
}: {
  stage: keyof typeof STAGE_ROUTES;
  children: ReactNode;
}) {
  const { session, loading } = useAuth();
  if (loading) return <FullScreen>Chargement…</FullScreen>;
  if (!session?.authenticated) return <Navigate to="/connexion" replace />;
  if (session.stage !== stage) return <Navigate to={STAGE_ROUTES[session.stage!]} replace />;
  return <FullScreen>{children}</FullScreen>;
}

export function App() {
  const { session } = useAuth();
  return (
    <Routes>
      <Route
        path="/connexion"
        element={
          session?.authenticated ? (
            <Navigate to={STAGE_ROUTES[session.stage!]} replace />
          ) : (
            <FullScreen>
              <LoginPage />
            </FullScreen>
          )
        }
      />
      <Route
        path="/connexion/mfa"
        element={
          <StageRoute stage="MFA_REQUIRED">
            <MfaVerifyPage />
          </StageRoute>
        }
      />
      <Route
        path="/connexion/mot-de-passe"
        element={
          <StageRoute stage="PASSWORD_CHANGE_REQUIRED">
            <ChangePasswordPage />
          </StageRoute>
        }
      />
      <Route
        path="/connexion/configuration-mfa"
        element={
          <StageRoute stage="MFA_SETUP_REQUIRED">
            <MfaSetupPage mandatory />
          </StageRoute>
        }
      />
      <Route
        path="/"
        element={
          <Protected>
            <DashboardPage />
          </Protected>
        }
      />
      <Route
        path="/produits"
        element={
          <Protected>
            <ProductsPage />
          </Protected>
        }
      />
      <Route
        path="/produits/:id"
        element={
          <Protected>
            <ProductDetailPage />
          </Protected>
        }
      />
      <Route
        path="/mouvements"
        element={
          <Protected>
            <MovementsPage />
          </Protected>
        }
      />
      <Route
        path="/alertes"
        element={
          <Protected>
            <AlertsPage />
          </Protected>
        }
      />
      <Route
        path="/categories"
        element={
          <Protected>
            <CategoriesPage />
          </Protected>
        }
      />
      <Route
        path="/unites"
        element={
          <Protected>
            <UnitsPage />
          </Protected>
        }
      />
      <Route
        path="/profil"
        element={
          <Protected>
            <ProfilePage />
          </Protected>
        }
      />
      <Route
        path="/sessions"
        element={
          <Protected>
            <SessionsPage />
          </Protected>
        }
      />
      <Route
        path="/utilisateurs"
        element={
          <Protected admin>
            <UsersPage />
          </Protected>
        }
      />
      <Route
        path="/parametres"
        element={
          <Protected admin>
            <SettingsPage />
          </Protected>
        }
      />
      <Route
        path="/journal"
        element={
          <Protected admin>
            <AuditPage />
          </Protected>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
