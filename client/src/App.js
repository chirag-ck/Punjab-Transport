import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import { MapProvider } from './contexts/MapContext';
import { LanguageProvider } from './contexts/LanguageContext';

// Pages
import Home from './pages/Home';
import CommuterView from './pages/CommuterView';
import AdminLogin from './pages/AdminLogin';
import UserLogin from './pages/UserLogin';
import AdminDashboard from './pages/AdminDashboard';
import RouteDetails from './pages/RouteDetails';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <SocketProvider>
          <MapProvider>
            <Router>
              <div className="min-h-screen bg-gray-50 flex flex-col">
                <Navbar />
                <main className="flex-1">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/track" element={<CommuterView />} />
                    <Route path="/login" element={<UserLogin />} />
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/route/:routeId" element={<RouteDetails />} />
                  </Routes>
                </main>
                <Footer />
              </div>
            </Router>
          </MapProvider>
        </SocketProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
