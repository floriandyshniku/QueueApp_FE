import { useState, useEffect, type FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { employeeApi, shopApi } from '../services/api';
import type { Employee, Shop } from '../types';
import Toast, { useToast } from './Toast';

export default function EmployeesManagement() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const { toasts, showToast, removeToast } = useToast();

  // Form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [shopId, setShopId] = useState<number>(0);

  useEffect(() => {
    if (user) {
      loadShops();
      loadEmployees();
    }
  }, [user]);
  
  const loadShops = async () => {
    if (!user) return;
    try {
      const fetchedShops = await shopApi.getShops(user.id);
      setShops(fetchedShops);
      if (fetchedShops.length > 0 && !shopId) {
        setShopId(fetchedShops[0].id);
      }
    } catch (err: any) {
      showToast(err.message || 'Gabim gjatë ngarkimit të dyqaneve', 'error');
    }
  };

  const loadEmployees = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const fetchedEmployees = await employeeApi.getEmployees(user.id);
      setEmployees(fetchedEmployees);
    } catch (err: any) {
      showToast(err.message || 'Gabim gjatë ngarkimit të punonjësve', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !name.trim()) {
      showToast('Emri është i detyrueshëm', 'error');
      return;
    }
    
    if (!email.trim()) {
      showToast('Email është i detyrueshëm', 'error');
      return;
    }
    
    if (!password.trim() || password.length < 6) {
      showToast('Fjalëkalimi duhet të jetë të paktën 6 karaktere', 'error');
      return;
    }
    
    if (!shopId) {
      showToast('Ju lutem zgjidhni një dyqan', 'error');
      return;
    }

    setIsCreating(true);
    try {
      await employeeApi.createEmployee(user.id, {
        name: name.trim(),
        email: email.trim(),
        password: password,
        phone: phone.trim() || undefined,
        shopId: shopId,
      });
      showToast('Punonjësi u shtua me sukses!', 'success');
      resetForm();
      setShowCreateForm(false);
      loadEmployees();
    } catch (err: any) {
      showToast(err.message || 'Gabim gjatë krijimit të punonjësit', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !editingEmployee || !name.trim()) {
      showToast('Emri është i detyrueshëm', 'error');
      return;
    }

    setIsCreating(true);
    try {
      await employeeApi.updateEmployee(user.id, editingEmployee.id, {
        name: name.trim(),
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
      });
      showToast('Punonjësi u përditësua me sukses!', 'success');
      resetForm();
      setEditingEmployee(null);
      loadEmployees();
    } catch (err: any) {
      showToast(err.message || 'Gabim gjatë përditësimit të punonjësit', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (employeeId: number) => {
    if (!user) return;
    if (!confirm('Jeni të sigurt që dëshironi të fshini këtë punonjës?')) return;

    try {
      await employeeApi.deleteEmployee(user.id, employeeId);
      showToast('Punonjësi u fshi me sukses!', 'success');
      loadEmployees();
    } catch (err: any) {
      showToast(err.message || 'Gabim gjatë fshirjes së punonjësit', 'error');
    }
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setName(employee.name);
    setPhone(employee.phone || '');
    setEmail(employee.email || '');
    setShopId(employee.shopId);
    setShowCreateForm(false);
  };

  const resetForm = () => {
    setName('');
    setPhone('');
    setEmail('');
    setPassword('');
    setShopId(shops.length > 0 ? shops[0].id : 0);
    setEditingEmployee(null);
  };

  const cancelEdit = () => {
    resetForm();
    setShowCreateForm(false);
  };

  return (
    <div className="settings-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>👥 Menaxhimi i Punonjësve</h2>
        {!showCreateForm && !editingEmployee && (
          <button
            className="btn btn-primary"
            onClick={() => {
              resetForm();
              setShowCreateForm(true);
            }}
          >
            ➕ Shto Punonjës
          </button>
        )}
      </div>

      {/* Create/Edit Form */}
      {(showCreateForm || editingEmployee) && (
        <div className="form-card" style={{ marginBottom: '20px', padding: '20px', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
          <h3>{editingEmployee ? '✏️ Modifiko Punonjësin' : '➕ Shto Punonjës të Ri'}</h3>
          <form onSubmit={editingEmployee ? handleUpdate : handleCreate}>
            <div className="form-group">
              <label htmlFor="employeeName">Emri:</label>
              <input
                type="text"
                id="employeeName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="P.sh. Artur Hoxha"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="employeePhone">Telefoni (Opsionale):</label>
              <input
                type="text"
                id="employeePhone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="P.sh. +355 69 123 4567"
              />
            </div>

            <div className="form-group">
              <label htmlFor="employeeEmail">Email:</label>
              <input
                type="email"
                id="employeeEmail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="P.sh. artur@example.com"
                required={!editingEmployee}
                disabled={!!editingEmployee}
              />
              {editingEmployee && <span className="form-hint">Email nuk mund të ndryshohet</span>}
            </div>

            {!editingEmployee && (
              <div className="form-group">
                <label htmlFor="employeePassword">Fjalëkalimi:</label>
                <input
                  type="password"
                  id="employeePassword"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 karaktere"
                  required
                  minLength={6}
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="employeeShop">Dyqani:</label>
              {shops.length === 0 ? (
                <div style={{ padding: '10px', background: 'var(--warning-color)', color: 'white', borderRadius: '6px' }}>
                  Nuk ka dyqane. Ju lutem shtoni një dyqan fillimisht në tab-in "Dyqanet".
                </div>
              ) : (
                <select
                  id="employeeShop"
                  value={shopId}
                  onChange={(e) => setShopId(parseInt(e.target.value))}
                  required
                  disabled={!!editingEmployee}
                >
                  {shops.map(shop => (
                    <option key={shop.id} value={shop.id}>
                      {shop.name}
                    </option>
                  ))}
                </select>
              )}
              {editingEmployee && (
                <span className="form-hint">Dyqani nuk mund të ndryshohet pas krijimit</span>
              )}
            </div>

            <div className="form-group">
              <button type="submit" className="btn btn-primary" disabled={isCreating}>
                {isCreating ? 'Duke ruajtur...' : editingEmployee ? 'Ruaj Ndryshimet' : 'Shto Punonjësin'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={cancelEdit} style={{ marginLeft: '10px' }}>
                Anulo
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Employees List */}
      {isLoading ? (
        <div style={{ padding: '20px', textAlign: 'center' }}>Duke u ngarkuar...</div>
      ) : employees.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">👥</div>
          <div className="empty-state-text">Nuk keni asnjë punonjës</div>
        </div>
      ) : (
        <div className="list-container">
          {employees.map((employee) => (
            <div key={employee.id} className="list-item">
              <div className="list-item-content">
                <div>
                  <h4>{employee.name}</h4>
                  {employee.phone && <p>📞 {employee.phone}</p>}
                  {employee.email && <p>✉️ {employee.email}</p>}
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleEdit(employee)}
                  >
                    ✏️ Modifiko
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(employee.id)}
                  >
                    🗑️ Fshi
                  </button>
                </div>
              </div>
            </div>
          ))}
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
    </div>
  );
}

