import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import { ConfirmProvider } from './components/ConfirmDialog';

import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import RegisterPatient from './pages/RegisterPatient';
import RegisterDoctor from './pages/RegisterDoctor';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

import Dashboard from './pages/Dashboard';
import DiabetesPrediction from './pages/DiabetesPrediction';
import CancerPrediction from './pages/CancerPrediction';
import BMICalculator from './pages/BMICalculator';
import DietRecommendation from './pages/DietRecommendation';
import WaterTracker from './pages/WaterTracker';
import PredictionHistory from './pages/PredictionHistory';
import ProfileSettings from './pages/ProfileSettings';
import ChatbotPage from './pages/ChatbotPage';

import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import DoctorPatientInbox from './pages/DoctorPatientInbox';

function AppShell() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar onMenuClick={() => setMobileMenuOpen(true)} />

      <div className="flex-1 flex w-full max-w-[1440px] mx-auto">
        {user && (
          <Sidebar mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
        )}

        <main className={`flex-1 min-w-0 ${user ? 'px-4 py-6 sm:px-6 lg:px-8 lg:py-8' : 'px-4 py-6 sm:px-6'}`}>
          <Routes>
            {/* Public Landing & Auth Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register-patient" element={<RegisterPatient />} />
            <Route path="/register-doctor" element={<RegisterDoctor />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Patient Portal Routes */}
            <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/bmi-calculator" element={<BMICalculator />} />
              <Route path="/diet-recommendation" element={<DietRecommendation />} />
              <Route path="/water-tracker" element={<WaterTracker />} />
              <Route path="/prediction-history" element={<PredictionHistory />} />
              <Route path="/diabetes-prediction" element={<DiabetesPrediction />} />
              <Route path="/cancer-prediction" element={<CancerPrediction />} />
              <Route path="/chatbot" element={<ChatbotPage />} />
            </Route>

            {/* Doctor Portal Routes */}
            <Route element={<ProtectedRoute allowedRoles={['doctor']} />}>
              <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
            </Route>

            {/* Admin Portal Routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
            </Route>

            {/* Shared Messaging Route */}
            <Route element={<ProtectedRoute allowedRoles={['patient', 'doctor']} />}>
              <Route path="/inbox" element={<DoctorPatientInbox />} />
            </Route>

            {/* Universal Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['patient', 'doctor', 'admin']} />}>
              <Route path="/profile" element={<ProfileSettings />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <LanguageProvider>
          <ToastProvider>
            <ConfirmProvider>
              <BrowserRouter>
                <AppShell />
              </BrowserRouter>
            </ConfirmProvider>
          </ToastProvider>
        </LanguageProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
