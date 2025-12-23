import { useState, useEffect, type FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { userApi } from '../services/api';
import Toast, { useToast } from './Toast';

export default function WorkingHoursSettings() {
  const { user } = useAuth();
  const [workingHoursStart, setWorkingHoursStart] = useState<number>(9);
  const [workingHoursEnd, setWorkingHoursEnd] = useState<number>(18);
  const [isLoading, setIsLoading] = useState(false);
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    if (user) {
      setWorkingHoursStart(user.workingHoursStart ?? 9);
      setWorkingHoursEnd(user.workingHoursEnd ?? 18);
    }
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      showToast('Ju nuk jeni të kyçur', 'error');
      return;
    }

    if (workingHoursStart >= workingHoursEnd) {
      showToast('Ora e hapjes duhet të jetë më e vogël se ora e mbylljes', 'error');
      return;
    }

    setIsLoading(true);
    try {
      await userApi.updateWorkingHours(user.id, {
        workingHoursStart,
        workingHoursEnd,
      });
      showToast('Orari i punës u përditësua me sukses!', 'success');
      
      // Update local user state
      if (user) {
        user.workingHoursStart = workingHoursStart;
        user.workingHoursEnd = workingHoursEnd;
      }
    } catch (err: any) {
      showToast(err.message || 'Gabim gjatë përditësimit të orarit', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const formatHour = (hour: number): string => {
    return `${hour.toString().padStart(2, '0')}:00`;
  };

  return (
    <div className="settings-section">
      <h2>⏰ Orari i Punës</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="workingHoursStart">Ora e Hapjes:</label>
          <input
            type="number"
            id="workingHoursStart"
            min="0"
            max="23"
            value={workingHoursStart}
            onChange={(e) => setWorkingHoursStart(parseInt(e.target.value) || 0)}
            required
          />
          <span className="form-hint">Ora aktuale: {formatHour(workingHoursStart)}</span>
        </div>

        <div className="form-group">
          <label htmlFor="workingHoursEnd">Ora e Mbylljes:</label>
          <input
            type="number"
            id="workingHoursEnd"
            min="0"
            max="23"
            value={workingHoursEnd}
            onChange={(e) => setWorkingHoursEnd(parseInt(e.target.value) || 0)}
            required
          />
          <span className="form-hint">Ora aktuale: {formatHour(workingHoursEnd)}</span>
        </div>

        <div className="form-group">
          <button type="submit" className="btn btn-primary" disabled={isLoading}>
            {isLoading ? 'Duke ruajtur...' : 'Ruaj Orarin'}
          </button>
        </div>
      </form>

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
    </div>
  );
}

