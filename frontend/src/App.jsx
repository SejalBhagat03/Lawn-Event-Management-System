import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useContext, lazy, Suspense, useEffect } from 'react'
import Layout from './components/layout/Layout'
import Login from './components/pages/Login'
import { AuthContext } from './context/AuthContext'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { messaging, requestForToken } from './firebase-config'
import { onMessage } from 'firebase/messaging'
import axios from 'axios'

import Dashboard from './components/pages/Dashboard'
import Bookings from './components/pages/Bookings'
import Services from './components/pages/Services'
import Clients from './components/pages/Clients'
import NewBooking from './components/pages/NewBooking'
import StaffBookings from './components/pages/StaffBookings'
import StaffManagement from './components/pages/StaffManagement'
import ManagerBookings from './components/pages/ManagerBookings'

const Calendar = lazy(() => import('./components/pages/Calendar'))
const Availability = lazy(() => import('./components/pages/Availability'))
const Packages = lazy(() => import('./components/pages/Packages'))
// Lazy load the Crew page component
// const Crew         = lazy(() => import('./components/pages/Crew'))
const Equipment = lazy(() => import('./components/pages/Equipment'))
const Invoices = lazy(() => import('./components/pages/Invoices'))
const Reports = lazy(() => import('./components/pages/Reports'))
const RecycleBin = lazy(() => import('./components/pages/RecycleBin'))
const CustomizePackagePage = lazy(() => import('./components/pages/CustomizePackagePage'))
const InvoiceView = lazy(() => import('./components/pages/InvoiceView'))

import React, { Component } from 'react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  componentDidCatch(error, errorInfo) {
    console.error("App Error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', textAlign: 'center', fontFamily: "'Nunito', sans-serif" }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>🌐</div>
          <h2 style={{ color: '#0d2461', fontWeight: 800 }}>Connection Lost</h2>
          <p style={{ color: '#6b7280' }}>We couldn't load this page because you are offline. Please reconnect and try again.</p>
          <button 
            onClick={() => window.location.reload()}
            style={{ padding: '10px 24px', background: '#0d2461', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', marginTop: '10px' }}
          >
            Retry Loading
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  const { user } = useContext(AuthContext);

  // ── FCM Notification Setup ──
  useEffect(() => {
    if (user && messaging) {
      const setupNotifications = async () => {
        try {
          const token = await requestForToken();
          if (token && user?.token) {
            // Send token to backend
            await axios.post(`${import.meta.env.VITE_API_URL}/api/notifications/save-token`, 
              { token }, 
              { headers: { Authorization: `Bearer ${user.token}` }}
            );
            console.log('FCM Token registered with backend');
          }
        } catch (err) {
          console.error('FCM Setup Error:', err);
        }
      };

      setupNotifications();

      // Listen for foreground messages
      const unsubscribe = onMessage(messaging, (payload) => {
        console.log("Foreground message received:", payload);
        
        const title = payload.notification?.title || payload.data?.title || 'New Booking';
        const body = payload.notification?.body || payload.data?.body || 'A new booking has been confirmed.';
        const clickAction = payload.data?.click_action || '/bookings';

        toast.info(
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ fontSize: '24px' }}>📅</div>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{title}</div>
              <div style={{ fontSize: '12px', opacity: 0.9 }}>{body}</div>
            </div>
          </div>,
          {
            position: "top-right",
            autoClose: 6000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            onClick: () => { 
              window.location.href = clickAction;
            }
          }
        );
      });

      return () => {
        if (unsubscribe) unsubscribe();
      };
    }
  }, [user]);

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        {/* Allow backend to access print route without login if secret matches */}
        <Route path="/print/invoice/:id" element={<InvoiceView isPrintMode={true} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  if (user.role === 'Staff') {
    return (
      <Routes>
        <Route path="/bookings" element={<Layout><StaffBookings /></Layout>} />
        <Route path="*" element={<Navigate to="/bookings" replace />} />
      </Routes>
    )
  }

  if (user.role === 'Manager') {
    return (
      <Routes>
        <Route path="/bookings" element={<Layout><ManagerBookings /></Layout>} />
        <Route path="/staff" element={<Layout><StaffManagement /></Layout>} />
        <Route path="*" element={<Navigate to="/bookings" replace />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route path="/print/invoice/:id" element={<InvoiceView isPrintMode={true} />} />
      <Route path="*" element={
        <Layout>
          <ScrollToTop />
          <ErrorBoundary>
            <Suspense fallback={<div>Loading...</div>}>
              <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/staff" element={<StaffManagement />} />
            <Route path="/bookings/new" element={<NewBooking />} />
            <Route path="/availability" element={<Availability />} />
            <Route path="/packages" element={<Packages />} />
            <Route path="/services" element={<Services />} />
            <Route path="/customize-package" element={<CustomizePackagePage />} />
            <Route path="/clients" element={<Clients />} />
            {/* Route for Crew page */}
            {/* <Route path="/crew" element={<Crew />} /> */}
            <Route path="/equipment" element={<Equipment />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/invoice/:id" element={<InvoiceView />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/recycle-bin" element={<RecycleBin />} />
            <Route path="/settings" element={<Navigate to="/recycle-bin" replace />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
          <ToastContainer 
            limit={1} 
            position="top-center"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={true}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </Layout>
      } />
    </Routes>
  )
}