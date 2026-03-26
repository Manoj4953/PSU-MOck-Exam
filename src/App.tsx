import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import AdminDashboard from './pages/AdminDashboard';
import StudentDashboard from './pages/StudentDashboard';
import CreateTest from './pages/CreateTest';
import AttemptTest from './pages/AttemptTest';
import TestResult from './pages/TestResult';
import { store } from './store';

export default function App() {
  const [role, setRole] = useState<'admin' | 'student' | null>(store.getRole());

  const handleSetRole = (newRole: 'admin' | 'student' | null) => {
    store.setRole(newRole);
    setRole(newRole);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={!role ? <Landing setRole={handleSetRole} /> : <Navigate to={role === 'admin' ? '/admin' : '/student'} />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={role === 'admin' ? <AdminDashboard setRole={handleSetRole} /> : <Navigate to="/" />} />
        <Route path="/admin/create-test" element={role === 'admin' ? <CreateTest /> : <Navigate to="/" />} />
        <Route path="/admin/edit-test/:testId" element={role === 'admin' ? <CreateTest /> : <Navigate to="/" />} />
        
        {/* Student Routes */}
        <Route path="/student" element={role === 'student' ? <StudentDashboard setRole={handleSetRole} /> : <Navigate to="/" />} />
        
        {/* Shared Routes */}
        <Route path="/attempt/:testId" element={role ? <AttemptTest /> : <Navigate to="/" />} />
        <Route path="/result/:attemptId" element={role ? <TestResult /> : <Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
