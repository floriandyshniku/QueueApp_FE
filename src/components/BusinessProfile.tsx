import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { employeeApi } from '../services/api';
import type { User, Employee } from '../types';
import BusinessBookingModal from './BusinessBookingModal';
import Toast, { useToast } from './Toast';

interface BusinessProfileProps {
  business: User;
  onClose: () => void;
}

export default function BusinessProfile({ business, onClose }: BusinessProfileProps) {
  const { user: currentUser } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    loadEmployees();
  }, [business.id]);

  const loadEmployees = async () => {
    setIsLoading(true);
    try {
      const fetchedEmployees = await employeeApi.getEmployees(business.id);
      setEmployees(fetchedEmployees);
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë ngarkimit të punonjësve', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const formatWorkingHours = () => {
    const start = business.workingHoursStart ?? 9;
    const end = business.workingHoursEnd ?? 18;
    return `${start.toString().padStart(2, '0')}:00 - ${end.toString().padStart(2, '0')}:00`;
  };

  const handleBookWithEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowBookingModal(true);
  };

  const handleBookWithoutEmployee = () => {
    setSelectedEmployee(null);
    setShowBookingModal(true);
  };

  const handleBookingSuccess = () => {
    setShowBookingModal(false);
    setSelectedEmployee(null);
    showToast('Rezervimi u bë me sukses!', 'success');
  };

  return (
    <>
      <div className="modal active" style={{ zIndex: 1000 }}>
        <div className="modal-content" style={{ 
          maxWidth: '1000px', 
          width: '95vw',
          maxHeight: '95vh', 
          overflowY: 'auto',
          padding: '0',
          borderRadius: '12px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
        }}>
          {/* Header Section */}
          <div style={{ 
            background: 'linear-gradient(135deg, var(--primary-color) 0%, #4a5568 100%)',
            color: 'white',
            padding: '30px',
            borderRadius: '12px 12px 0 0',
            position: 'relative'
          }}>
            <button 
              className="modal-close" 
              onClick={onClose}
              style={{ 
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                fontSize: '24px',
                color: 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background 0.3s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
            >
              &times;
            </button>
            <h2 style={{ 
              margin: '0',
              fontSize: '32px',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              gap: '15px'
            }}>
              🏢 {business.businessName || business.username}
            </h2>
          </div>

          <div style={{ padding: '30px' }}>
            {/* Business Info Section */}
            <div style={{ 
              background: 'var(--card-background)',
              borderRadius: '12px',
              padding: '25px',
              marginBottom: '30px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ 
                marginTop: '0',
                marginBottom: '20px',
                fontSize: '24px',
                color: 'var(--primary-color)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                ℹ️ Informacione
              </h3>
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '20px'
              }}>
                {business.phone && (
                  <div style={{ 
                    padding: '15px',
                    background: 'var(--background)',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)'
                  }}>
                    <div style={{ 
                      fontSize: '14px',
                      color: 'var(--text-secondary)',
                      marginBottom: '8px',
                      fontWeight: '500'
                    }}>📞 Telefoni</div>
                    <div style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)' }}>
                      {business.phone}
                    </div>
                  </div>
                )}
                {business.address && (
                  <div style={{ 
                    padding: '15px',
                    background: 'var(--background)',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)'
                  }}>
                    <div style={{ 
                      fontSize: '14px',
                      color: 'var(--text-secondary)',
                      marginBottom: '8px',
                      fontWeight: '500'
                    }}>📍 Adresa</div>
                    <div style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)' }}>
                      {business.address}
                    </div>
                  </div>
                )}
                <div style={{ 
                  padding: '15px',
                  background: 'var(--background)',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color)'
                }}>
                  <div style={{ 
                    fontSize: '14px',
                    color: 'var(--text-secondary)',
                    marginBottom: '8px',
                    fontWeight: '500'
                  }}>⏰ Orari i Punës</div>
                  <div style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)' }}>
                    {formatWorkingHours()}
                  </div>
                </div>
              </div>
            </div>

            {/* Employees Section */}
            <div style={{ 
              background: 'var(--card-background)',
              borderRadius: '12px',
              padding: '25px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ 
                marginTop: '0',
                marginBottom: '25px',
                fontSize: '24px',
                color: 'var(--primary-color)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                👥 Punonjësit
              </h3>
              {isLoading ? (
                <div style={{ 
                  padding: '40px', 
                  textAlign: 'center',
                  color: 'var(--text-secondary)',
                  fontSize: '16px'
                }}>
                  Duke u ngarkuar...
                </div>
              ) : employees.length === 0 ? (
                <div style={{ 
                  textAlign: 'center',
                  padding: '40px',
                  background: 'var(--background)',
                  borderRadius: '8px',
                  border: '2px dashed var(--border-color)'
                }}>
                  <div style={{ 
                    fontSize: '48px',
                    marginBottom: '15px'
                  }}>👥</div>
                  <div style={{ 
                    fontSize: '18px',
                    color: 'var(--text-secondary)',
                    marginBottom: '25px'
                  }}>
                    Nuk ka punonjës të regjistruar
                  </div>
                  <button
                    className="btn btn-primary"
                    onClick={handleBookWithoutEmployee}
                    style={{ 
                      padding: '12px 24px',
                      fontSize: '16px'
                    }}
                  >
                    📅 Rezervo Orar (pa punonjës specifik)
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ 
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '20px',
                    marginBottom: '25px'
                  }}>
                    {employees.map((employee) => (
                      <div key={employee.id} style={{ 
                        background: 'var(--background)',
                        borderRadius: '12px',
                        padding: '20px',
                        border: '2px solid var(--border-color)',
                        transition: 'all 0.3s',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: '150px'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = 'var(--primary-color)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'var(--border-color)';
                        e.currentTarget.style.boxShadow = 'none';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                      >
                        <div>
                          <h4 style={{ 
                            margin: '0 0 15px 0',
                            fontSize: '20px',
                            color: 'var(--text-primary)',
                            fontWeight: '600'
                          }}>
                            {employee.name}
                          </h4>
                          {employee.phone && (
                            <p style={{ 
                              margin: '8px 0',
                              color: 'var(--text-secondary)',
                              fontSize: '14px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px'
                            }}>
                              📞 {employee.phone}
                            </p>
                          )}
                          {employee.email && (
                            <p style={{ 
                              margin: '8px 0',
                              color: 'var(--text-secondary)',
                              fontSize: '14px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px'
                            }}>
                              ✉️ {employee.email}
                            </p>
                          )}
                        </div>
                        <button
                          className="btn btn-primary"
                          onClick={() => handleBookWithEmployee(employee)}
                          style={{ 
                            marginTop: '15px',
                            width: '100%',
                            padding: '10px',
                            fontSize: '14px',
                            fontWeight: '600'
                          }}
                        >
                          📅 Rezervo me {employee.name}
                        </button>
                      </div>
                    ))}
                  </div>
                  <div style={{ 
                    textAlign: 'center',
                    padding: '20px',
                    background: 'var(--background)',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)'
                  }}>
                    <button
                      className="btn btn-secondary"
                      onClick={handleBookWithoutEmployee}
                      style={{ 
                        padding: '12px 30px',
                        fontSize: '16px',
                        fontWeight: '600'
                      }}
                    >
                      📅 Rezervo pa punonjës specifik
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && currentUser && (
        <BusinessBookingModal
          businessId={business.id}
          clientId={currentUser.id}
          businessName={business.businessName || business.username}
          employeeId={selectedEmployee?.id}
          onClose={() => {
            setShowBookingModal(false);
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

