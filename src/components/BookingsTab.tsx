import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { bookingApi, shopApi, employeeApi } from '../services/api';
import type { Booking, QueueItemStatus, Shop, Employee } from '../types';
import Toast, { useToast } from './Toast';

interface BookingsTabProps {
  onStatsChange?: () => void;
}

export default function BookingsTab({ onStatsChange }: BookingsTabProps) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'all' | 'shop' | 'employee'>('all');
  const [selectedShop, setSelectedShop] = useState<number | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<number | null>(null);
  const [shops, setShops] = useState<Shop[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    if (user) {
      loadShops();
      loadEmployees();
      loadBookings();
    }
  }, [user, statusFilter, viewMode, selectedShop, selectedEmployee]);

  const loadShops = async () => {
    if (!user) return;
    try {
      const fetchedShops = await shopApi.getShops(user.id);
      setShops(fetchedShops);
    } catch (error: any) {
      console.error('Error loading shops:', error);
    }
  };

  const loadEmployees = async () => {
    if (!user) return;
    try {
      const fetchedEmployees = await employeeApi.getEmployees(user.id);
      setEmployees(fetchedEmployees);
    } catch (error: any) {
      console.error('Error loading employees:', error);
    }
  };

  const loadBookings = async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      let allBookings: Booking[] = [];
      
      if (viewMode === 'shop' && selectedShop) {
        allBookings = await bookingApi.getBookingsByShop(user.id, selectedShop);
      } else if (viewMode === 'employee' && selectedEmployee) {
        allBookings = await bookingApi.getBookingsByEmployee(user.id, selectedEmployee);
      } else {
        allBookings = await bookingApi.getAllBookings(user.id);
      }
      
      const filtered = statusFilter === 'all'
        ? allBookings
        : allBookings.filter(b => b.status === statusFilter);
      setBookings(filtered);
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë ngarkimit të rezervimeve', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    if (!user) return;

    try {
      await bookingApi.approve(user.id, id);
      showToast('Rezervimi u aprovua me sukses', 'success');
      loadBookings();
      onStatsChange?.();
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë aprovimit', 'error');
    }
  };

  const handleComplete = async (id: string) => {
    if (!user) return;

    try {
      await bookingApi.complete(user.id, id);
      showToast('Rezervimi u përfundua me sukses', 'success');
      loadBookings();
      onStatsChange?.();
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë përfundimit', 'error');
    }
  };

  const handleCancel = async (id: string) => {
    if (!user) return;
    if (!confirm('Jeni të sigurt që dëshironi të anuloni këtë rezervim?')) return;

    try {
      await bookingApi.remove(user.id, id);
      showToast('Rezervimi u anulua', 'success');
      loadBookings();
      onStatsChange?.();
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë anulimit', 'error');
    }
  };

  const getStatusLabel = (status: QueueItemStatus) => {
    const labels: Record<QueueItemStatus, string> = {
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
      <div className="section-header">
        <h2>Rezervimet</h2>
        <button className="btn btn-secondary" onClick={loadBookings}>
          🔄 Rifresko
        </button>
      </div>

      {/* View Mode Selection */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
          <label style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>Shfaq sipas:</label>
          <button
            className={`filter-btn ${viewMode === 'all' ? 'active' : ''}`}
            onClick={() => {
              setViewMode('all');
              setSelectedShop(null);
              setSelectedEmployee(null);
            }}
          >
            Të gjitha
          </button>
          <button
            className={`filter-btn ${viewMode === 'shop' ? 'active' : ''}`}
            onClick={() => {
              setViewMode('shop');
              setSelectedEmployee(null);
            }}
          >
            Dyqani
          </button>
          <button
            className={`filter-btn ${viewMode === 'employee' ? 'active' : ''}`}
            onClick={() => {
              setViewMode('employee');
              setSelectedShop(null);
            }}
          >
            Punonjësi
          </button>
        </div>

        {viewMode === 'shop' && (
          <div style={{ marginBottom: '15px' }}>
            <label htmlFor="shopSelect" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Zgjidh Dyqanin:
            </label>
            <select
              id="shopSelect"
              value={selectedShop || ''}
              onChange={(e) => setSelectedShop(e.target.value ? parseInt(e.target.value) : null)}
              style={{ padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', minWidth: '200px' }}
            >
              <option value="">Zgjidh një dyqan</option>
              {shops.map(shop => (
                <option key={shop.id} value={shop.id}>{shop.name}</option>
              ))}
            </select>
          </div>
        )}

        {viewMode === 'employee' && (
          <div style={{ marginBottom: '15px' }}>
            <label htmlFor="employeeSelect" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Zgjidh Punonjësin:
            </label>
            <select
              id="employeeSelect"
              value={selectedEmployee || ''}
              onChange={(e) => setSelectedEmployee(e.target.value ? parseInt(e.target.value) : null)}
              style={{ padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', minWidth: '200px' }}
            >
              <option value="">Zgjidh një punonjës</option>
              {employees.map(employee => (
                <option key={employee.id} value={employee.id}>{employee.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="filter-buttons">
        <button
          className={`filter-btn ${statusFilter === 'all' ? 'active' : ''}`}
          onClick={() => setStatusFilter('all')}
        >
          Të gjitha
        </button>
        <button
          className={`filter-btn ${statusFilter === 'Waiting' ? 'active' : ''}`}
          onClick={() => setStatusFilter('Waiting')}
        >
          Në Pritje
        </button>
        <button
          className={`filter-btn ${statusFilter === 'Approved' ? 'active' : ''}`}
          onClick={() => setStatusFilter('Approved')}
        >
          Aprovuar
        </button>
        <button
          className={`filter-btn ${statusFilter === 'Completed' ? 'active' : ''}`}
          onClick={() => setStatusFilter('Completed')}
        >
          Përfunduar
        </button>
      </div>

      {isLoading ? (
        <div>Loading...</div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <div className="empty-state-text">Nuk ka rezervime</div>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map((booking) => {
            const statusClass = booking.status.toLowerCase();
            const serviceType = booking.serviceType;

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
                  {booking.employee && (
                    <div className="booking-detail">
                      <span className="booking-detail-label">Punonjësi:</span>
                      <span className="booking-detail-value">
                        {booking.employee.name}
                      </span>
                    </div>
                  )}
                  {booking.employee?.shop && (
                    <div className="booking-detail">
                      <span className="booking-detail-label">Dyqani:</span>
                      <span className="booking-detail-value">
                        {booking.employee.shop.name}
                      </span>
                    </div>
                  )}
                  {booking.clientName && (
                    <div className="booking-detail">
                      <span className="booking-detail-label">Klienti:</span>
                      <span className="booking-detail-value">
                        {booking.clientName}
                      </span>
                    </div>
                  )}
                  <div className="booking-detail">
                    <span className="booking-detail-label">Fillimi:</span>
                    <span className="booking-detail-value">
                      {formatDate(booking.startTime)}
                    </span>
                  </div>
                  <div className="booking-detail">
                    <span className="booking-detail-label">Përfundimi:</span>
                    <span className="booking-detail-value">
                      {formatDate(booking.endTime)}
                    </span>
                  </div>
                </div>
                <div className="booking-actions">
                  {booking.status === 'Waiting' && (
                    <>
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => handleApprove(booking.id)}
                      >
                        ✅ Aprovo
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleCancel(booking.id)}
                      >
                        ❌ Anulo
                      </button>
                    </>
                  )}
                  {booking.status === 'Approved' && (
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => handleComplete(booking.id)}
                    >
                      ✓ Përfundo
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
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

