import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './components/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';

// Pages
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import CreateTest from './pages/CreateTest';
import StudentDashboard from './pages/StudentDashboard';
import AttemptTest from './pages/AttemptTest';
import TestResult from './pages/TestResult';

const ProtectedRoute = ({ children, allowedRole }: { children: React.ReactNode, allowedRole?: 'admin' | 'student' }) => {
  const { user, profile, loading } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  if (allowedRole && profile?.role !== allowedRole) {
    return <Navigate to={profile?.role === 'admin' ? '/admin' : '/student'} />;
  }

  return <>{children}</>;
};

const AppRoutes = () => {
  const { user, profile, loading } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={profile?.role === 'admin' ? '/admin' : '/student'} /> : <Login />} />
      
      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute allowedRole="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/create-test" element={<ProtectedRoute allowedRole="admin"><CreateTest /></ProtectedRoute>} />
      <Route path="/admin/edit-test/:testId" element={<ProtectedRoute allowedRole="admin"><CreateTest /></ProtectedRoute>} />
      
      {/* Student Routes */}
      <Route path="/student" element={<ProtectedRoute allowedRole="student"><StudentDashboard /></ProtectedRoute>} />
      
      {/* Shared Routes */}
      <Route path="/attempt/:testId" element={<ProtectedRoute><AttemptTest /></ProtectedRoute>} />
      <Route path="/result/:attemptId" element={<ProtectedRoute><TestResult /></ProtectedRoute>} />
      
      {/* Default Route */}
      <Route path="/" element={<Navigate to="/login" />} />
    </Routes>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <AppRoutes />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}
