import React from 'react';
import { Bus, MapPin, BarChart3, Mail, Phone } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <Bus className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">Smart Transport Tracker</span>
            </div>
            <p className="text-gray-300 mb-4 max-w-md">
              Real-time public transport tracking system for small cities. 
              Built for Smart India Hackathon SIH25013 - Government of Punjab.
            </p>
            <div className="flex space-x-4">
              <a 
                href="mailto:contact@smarttransport.com" 
                className="flex items-center space-x-1 text-gray-300 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>contact@smarttransport.com</span>
              </a>
              <a 
                href="tel:+91-1234567890" 
                className="flex items-center space-x-1 text-gray-300 hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>+91-1234567890</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <a 
                  href="/" 
                  className="text-gray-300 hover:text-white transition-colors flex items-center space-x-2"
                >
                  <Bus className="w-4 h-4" />
                  <span>Home</span>
                </a>
              </li>
              <li>
                <a 
                  href="/track" 
                  className="text-gray-300 hover:text-white transition-colors flex items-center space-x-2"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Track Bus</span>
                </a>
              </li>
              <li>
                <a 
                  href="/admin/dashboard" 
                  className="text-gray-300 hover:text-white transition-colors flex items-center space-x-2"
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>Admin Dashboard</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Features</h3>
            <ul className="space-y-2 text-gray-300">
              <li>Real-time Bus Tracking</li>
              <li>Live Route Information</li>
              <li>ETA Calculations</li>
              <li>Fleet Management</li>
              <li>Analytics Dashboard</li>
              <li>Mobile Optimized</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-gray-400 text-sm mb-4 md:mb-0">
              © 2024 Smart Transport Tracker. All rights reserved.
            </div>
            <div className="text-gray-400 text-sm">
              Built for Smart India Hackathon SIH25013
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
