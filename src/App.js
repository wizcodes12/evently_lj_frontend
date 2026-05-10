import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Landing from './components/Landing';
import About from './components/About';
import Help from './components/Help';
import AuthPage from './components/AuthPage';
import AdminLogin from './components/AdminLogin';
import PasswordReset from './components/PasswordReset';
import Toast from './components/Toast';

// Dashboard Components
import AdminDashboard from './components/AdminDashboard';
import StudentDashboard from './components/StudentDashboard';
import OrganizerDashboard from './components/OrganizerDashboard';

// Event Components
import CreateEventForm from './components/CreateEventForm';
import EventListing from './components/EventListing';
import EventDetails from './components/EventDetails';
import QRScannerCamera from './components/QRScanner';
import ConfirmationPage from './components/ConfirmationPage';

// New Components
import MyPicks from './components/Mypicks';
import Wishlist from './components/Wishlist';
import MyTickets from './components/Mytickets';

import Settings from './components/Settings';
import EventlyAI from './components/EventlyAI';
import AIAgent from './components/AIAgent';

import ProtectedRoute from './components/ProtectedRoute';

/* ---------- Root Redirect ---------- */
function RootRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  if (user) {
    switch (user.role) {
      case 'admin':
        return <Navigate to="/admin" replace />;
      case 'organizer':
        return <Navigate to="/organizer-dashboard" replace />;
      case 'student':
        return <Navigate to="/student-dashboard/browse" replace />;
      default:
        return <Landing />;
    }
  }

  return <Landing />;
}

/* ---------- Auth Route ---------- */
function AuthRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  if (user) {
    switch (user.role) {
      case 'admin':
        return <Navigate to="/admin" replace />;
      case 'organizer':
        return <Navigate to="/organizer-dashboard" replace />;
      case 'student':
        return <Navigate to="/student-dashboard/browse" replace />;
      default:
        return <Navigate to="/" replace />;
    }
  }

  return children;
}

/* ---------- App ---------- */
function App() {
  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col">
      <Navbar />

      <main className="flex-1">
        <Routes>
          {/* Public */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="/about" element={<About />} />
          <Route path="/help" element={<Help />} />
          <Route path="/events" element={<EventListing />} />
          <Route path="/event/:id" element={<EventDetails />} />

          {/* Auth */}
          <Route
            path="/auth"
            element={
              <AuthRoute>
                <AuthPage />
              </AuthRoute>
            }
          />
          <Route
            path="/admin-login"
            element={
              <AuthRoute>
                <AdminLogin />
              </AuthRoute>
            }
          />
          <Route
            path="/reset-password"
            element={
              <AuthRoute>
                <PasswordReset />
              </AuthRoute>
            }
          />

          {/* AI Agent Route */}
          <Route
            path="/ai-agent"
            element={
              <ProtectedRoute allowedRoles={['student', 'organizer']}>
                <AIAgent />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Organizer Routes */}
          <Route
            path="/organizer-dashboard"
            element={
              <ProtectedRoute allowedRoles={['organizer']}>
                <OrganizerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organizer-dashboard/create"
            element={
              <ProtectedRoute allowedRoles={['organizer']}>
                <CreateEventForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organizer-dashboard/events"
            element={
              <ProtectedRoute allowedRoles={['organizer']}>
                <OrganizerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organizer-dashboard/scan-tickets"
            element={
              <ProtectedRoute allowedRoles={['organizer', 'admin']}>
                <QRScannerCamera />
              </ProtectedRoute>
            }
          />

          {/* Student Routes */}
          <Route
            path="/student-dashboard/browse"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <EventListing />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student-dashboard"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student-dashboard/my-picks"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <MyPicks />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student-dashboard/wishlist"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Wishlist />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student-dashboard/my-tickets"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <MyTickets />
              </ProtectedRoute>
            }
          />
          <Route
            path="/confirmation"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <ConfirmationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Settings />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
      <Toast />
      <EventlyAI />
    </div>
  );
}

export default App;