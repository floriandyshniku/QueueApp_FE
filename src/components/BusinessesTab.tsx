import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { businessSubscriptionApi, bookingApi } from '../services/api';
import type { User, Booking } from '../types';
import Toast, { useToast } from './Toast';
import BusinessProfile from './BusinessProfile';

export default function BusinessesTab() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [subscribedBusinesses, setSubscribedBusinesses] = useState<User[]>([]);
  const [clientBookings, setClientBookings] = useState<Booking[]>([]);
  const [selectedBusinessForProfile, setSelectedBusinessForProfile] = useState<User | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    if (user) {
      loadSubscribedBusinesses();
      loadClientBookings();
    }
  }, [user]);

  const loadSubscribedBusinesses = async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      const businesses = await businessSubscriptionApi.getSubscribedBusinesses(user.id);
      setSubscribedBusinesses(businesses);
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë ngarkimit të bizneseve', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      showToast('Ju lutem shkruani numrin e telefonit ose emrin e biznesit', 'error');
      return;
    }

    if (!user) return;
    setIsSearching(true);

    try {
      const results = await businessSubscriptionApi.searchBusinesses(searchTerm);
      setSearchResults(results);
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë kërkimit', 'error');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubscribe = async (businessId: number) => {
    if (!user) return;

    try {
      await businessSubscriptionApi.subscribe(user.id, businessId);
      showToast('U abonuat me sukses në këtë biznes!', 'success');
      setSearchTerm('');
      setSearchResults([]);
      loadSubscribedBusinesses();
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë abonimit', 'error');
    }
  };

  const handleUnsubscribe = async (businessId: number) => {
    if (!user) return;
    if (!confirm('Jeni të sigurt që dëshironi të hiqni abonimin?')) return;

    try {
      await businessSubscriptionApi.unsubscribe(user.id, businessId);
      showToast('U hoq abonimi', 'success');
      loadSubscribedBusinesses();
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë heqjes së abonimit', 'error');
    }
  };

  const loadClientBookings = async () => {
    if (!user) return;
    setIsLoadingBookings(true);

    try {
      const bookings = await bookingApi.getClientBookings(user.id);
      setClientBookings(bookings);
    } catch (error: any) {
      console.error('Error loading client bookings:', error);
    } finally {
      setIsLoadingBookings(false);
    }
  };

  const isSubscribed = (businessId: number) => {
    return subscribedBusinesses.some(b => b.id === businessId);
  };

  const handleBookAppointment = (business: User) => {
    setSelectedBusinessForProfile(business);
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      Waiting: 'Në Pritje',
      Approved: 'Aprovuar',
      Completed: 'Përfunduar',
      Cancelled: 'Anuluar',
    };
    return labels[status] || status;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('sq-AL');
  };

  const formatWorkingHours = (business: User) => {
    const start = business.workingHoursStart ?? 9;
    const end = business.workingHoursEnd ?? 18;
    return `${start.toString().padStart(2, '0')}:00 - ${end.toString().padStart(2, '0')}:00`;
  };

  return (
    <>
      <div className="section-header">
        <h2>Bizneset e Mia</h2>
      </div>

      {/* Search Section */}
      <div className="search-section">
        <h3>🔍 Kërko Berberin/Biznesin</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '15px' }}>
          Kërkoni me numër telefoni, emër biznesi ose emër përdoruesi
        </p>
        <div className="search-box">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Shkruani numrin e telefonit ose emrin (p.sh. +355 69 123 4567 ose Berberi i Arturit)"
          />
          <button
            className="btn btn-primary"
            onClick={handleSearch}
            disabled={isSearching}
          >
            🔍 Kërko
          </button>
        </div>
        {searchResults.length > 0 && (
          <div className="search-results">
            {searchResults.map((business) => {
              const subscribed = isSubscribed(business.id);
              return (
                <div key={business.id} className="business-result-card">
                  <div className="business-result-info">
                    <h4>{business.businessName || business.username}</h4>
                    <p>📞 {business.phone || 'N/A'}</p>
                    {business.address && <p>📍 {business.address}</p>}
                  </div>
                  {subscribed ? (
                    <span style={{ color: 'var(--success-color)', fontWeight: 500 }}>
                      ✓ Tashmë abonuar
                    </span>
                  ) : (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handleSubscribe(business.id)}
                    >
                      ➕ Shto
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Subscribed Businesses */}
      <div className="subscribed-businesses-section">
        <h3>📋 Bizneset që jam abonuar</h3>
        {isLoading ? (
          <div>Loading...</div>
        ) : subscribedBusinesses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <div className="empty-state-text">Nuk jeni abonuar në asnjë biznes</div>
          </div>
        ) : (
          <div className="businesses-list">
            {subscribedBusinesses.map((business) => (
                <div key={business.id} className="business-card">
                <div className="business-card-info">
                  <h4>{business.businessName || business.username}</h4>
                  <p>📞 {business.phone || 'N/A'}</p>
                  {business.address && <p>📍 {business.address}</p>}
                  {((business.workingHoursStart !== undefined && business.workingHoursStart !== null) || 
                    (business.workingHoursEnd !== undefined && business.workingHoursEnd !== null)) && (
                    <p>⏰ Orari: {formatWorkingHours(business)}</p>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => handleBookAppointment(business)}
                  >
                    👁️ Shiko Profilin
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleUnsubscribe(business.id)}
                  >
                    ❌ Hiq Abonimin
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* My Bookings Section */}
      <div className="subscribed-businesses-section">
        <h3>📋 Rezervimet e Mia</h3>
        {isLoadingBookings ? (
          <div>Loading...</div>
        ) : clientBookings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <div className="empty-state-text">Nuk keni asnjë rezervim</div>
          </div>
        ) : (
          <div className="bookings-list">
            {clientBookings.map((booking) => {
              const statusClass = booking.status.toLowerCase();
              const serviceType = booking.serviceType;
              const business = booking.user;

              return (
                <div key={booking.id} className={`booking-card ${statusClass}`}>
                  <div className="booking-header">
                    <div className="booking-title">{booking.description}</div>
                    <div className={`booking-status ${statusClass}`}>
                      {getStatusLabel(booking.status)}
                    </div>
                  </div>
                  <div className="booking-details">
                    <div className="booking-detail">
                      <span className="booking-detail-label">Biznesi:</span>
                      <span className="booking-detail-value">
                        {business?.businessName || business?.username || 'N/A'}
                      </span>
                    </div>
                    <div className="booking-detail">
                      <span className="booking-detail-label">Shërbimi:</span>
                      <span className="booking-detail-value">
                        {serviceType?.name || 'N/A'}
                      </span>
                    </div>
                    <div className="booking-detail">
                      <span className="booking-detail-label">Kohëzgjatja:</span>
                      <span className="booking-detail-value">
                        {serviceType?.durationMinutes || 0} min
                      </span>
                    </div>
                    <div className="booking-detail">
                      <span className="booking-detail-label">Data e rezervimit:</span>
                      <span className="booking-detail-value">
                        {formatDate(booking.createdAt)}
                      </span>
                    </div>
                    {booking.startTime && (
                      <div className="booking-detail">
                        <span className="booking-detail-label">Fillimi:</span>
                        <span className="booking-detail-value">
                          {formatDate(booking.startTime)}
                        </span>
                      </div>
                    )}
                    {booking.endTime && (
                      <div className="booking-detail">
                        <span className="booking-detail-label">Përfundimi:</span>
                        <span className="booking-detail-value">
                          {formatDate(booking.endTime)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Business Profile Modal */}
      {selectedBusinessForProfile && (
        <BusinessProfile
          business={selectedBusinessForProfile}
          onClose={() => setSelectedBusinessForProfile(null)}
        />
      )}

      {/* Toast Container */}
      <div style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 2000 }}>
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </>
  );
}

