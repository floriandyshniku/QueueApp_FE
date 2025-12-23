import { useState, type FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface LoginProps {
  onSwitchToRegister: () => void;
}

export default function Login({ onSwitchToRegister }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(username, password);
    } catch (err: any) {
      setError(err.message || 'Emri i përdoruesit ose fjalëkalimi është i gabuar');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>🔐 Kyçu</h1>
        <p className="subtitle">Hyr në llogarinë tënde</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Emri i përdoruesit ose Email:</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Fjalëkalimi:</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div style={{ color: 'var(--danger-color)', marginBottom: '20px' }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={isLoading}>
            {isLoading ? 'Duke u kyçur...' : 'Kyçu'}
          </button>
        </form>

        <div className="login-footer">
          <p>Nuk ke llogari? <a onClick={onSwitchToRegister}>Regjistrohu</a></p>
        </div>
      </div>
    </div>
  );
}

