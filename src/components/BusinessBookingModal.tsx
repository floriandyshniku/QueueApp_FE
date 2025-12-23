import { useState, type FormEvent, useEffect } from 'react';
import { bookingApi, serviceTypeApi } from '../services/api';
import type { ServiceType } from '../types';

interface BusinessBookingModalProps {
  businessId: number;
  clientId: number;
  businessName: string;
  employeeId?: number; // Optional employee ID
  onClose: () => void;
  onSuccess: () => void;
}

export default function BusinessBookingModal({
  businessId,
  clientId,
  businessName,
  employeeId,
  onClose,
  onSuccess,
}: BusinessBookingModalProps) {
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [selectedServiceTypeId, setSelectedServiceTypeId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingServices, setIsLoadingServices] = useState(true);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadServiceTypes();
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    setSelectedDate(today);
  }, [businessId]);

  useEffect(() => {
    if (selectedDate) {
      loadAvailableSlots();
    }
  }, [selectedDate, businessId, employeeId]);

  const loadServiceTypes = async () => {
    setIsLoadingServices(true);
    try {
      const services = await serviceTypeApi.getServiceTypes(businessId);
      setServiceTypes(services);
      if (services.length > 0) {
        setSelectedServiceTypeId(services[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Gabim gjatë ngarkimit të shërbimeve');
    } finally {
      setIsLoadingServices(false);
    }
  };

  const loadAvailableSlots = async () => {
    if (!selectedDate) return;
    setIsLoadingSlots(true);
    try {
      const result = await bookingApi.getAvailableSlots(businessId, selectedDate, employeeId);
      setAvailableSlots(result.slots);
      // Auto-select first available slot if available
      if (result.slots.length > 0 && !selectedTime) {
        const firstSlot = new Date(result.slots[0]);
        setSelectedTime(firstSlot.toTimeString().slice(0, 5)); // HH:mm format
      }
    } catch (err: any) {
      console.error('Error loading available slots:', err);
      setAvailableSlots([]);
    } finally {
      setIsLoadingSlots(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedServiceTypeId) {
      setError('Ju lutem zgjidhni një shërbim');
      return;
    }
    if (!selectedDate || !selectedTime) {
      setError('Ju lutem zgjidhni datën dhe orën');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      const selectedService = serviceTypes.find(st => st.id === selectedServiceTypeId);
      const bookingDescription = description.trim() || `${businessName} - ${selectedService?.name || 'Rezervim'}`;
      
      // Combine date and time into ISO string
      const requestedDateTime = new Date(`${selectedDate}T${selectedTime}:00`);
      
      await bookingApi.addBooking(businessId, {
        description: bookingDescription,
        serviceTypeId: selectedServiceTypeId,
        clientId: clientId,
        requestedDate: requestedDateTime.toISOString(),
        employeeId: employeeId,
      });
      
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Gabim gjatë rezervimit');
    } finally {
      setIsLoading(false);
    }
  };

  const formatSlotTime = (slot: string) => {
    const date = new Date(slot);
    return date.toLocaleTimeString('sq-AL', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <div className="modal-header">
          <h3>📅 Rezervo Orar - {businessName}</h3>
          <button className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          {isLoadingServices ? (
            <div style={{ padding: '20px', textAlign: 'center' }}>Duke u ngarkuar shërbimet...</div>
          ) : serviceTypes.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              Ky biznes nuk ka shërbime të disponueshme
            </div>
          ) : (
            <>
              <div className="form-group">
                <label htmlFor="serviceType">Shërbimi:</label>
                <select
                  id="serviceType"
                  value={selectedServiceTypeId}
                  onChange={(e) => setSelectedServiceTypeId(e.target.value)}
                  required
                >
                  {serviceTypes.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} - {st.durationMinutes} min {st.price ? `(${st.price} L)` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="date">Data:</label>
                <input
                  type="date"
                  id="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="time">Ora e disponueshme:</label>
                {isLoadingSlots ? (
                  <div style={{ padding: '10px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    Duke u ngarkuar oraret e disponueshme...
                  </div>
                ) : availableSlots.length === 0 ? (
                  <div style={{ padding: '10px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    Nuk ka orar të disponueshëm për këtë datë
                  </div>
                ) : (
                  <select
                    id="time"
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    required
                  >
                    <option value="">Zgjidhni orën</option>
                    {availableSlots.map((slot, index) => {
                      const slotDate = new Date(slot);
                      const timeString = slotDate.toTimeString().slice(0, 5);
                      return (
                        <option key={index} value={timeString}>
                          {formatSlotTime(slot)}
                        </option>
                      );
                    })}
                  </select>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="description">Përshkrimi (opsional):</label>
                <input
                  type="text"
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="P.sh. Rezervim për klientin Artur"
                />
              </div>

              {error && (
                <div style={{ color: 'var(--danger-color)', marginBottom: '20px' }}>
                  {error}
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={onClose}>
                  Anulo
                </button>
                <button type="submit" className="btn btn-primary" disabled={isLoading || !selectedServiceTypeId || !selectedDate || !selectedTime}>
                  {isLoading ? 'Duke rezervuar...' : 'Rezervo'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

