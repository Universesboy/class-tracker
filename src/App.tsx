import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/common/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import AddStudent from './pages/AddStudent';
import EditStudent from './pages/EditStudent';
import Attendance from './pages/Attendance';
import RecordPurchase from './pages/RecordPurchase';
import StudentAttendanceHistory from './pages/StudentAttendanceHistory';
import NotFound from './pages/NotFound';
import StudentWaiting from './pages/StudentWaiting';
import { UserRole } from './types';

// Protected route wrapper
const ProtectedRoute = ({ 
  children, 
  requiredRole 
}: { 
  children: React.ReactNode; 
  requiredRole?: UserRole;
}) => {
  const { currentUser, userRole } = useAuth();
  
  if (!currentUser) {
    return <Navigate to="/login" />;
  }
  
  // Every data page reads coach-only collections (see firebase.rules), so
  // a non-coach account gets an explanation instead of empty, failing pages.
  if (userRole !== UserRole.Admin) {
    return <StudentWaiting />;
  }

  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to="/" />;
  }
  
  return <Layout>{children}</Layout>;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected routes */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/students" 
            element={
              <ProtectedRoute>
                <Students />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/students/add" 
            element={
              <ProtectedRoute requiredRole={UserRole.Admin}>
                <AddStudent />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/students/:id" 
            element={
              <ProtectedRoute>
                <EditStudent />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/students/:id/attendance" 
            element={
              <ProtectedRoute>
                <StudentAttendanceHistory />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/attendance" 
            element={
              <ProtectedRoute>
                <Attendance />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/record-purchase" 
            element={
              <ProtectedRoute requiredRole={UserRole.Admin}>
                <RecordPurchase />
              </ProtectedRoute>
            } 
          />
          
          {/* Fallback route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
