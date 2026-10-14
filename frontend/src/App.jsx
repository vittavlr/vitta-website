import { useEffect, useState } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import WhatsAppButton from './components/WhatsAppButton';
import ChatBot from './components/ChatBot';
import BusinessSwitcher from './components/BusinessSwitcher';
import MobileEnquireBar from './components/MobileEnquireBar';
import logo from './assets/logo.png';
import { api } from './api';

import Home from './pages/Home';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import Listings from './pages/Listings';
import ContactInfo from './pages/ContactInfo';
import Contact from './pages/Contact';
import Login from './pages/Login';
import RecoveryReset from './pages/RecoveryReset';
import OwnerDashboard from './pages/OwnerDashboard';
import AdminDashboard from './pages/AdminDashboard';

const pageVariants = {
  initial: { opacity: 0, y: 16, scale: 0.99 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -16, scale: 0.99 },
};

function PublicLayout({ children }) {
  const [siteName, setSiteName] = useState('Universe Consultancy');
  useEffect(() => {
    api.getPrimaryBusiness().then((b) => { if (b && b.name) setSiteName(b.name); }).catch(() => {});
  }, []);
  return (
    <>
      <BusinessSwitcher siteName={siteName} />
      <Navbar siteName={siteName} />
      <motion.main
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="min-h-[60vh] pb-20 md:pb-0"
      >
        {children}
      </motion.main>
      <Footer siteName={siteName} />
      <WhatsAppButton />
      <ChatBot />
      <MobileEnquireBar />
    </>
  );
}

function NotFound() {
  return (
    <div className="section text-center py-32">
      <motion.img
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        src={logo}
        alt="Universe Consultancy"
        className="h-16 w-16 mx-auto mb-6 opacity-70"
      />
      <h1 className="font-serif text-4xl mb-3">Page not found</h1>
      <p className="text-bronze/60 mb-8">The page you're looking for doesn't exist or may have moved.</p>
      <Link to="/" className="btn-primary">← Back to homepage</Link>
    </div>
  );
}

function ScrollToTop() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, [location.pathname]);
  return null;
}

export default function App() {
  const location = useLocation();

  useEffect(() => {
    api.trackPageview(location.pathname);
  }, [location.pathname]);

  return (
    <>
      <ScrollToTop />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
          <Route path="/services" element={<PublicLayout><Services /></PublicLayout>} />
          <Route path="/services/:slug" element={<PublicLayout><ServiceDetail /></PublicLayout>} />
          <Route path="/listings" element={<PublicLayout><Listings /></PublicLayout>} />
          <Route path="/contact" element={<PublicLayout><ContactInfo /></PublicLayout>} />
          <Route path="/enquire" element={<PublicLayout><Contact /></PublicLayout>} />

          {/* Private area — secret URL prefix, no public nav links */}
          <Route path="/vitta-private" element={<Login />} />
          <Route path="/vitta-private/recovery" element={<RecoveryReset />} />
          <Route
            path="/vitta-private/owner"
            element={
              <ProtectedRoute requireOwner>
                <OwnerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/vitta-private/admin"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<PublicLayout><NotFound /></PublicLayout>} />
        </Routes>
      </AnimatePresence>
    </>
  );
}
