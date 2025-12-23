import { useState, type FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { serviceTypeApi } from '../services/api';

interface ServiceTypeModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function ServiceTypeModal({ onClose, onSuccess }: ServiceTypeModalProps) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [durationMinutes, setDurationMinutes] = useState<number>(20);
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    setIsLoading(true);

    try {
      await serviceTypeApi.createServiceType(user.id, {
        name,
        durationMinutes,
        description: description || undefined,
        price: price ? parseFloat(price) : undefined,
      });
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Gabim gjatë shtimit të shërbimit');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <div className="modal-header">
          <h3>➕ Shto Shërbim të Ri</h3>
          <button className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="serviceName">Emri i shërbimit:</label>
            <input
              type="text"
              id="serviceName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="P.sh. Qethje, Qethje + Mjekër"
            />
          </div>

          <div className="form-group">
            <label htmlFor="durationMinutes">Kohëzgjatja (minuta):</label>
            <input
              type="number"
              id="durationMinutes"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(parseInt(e.target.value))}
              required
              min="1"
              placeholder="20"
            />
          </div>

          <div className="form-group">
            <label htmlFor="serviceDescription">Përshkrimi (opsional):</label>
            <textarea
              id="serviceDescription"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Përshkrim i shërbimit"
            />
          </div>

          <div className="form-group">
            <label htmlFor="servicePrice">Çmimi (opsional):</label>
            <input
              type="number"
              id="servicePrice"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="500"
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
            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? 'Duke shtuar...' : 'Shto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

