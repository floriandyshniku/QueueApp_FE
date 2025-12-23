import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { serviceTypeApi } from '../services/api';
import type { ServiceType } from '../types';
import Toast, { useToast } from './Toast';
import ServiceTypeModal from './ServiceTypeModal';

export default function ServiceTypesTab() {
  const { user } = useAuth();
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    if (user) {
      loadServiceTypes();
    }
  }, [user]);

  const loadServiceTypes = async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      const data = await serviceTypeApi.getServiceTypes(user.id);
      setServiceTypes(data);
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë ngarkimit të shërbimeve', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    if (!confirm('Jeni të sigurt që dëshironi të fshini këtë shërbim?')) return;

    try {
      await serviceTypeApi.deleteServiceType(user.id, id);
      showToast('Shërbimi u fshi me sukses', 'success');
      loadServiceTypes();
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë fshirjes', 'error');
    }
  };

  const handleActivate = async (id: string) => {
    if (!user) return;

    try {
      await serviceTypeApi.activateServiceType(user.id, id);
      showToast('Shërbimi u aktivizua', 'success');
      loadServiceTypes();
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë aktivizimit', 'error');
    }
  };

  const handleDeactivate = async (id: string) => {
    if (!user) return;

    try {
      await serviceTypeApi.deactivateServiceType(user.id, id);
      showToast('Shërbimi u deaktivizua', 'success');
      loadServiceTypes();
    } catch (error: any) {
      showToast(error.message || 'Gabim gjatë deaktivizimit', 'error');
    }
  };

  const handleServiceTypeAdded = () => {
    setShowModal(false);
    loadServiceTypes();
  };

  return (
    <>
      <div className="section-header">
        <h2>Llojet e Shërbimeve</h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          ➕ Shto Shërbim të Ri
        </button>
      </div>

      {isLoading ? (
        <div>Loading...</div>
      ) : serviceTypes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">✂️</div>
          <div className="empty-state-text">Nuk ka shërbime të regjistruara</div>
        </div>
      ) : (
        <div className="service-types-list">
          {serviceTypes.map((st) => (
            <div key={st.id} className="service-type-card">
              <div className="service-type-header">
                <div className="service-type-name">{st.name}</div>
                {st.price && (
                  <div className="service-type-price">{st.price} L</div>
                )}
              </div>
              <div className="service-type-duration">⏱️ {st.durationMinutes} minuta</div>
              {st.description && (
                <div className="service-type-description">{st.description}</div>
              )}
              <div className="service-type-actions">
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(st.id)}
                >
                  🗑️ Fshi
                </button>
                {st.isActive ? (
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleDeactivate(st.id)}
                  >
                    Deaktivizo
                  </button>
                ) : (
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => handleActivate(st.id)}
                  >
                    Aktivizo
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <ServiceTypeModal
          onClose={() => setShowModal(false)}
          onSuccess={handleServiceTypeAdded}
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

