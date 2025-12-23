import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types';
import BookingsTab from './BookingsTab';
import ServiceTypesTab from './ServiceTypesTab';
import ShopsTab from './ShopsTab';
import WorkingHoursSettings from './WorkingHoursSettings';
import EmployeesManagement from './EmployeesManagement';
import ShopsManagement from './ShopsManagement';
import { bookingApi } from '../services/api';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>('bookings');
  const [stats, setStats] = useState({ waitingCount: 0, approvedCount: 0, completedCount: 0 });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    // Set initial tab based on user role
    if (user.role === UserRole.Client) {
      setActiveTab('shops');
    } else {
      setActiveTab('bookings');
      loadStats();
    }
  }, [user, navigate]);

  const loadStats = async () => {
    if (!user || user.role === UserRole.Client) return;

    try {
      const statsData = await bookingApi.getStats(user.id);
      const allBookings = await bookingApi.getAllBookings(user.id);
      
      const approvedCount = allBookings.filter(b => b.status === 'Approved').length;
      const completedCount = allBookings.filter(b => b.status === 'Completed').length;

      setStats({
        waitingCount: statsData.waitingCount,
        approvedCount,
        completedCount,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const displayName = user.businessName || user.username;
  const isBusiness = user.role === UserRole.Business || user.role === UserRole.Admin;
  const isClient = user.role === UserRole.Client;

  return (
    <>
      <header className="dashboard-header">
        <div className="header-content">
          <h1>🪒 Dashboard - {displayName}</h1>
          <button className="btn btn-secondary" onClick={handleLogout}>
            Dil
          </button>
        </div>
      </header>

      <div className="dashboard-container">
        {/* Stats Bar - Only for businesses */}
        {isBusiness && (
          <div className="stats-bar">
            <div className="stat-card">
              <div className="stat-icon">⏳</div>
              <div className="stat-info">
                <div className="stat-label">Në Pritje</div>
                <div className="stat-value">{stats.waitingCount}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-info">
                <div className="stat-label">Aprovuar</div>
                <div className="stat-value">{stats.approvedCount}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">✓</div>
              <div className="stat-info">
                <div className="stat-label">Përfunduar</div>
                <div className="stat-value">{stats.completedCount}</div>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="tabs">
          {isBusiness && (
            <>
              <button
                className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
                onClick={() => setActiveTab('bookings')}
              >
                Rezervimet
              </button>
              <button
                className={`tab-btn ${activeTab === 'serviceTypes' ? 'active' : ''}`}
                onClick={() => setActiveTab('serviceTypes')}
              >
                Llojet e Shërbimeve
              </button>
              <button
                className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
                onClick={() => setActiveTab('settings')}
              >
                ⚙️ Cilësimet
              </button>
            </>
          )}
          {isClient && (
            <button
              className={`tab-btn ${activeTab === 'shops' ? 'active' : ''}`}
              onClick={() => setActiveTab('shops')}
            >
              🏪 Dyqanet
            </button>
          )}
        </div>

        {/* Tab Content */}
        {activeTab === 'bookings' && isBusiness && (
          <BookingsTab onStatsChange={loadStats} />
        )}
        {activeTab === 'serviceTypes' && isBusiness && (
          <ServiceTypesTab />
        )}
        {activeTab === 'settings' && isBusiness && (
          <SettingsContent />
        )}
        {activeTab === 'shops' && isClient && (
          <ShopsTab />
        )}
      </div>
    </>
  );
}

function SettingsContent() {
  const [activeSettingsTab, setActiveSettingsTab] = useState<string>('workingHours');

  return (
    <div>
      {/* Settings Sub-tabs */}
      <div className="tabs" style={{ marginBottom: '20px' }}>
        <button
          className={`tab-btn ${activeSettingsTab === 'workingHours' ? 'active' : ''}`}
          onClick={() => setActiveSettingsTab('workingHours')}
        >
          ⏰ Orari i Punës
        </button>
        <button
          className={`tab-btn ${activeSettingsTab === 'employees' ? 'active' : ''}`}
          onClick={() => setActiveSettingsTab('employees')}
        >
          👥 Punonjësit
        </button>
        <button
          className={`tab-btn ${activeSettingsTab === 'shops' ? 'active' : ''}`}
          onClick={() => setActiveSettingsTab('shops')}
        >
          🏪 Dyqanet
        </button>
      </div>

      {/* Settings Tab Content */}
      {activeSettingsTab === 'workingHours' && <WorkingHoursSettings />}
      {activeSettingsTab === 'employees' && <EmployeesManagement />}
      {activeSettingsTab === 'shops' && <ShopsManagement />}
    </div>
  );
}

