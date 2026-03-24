import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import AdminLayout from './components/admin/AdminLayout';
import MobileLayout from './components/mobile/MobileLayout';
import LoginPage from './pages/admin/LoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import CategoriesPage from './pages/admin/CategoriesPage';
import ChannelsPage from './pages/admin/ChannelsPage';
import HomePage from './pages/mobile/HomePage';
import MobileCategoriesPage from './pages/mobile/CategoriesPage';
import FavoritesPage from './pages/mobile/FavoritesPage';
import SearchPage from './pages/mobile/SearchPage';
import PlayerPage from './pages/mobile/PlayerPage';
import SplashScreen from './components/common/SplashScreen';

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <AdminLayout>{children}</AdminLayout>;
}

const PageWrapper = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    className="h-full"
  >
    {children}
  </motion.div>
);

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const location = useLocation();

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/admin/login" element={<LoginPage />} />
        <Route
          path="/admin/dashboard"
          element={
            <AdminRoute>
              <DashboardPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/categories"
          element={
            <AdminRoute>
              <CategoriesPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/channels"
          element={
            <AdminRoute>
              <ChannelsPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/*"
          element={<Navigate to="/admin/dashboard" replace />}
        />

        <Route
          path="/player/:id"
          element={
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-screen bg-black"
            >
              <PlayerPage />
            </motion.div>
          }
        />

        <Route
          path="/"
          element={
            <MobileLayout>
              <PageWrapper>
                <HomePage />
              </PageWrapper>
            </MobileLayout>
          }
        />
        <Route
          path="/categories"
          element={
            <MobileLayout>
              <PageWrapper>
                <MobileCategoriesPage />
              </PageWrapper>
            </MobileLayout>
          }
        />
        <Route
          path="/favorites"
          element={
            <MobileLayout>
              <PageWrapper>
                <FavoritesPage />
              </PageWrapper>
            </MobileLayout>
          }
        />
        <Route
          path="/search"
          element={
            <MobileLayout>
              <PageWrapper>
                <SearchPage />
              </PageWrapper>
            </MobileLayout>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default App;
