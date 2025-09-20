import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  Bus, 
  MapPin, 
  Clock, 
  Users, 
  BarChart3, 
  Smartphone,
  Wifi,
  Shield,
  ArrowRight
} from 'lucide-react';
import { routesAPI } from '../services/api';

const Home = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    totalRoutes: 0,
    activeBuses: 0,
    totalPassengers: 0
  });

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    try {
      const response = await routesAPI.getAll();
      setRoutes(response.data.data.slice(0, 3)); // Show only first 3 routes
      setStats({
        totalRoutes: response.data.count,
        activeBuses: 0, // This would come from buses API
        totalPassengers: 0 // This would come from buses API
      });
    } catch (error) {
      console.error('Error fetching routes:', error);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: MapPin,
      title: t('home.features.realtime.title'),
      description: t('home.features.realtime.description')
    },
    {
      icon: Clock,
      title: t('home.features.etas.title'),
      description: t('home.features.etas.description')
    },
    {
      icon: Users,
      title: t('home.features.passengers.title'),
      description: t('home.features.passengers.description')
    },
    {
      icon: BarChart3,
      title: t('home.features.analytics.title'),
      description: t('home.features.analytics.description')
    },
    {
      icon: Smartphone,
      title: t('home.features.mobile.title'),
      description: t('home.features.mobile.description')
    },
    {
      icon: Wifi,
      title: t('home.features.offline.title'),
      description: t('home.features.offline.description')
    }
  ];

  const benefits = [
    {
      icon: Shield,
      title: t('home.benefits.reliable.title'),
      description: t('home.benefits.reliable.description')
    },
    {
      icon: Bus,
      title: t('home.benefits.integration.title'),
      description: t('home.benefits.integration.description')
    },
    {
      icon: MapPin,
      title: t('home.benefits.scalable.title'),
      description: t('home.benefits.scalable.description')
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              {t('home.title')}
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-8 max-w-3xl mx-auto">
              {t('home.description')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/track"
                className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-colors flex items-center justify-center space-x-2"
              >
                <MapPin className="w-5 h-5" />
                <span>{t('home.trackBusNow')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/admin/login"
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition-colors flex items-center justify-center space-x-2"
              >
                <BarChart3 className="w-5 h-5" />
                <span>{t('navigation.adminDashboard')}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-600 mb-2">
                {stats.totalRoutes}+
              </div>
              <div className="text-gray-600">{t('admin.dashboard.totalRoutes')}</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-success-600 mb-2">
                {stats.activeBuses}+
              </div>
              <div className="text-gray-600">{t('admin.dashboard.activeBuses')}</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-warning-600 mb-2">
                {stats.totalPassengers}+
              </div>
              <div className="text-gray-600">{t('admin.dashboard.totalPassengers')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {t('home.features.title')}
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {t('home.features.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow card-hover"
                >
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-primary-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Routes Preview */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {t('home.routes.title')}
            </h2>
            <p className="text-xl text-gray-600">
              {t('home.routes.subtitle')}
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center">
              <div className="loading-dots">
                <div></div>
                <div></div>
                <div></div>
                <div></div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {routes.map((route) => (
                <div
                  key={route._id}
                  className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow card-hover"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div 
                        className={`w-4 h-4 rounded-full ${route.color === '#3B82F6' ? 'bg-primary-500' : 
                          route.color === '#10B981' ? 'bg-success-500' : 'bg-warning-500'}`}
                      />
                      <span className="font-semibold text-gray-900">
                        Route {route.routeNumber}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {route.frequency}/hr
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {route.name}
                  </h3>
                  
                  <p className="text-gray-600 mb-4">
                    {route.description}
                  </p>
                  
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <span>{route.stops.length} stops</span>
                    <span>{route.estimatedDuration} min</span>
                    <span>{route.totalDistance} km</span>
                  </div>
                  
                  <Link
                    to={`/route/${route._id}`}
                    className="w-full bg-primary-500 text-white py-2 px-4 rounded-lg font-medium hover:bg-primary-600 transition-colors flex items-center justify-center space-x-2"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>Track Route</span>
                  </Link>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link
              to="/track"
              className="inline-flex items-center space-x-2 bg-primary-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-600 transition-colors"
            >
              <span>View All Routes</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-gray-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Why Choose Smart Transport?
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Built specifically for small cities with reliability and ease of use in mind
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">
                    {benefit.title}
                  </h3>
                  <p className="text-gray-300">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-600 text-white py-16">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Start tracking your buses today and provide better service to your commuters.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/track"
              className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-colors"
            >
              Track Bus Now
            </Link>
            <Link
              to="/admin/login"
              className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition-colors"
            >
              Admin Login
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
