import { useState, type FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface RegisterProps {
  onSwitchToLogin: () => void;
}

export default function Register({ onSwitchToLogin }: RegisterProps) {
  const [userType, setUserType] = useState<'business' | 'client'>('business');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register, registerClient } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (userType === 'client') {
        await registerClient({ username, email, password, phone: phone || undefined });
      } else {
        if (!businessName.trim()) {
          setError('Emri i biznesit është i detyrueshëm për bizneset');
          setIsLoading(false);
          return;
        }
        await register({
          username,
          email,
          password,
          role: 'Business',
          businessName,
          phone: phone || undefined,
        });
      }
    } catch (err: any) {
      setError(err.message || 'Gabim gjatë regjistrimit');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>📝 Regjistrohu</h1>
        <p className="subtitle">Krijo llogari të re</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Lloji i llogarisë:</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  name="userType"
                  value="business"
                  checked={userType === 'business'}
                  onChange={() => setUserType('business')}
                />
                <span>Biznes (Berberi)</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="userType"
                  value="client"
                  checked={userType === 'client'}
                  onChange={() => setUserType('client')}
                />
                <span>Klient</span>
              </label>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="regUsername">Emri i përdoruesit:</label>
            <input
              type="text"
              id="regUsername"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="regEmail">Email:</label>
            <input
              type="email"
              id="regEmail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="regPassword">Fjalëkalimi:</label>
            <input
              type="password"
              id="regPassword"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {userType === 'business' && (
            <div className="form-group">
              <label htmlFor="businessName">Emri i biznesit:</label>
              <input
                type="text"
                id="businessName"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Berberi i Arturit"
                required={userType === 'business'}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="phone">Telefoni (opsional):</label>
            <input
              type="text"
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+355 69 123 4567"
            />
          </div>

          {error && (
            <div style={{ color: 'var(--danger-color)', marginBottom: '20px' }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={isLoading}>
            {isLoading ? 'Duke u regjistruar...' : 'Regjistrohu'}
          </button>
        </form>

        <div className="login-footer">
          <p>Ke llogari? <a onClick={onSwitchToLogin}>Kyçu</a></p>
        </div>
      </div>
    </div>
  );
}

