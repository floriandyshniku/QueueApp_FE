import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { shopApi, employeeApi, bookingApi, businessSubscriptionApi, shopSubscriptionApi } from '../services/api';
import type { Shop, Employee, Booking, User } from '../types';
import Toast, { useToast } from './Toast';
import BusinessBookingModal from './BusinessBookingModal';

export default function ShopsTab() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [selectedBusiness, setSelectedBusiness] = useState<User | null>(null);
  const [shops, setShops] = useState<Shop[]>([]);
  const [clientBookings, setClientBookings] = useState<Booking[]>([]);
  const [selectedShopForBooking, setSelectedShopForBooking] = useState<Shop | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingShops, setIsLoadingShops] = useState(false);
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);
  const [subscribedShopIds, setSubscribedShopIds] = useState<Set<number>>(new Set());
  const [subscribedShops, setSubscribedShops] = useState<Shop[]>([]);
  const [isLoadingSubscribedShops, setIsLoadingSubscribedShops] = useState(false);
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    if (user) {
      loadClientBookings();
      loadSubscribedShops();
    }
  }, [user]);
  
  const loadSubscribedShops = async () => {
    if (!user) return;
    setIsLoadingSubscribedShops(true);
    try {
      const fetchedShops = await shopSubscriptionApi.getSubscribedShops(user.id);
      setSubscribedShops(fetchedShops);
      setSubscribedShopIds(new Set(fetchedShops.map(s => s.id)));
    } catch (error) {
      console.error('Error loading subscribed shops:', error);
      showToast('Gabim gjatë ngarkimit të dyqaneve të abonuara', 'error');
    } finally {
      setIsLoadingSubscribedShops(false);
    }
  };
  
  const handleSubscribe = async (shopId: number) => {
    if (!user) return;
    try {
      await shopSubscriptionApi.subscribe(user.id, shopId);
      showToast('U abonuat me sukses në këtë dyqan!', 'success');
      setSubscribedShopIds(prev => new Set([...prev, shopId]));
      // Reload subscribed shops to update the list
      await loadSubscribedShops();
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë abonimit', 'error');
    }
  };
  
  const handleUnsubscribe = async (shopId: number) => {
    if (!user) return;
    if (!confirm('Jeni të sigurt që dëshironi të hiqni abonimin?')) return;
    try {
      await shopSubscriptionApi.unsubscribe(user.id, shopId);
      showToast('U hoq abonimi', 'success');
      setSubscribedShopIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(shopId);
        return newSet;
      });
      // Reload subscribed shops to update the list
      await loadSubscribedShops();
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë heqjes së abonimit', 'error');
    }
  };

  useEffect(() => {
    if (selectedBusiness) {
      loadShopsForBusiness(selectedBusiness.id);
    }
  }, [selectedBusiness]);

  const loadShopsForBusiness = async (businessId: number) => {
    setIsLoadingShops(true);
    try {
      const fetchedShops = await shopApi.getShops(businessId);
      setShops(fetchedShops);
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë ngarkimit të dyqaneve', 'error');
      setShops([]);
    } finally {
      setIsLoadingShops(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      showToast('Ju lutem shkruani emrin e biznesit ose numrin e telefonit', 'error');
      return;
    }

    setIsSearching(true);
    try {
      const results = await businessSubscriptionApi.searchBusinesses(searchTerm);
      setSearchResults(results);
      if (results.length === 0) {
        showToast('Nuk u gjet asnjë biznes', 'warning');
      }
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë kërkimit', 'error');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectBusiness = (business: User) => {
    setSelectedBusiness(business);
    setSearchResults([]);
    setSearchTerm('');
  };

  const handleClearSelection = () => {
    setSelectedBusiness(null);
    setShops([]);
    setSearchTerm('');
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

  const handleBookAppointment = async (shop: Shop, employee?: Employee) => {
    setSelectedShopForBooking(shop);
    setSelectedEmployee(employee || null);
    setShowBookingModal(true);
  };

  const handleBookingSuccess = () => {
    setSelectedShopForBooking(null);
    setSelectedEmployee(null);
    setShowBookingModal(false);
    loadClientBookings();
    showToast('Rezervimi u bë me sukses!', 'success');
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

  return (
    <>
      {/* Search Section */}
      <div className="search-section">
        <h3>🔍 Kërko Biznes</h3>
        <div className="search-box">
          <input
            type="text"
            placeholder="Shkruani emrin e biznesit ose numrin e telefonit"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleSearch();
              }
            }}
            disabled={isSearching}
          />
          <button
            className="btn btn-primary"
            onClick={handleSearch}
            disabled={isSearching}
          >
            {isSearching ? 'Duke kërkuar...' : '🔍 Kërko'}
          </button>
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="search-results">
            <h4 style={{ marginBottom: '15px', color: 'var(--text-primary)' }}>Rezultatet e kërkimit:</h4>
            {searchResults.map((business) => (
              <div key={business.id} className="business-result-card">
                <div className="business-result-info">
                  <h4>{business.businessName || business.username}</h4>
                  {business.phone && <p>📞 {business.phone}</p>}
                  {business.address && <p>📍 {business.address}</p>}
                </div>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => handleSelectBusiness(business)}
                >
                  ✅ Zgjidh
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Selected Business and Shops */}
        {selectedBusiness && (
          <div style={{ marginTop: '30px' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '20px',
              padding: '15px',
              background: 'var(--background)',
              borderRadius: '8px',
              border: '2px solid var(--primary-color)'
            }}>
              <div>
                <h3 style={{ margin: '0 0 5px 0', color: 'var(--text-primary)' }}>
                  🏢 {selectedBusiness.businessName || selectedBusiness.username}
                </h3>
                {selectedBusiness.phone && <p style={{ margin: '5px 0', color: 'var(--text-secondary)' }}>📞 {selectedBusiness.phone}</p>}
                {selectedBusiness.address && <p style={{ margin: '5px 0', color: 'var(--text-secondary)' }}>📍 {selectedBusiness.address}</p>}
              </div>
              <button
                className="btn btn-secondary btn-sm"
                onClick={handleClearSelection}
              >
                ❌ Anulo
              </button>
            </div>

            {/* Shops List for Selected Business */}
            <div>
              <h4 style={{ marginBottom: '15px', color: 'var(--text-primary)' }}>🏪 Dyqanet:</h4>
              {isLoadingShops ? (
                <div style={{ padding: '20px', textAlign: 'center' }}>Duke u ngarkuar dyqanet...</div>
              ) : shops.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">🏪</div>
                  <div className="empty-state-text">Ky biznes nuk ka dyqane të regjistruara</div>
                </div>
              ) : (
                <div className="businesses-list">
                  {shops.map((shop) => (
                    <ShopCard 
                      key={shop.id} 
                      shop={shop} 
                      onBook={handleBookAppointment}
                      businessId={selectedBusiness.id}
                      clientId={user?.id}
                      isSubscribed={subscribedShopIds.has(shop.id)}
                      onSubscribe={handleSubscribe}
                      onUnsubscribe={handleUnsubscribe}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Empty State when no business selected */}
        {!selectedBusiness && searchResults.length === 0 && (
          <div className="empty-state" style={{ marginTop: '30px' }}>
            <div className="empty-state-icon">🔍</div>
            <div className="empty-state-text">Kërko një biznes për të parë dyqanet e tij</div>
          </div>
        )}
      </div>

      {/* Subscribed Shops Section */}
      <div className="subscribed-businesses-section" style={{ marginTop: '40px' }}>
        <h3>🏪 Dyqanet ku jam Abonuar</h3>
        {isLoadingSubscribedShops ? (
          <div style={{ padding: '20px', textAlign: 'center' }}>Duke u ngarkuar...</div>
        ) : subscribedShops.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🏪</div>
            <div className="empty-state-text">Nuk keni asnjë dyqan të abonuar</div>
          </div>
        ) : (
          <div className="businesses-list">
            {subscribedShops.map((shop) => (
              <ShopCard 
                key={shop.id} 
                shop={shop} 
                onBook={handleBookAppointment}
                businessId={shop.businessId}
                clientId={user?.id}
                isSubscribed={true}
                onSubscribe={handleSubscribe}
                onUnsubscribe={handleUnsubscribe}
              />
            ))}
          </div>
        )}
      </div>

      {/* My Bookings Section */}
      <div className="subscribed-businesses-section" style={{ marginTop: '40px' }}>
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

      {/* Booking Modal */}
      {showBookingModal && selectedShopForBooking && user && (
        <BusinessBookingModal
          businessId={selectedShopForBooking.businessId}
          clientId={user.id}
          businessName={selectedShopForBooking.name}
          employeeId={selectedEmployee?.id}
          onClose={() => {
            setShowBookingModal(false);
            setSelectedShopForBooking(null);
            setSelectedEmployee(null);
          }}
          onSuccess={handleBookingSuccess}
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

interface ShopCardProps {
  shop: Shop;
  onBook: (shop: Shop, employee?: Employee) => void;
  businessId: number;
  clientId?: number;
  isSubscribed: boolean;
  onSubscribe: (shopId: number) => void;
  onUnsubscribe: (shopId: number) => void;
}

function ShopCard({ shop, onBook, businessId, isSubscribed, onSubscribe, onUnsubscribe }: ShopCardProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(false);
  const [showEmployees, setShowEmployees] = useState(false);

  useEffect(() => {
    if (showEmployees) {
      loadEmployees();
    }
  }, [showEmployees, shop.id]);

  const loadEmployees = async () => {
    setIsLoadingEmployees(true);
    try {
      const fetchedEmployees = await employeeApi.getEmployeesByShop(businessId, shop.id);
      setEmployees(fetchedEmployees);
    } catch (error) {
      console.error('Error loading employees:', error);
    } finally {
      setIsLoadingEmployees(false);
    }
  };

  return (
    <div className="business-card" style={{ flexDirection: 'column', gap: '15px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }}>
        <div className="business-card-info">
          <h4>{shop.name}</h4>
          {shop.phone && <p>📞 {shop.phone}</p>}
          {shop.address && <p>📍 {shop.address}</p>}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {isSubscribed ? (
            <button
              className="btn btn-danger btn-sm"
              onClick={() => onUnsubscribe(shop.id)}
            >
              ❌ Hiq Abonimin
            </button>
          ) : (
            <button
              className="btn btn-success btn-sm"
              onClick={() => onSubscribe(shop.id)}
            >
              ✅ Abonohu
            </button>
          )}
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowEmployees(!showEmployees)}
          >
            {showEmployees ? '⬆️ Fshih Punonjësit' : '👥 Shiko Punonjësit'}
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => onBook(shop)}
          >
            📅 Rezervo pa punonjës specifik
          </button>
        </div>
      </div>
      
      {showEmployees && (
        <div style={{ 
          marginTop: '15px', 
          padding: '15px', 
          background: 'var(--background)',
          borderRadius: '8px',
          width: '100%'
        }}>
          {isLoadingEmployees ? (
            <div style={{ textAlign: 'center', padding: '20px' }}>Duke u ngarkuar...</div>
          ) : employees.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
              Nuk ka punonjës në këtë dyqan
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '10px' }}>
              {employees.map((employee) => (
                <div key={employee.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px',
                  background: 'white',
                  borderRadius: '6px',
                  border: '1px solid var(--border-color)'
                }}>
                  <div>
                    <strong>{employee.name}</strong>
                    {employee.phone && <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>📞 {employee.phone}</div>}
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => onBook(shop, employee)}
                  >
                    📅 Rezervo
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
