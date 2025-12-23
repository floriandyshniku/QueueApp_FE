import { useState, useEffect, type FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { shopApi } from '../services/api';
import type { Shop } from '../types';
import Toast, { useToast } from './Toast';

export default function ShopsManagement() {
  const { user } = useAuth();
  const [shops, setShops] = useState<Shop[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingShop, setEditingShop] = useState<Shop | null>(null);
  const { toasts, showToast, removeToast } = useToast();

  // Form state
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (user) {
      loadShops();
    }
  }, [user]);

  const loadShops = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const fetchedShops = await shopApi.getShops(user.id);
      setShops(fetchedShops);
    } catch (err: any) {
      showToast(err.message || 'Gabim gjatë ngarkimit të dyqaneve', 'error');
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

    setIsCreating(true);
    try {
      await shopApi.createShop(user.id, {
        name: name.trim(),
        address: address.trim() || undefined,
        phone: phone.trim() || undefined,
      });
      showToast('Dyqani u shtua me sukses!', 'success');
      resetForm();
      setShowCreateForm(false);
      loadShops();
    } catch (err: any) {
      showToast(err.message || 'Gabim gjatë krijimit të dyqanit', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !editingShop || !name.trim()) {
      showToast('Emri është i detyrueshëm', 'error');
      return;
    }

    setIsCreating(true);
    try {
      await shopApi.updateShop(user.id, editingShop.id, {
        name: name.trim(),
        address: address.trim() || undefined,
        phone: phone.trim() || undefined,
      });
      showToast('Dyqani u përditësua me sukses!', 'success');
      resetForm();
      setEditingShop(null);
      loadShops();
    } catch (err: any) {
      showToast(err.message || 'Gabim gjatë përditësimit të dyqanit', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (shopId: number) => {
    if (!user) return;
    if (!confirm('Jeni të sigurt që dëshironi të fshini këtë dyqan?')) return;

    try {
      await shopApi.deleteShop(user.id, shopId);
      showToast('Dyqani u fshi me sukses!', 'success');
      loadShops();
    } catch (err: any) {
      showToast(err.message || 'Gabim gjatë fshirjes së dyqanit', 'error');
    }
  };

  const handleEdit = (shop: Shop) => {
    setEditingShop(shop);
    setName(shop.name);
    setAddress(shop.address || '');
    setPhone(shop.phone || '');
    setShowCreateForm(false);
  };

  const resetForm = () => {
    setName('');
    setAddress('');
    setPhone('');
    setEditingShop(null);
  };

  const cancelEdit = () => {
    resetForm();
    setShowCreateForm(false);
  };

  return (
    <div className="settings-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>🏪 Menaxhimi i Dyqaneve</h2>
        {!showCreateForm && !editingShop && (
          <button
            className="btn btn-primary"
            onClick={() => {
              resetForm();
              setShowCreateForm(true);
            }}
          >
            ➕ Shto Dyqan
          </button>
        )}
      </div>

      {/* Create/Edit Form */}
      {(showCreateForm || editingShop) && (
        <div className="form-card" style={{ marginBottom: '20px', padding: '20px', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
          <h3>{editingShop ? '✏️ Modifiko Dyqanin' : '➕ Shto Dyqan të Ri'}</h3>
          <form onSubmit={editingShop ? handleUpdate : handleCreate}>
            <div className="form-group">
              <label htmlFor="shopName">Emri i Dyqanit:</label>
              <input
                type="text"
                id="shopName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="P.sh. Berberi i Arturit - Dega 1"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="shopAddress">Adresa (Opsionale):</label>
              <input
                type="text"
                id="shopAddress"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="P.sh. Rruga Dëshmorët e Kombit, Tiranë"
              />
            </div>

            <div className="form-group">
              <label htmlFor="shopPhone">Telefoni (Opsionale):</label>
              <input
                type="text"
                id="shopPhone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="P.sh. +355 69 123 4567"
              />
            </div>

            <div className="form-group">
              <button type="submit" className="btn btn-primary" disabled={isCreating}>
                {isCreating ? 'Duke ruajtur...' : editingShop ? 'Ruaj Ndryshimet' : 'Shto Dyqanin'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={cancelEdit} style={{ marginLeft: '10px' }}>
                Anulo
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Shops List */}
      {isLoading ? (
        <div style={{ padding: '20px', textAlign: 'center' }}>Duke u ngarkuar...</div>
      ) : shops.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🏪</div>
          <div className="empty-state-text">Nuk keni asnjë dyqan</div>
        </div>
      ) : (
        <div className="list-container">
          {shops.map((shop) => (
            <div key={shop.id} className="list-item">
              <div className="list-item-content">
                <div>
                  <h4>{shop.name}</h4>
                  {shop.address && <p>📍 {shop.address}</p>}
                  {shop.phone && <p>📞 {shop.phone}</p>}
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleEdit(shop)}
                  >
                    ✏️ Modifiko
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(shop.id)}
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

