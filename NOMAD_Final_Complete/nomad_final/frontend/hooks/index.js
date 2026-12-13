// ============================================================================
// hooks/index.js — Tous les hooks React NOMAD
// Copie dans : src/hooks/index.js
// ============================================================================

import { useState, useEffect, useCallback, useRef } from 'react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

// ── Helper fetch avec token ───────────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('nomad_token');
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur serveur');
  return data;
}

// ============================================================================
// useAuth — Authentification
// ============================================================================
export function useAuth() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nomad_user') || 'null'); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = useCallback(async (email, password) => {
    setLoading(true); setError(null);
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('nomad_token', data.token);
      localStorage.setItem('nomad_user', JSON.stringify(data.user));
      setUser(data.user);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (name, email, password, country = 'CI') => {
    setLoading(true); setError(null);
    try {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, country }),
      });
      localStorage.setItem('nomad_token', data.token);
      localStorage.setItem('nomad_user', JSON.stringify(data.user));
      setUser(data.user);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('nomad_token');
    localStorage.removeItem('nomad_user');
    setUser(null);
  }, []);

  const forgotPassword = useCallback(async (email) => {
    return apiFetch('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }, []);

  const resetPassword = useCallback(async (token, password) => {
    return apiFetch('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password }),
    });
  }, []);

  return { user, loading, error, login, register, logout, forgotPassword, resetPassword, isAdmin: user?.role === 'ADMIN' };
}

// ============================================================================
// useCatalogue — Chargement du catalogue depuis l'API
// ============================================================================
export function useCatalogue() {
  const [catalogue, setCatalogue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiFetch('/catalogue')
      .then(data => setCatalogue(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Recherche dans le catalogue
  const search = useCallback((query) => {
    if (!query) return catalogue;
    const q = query.toLowerCase();
    return catalogue.map(cat => ({
      ...cat,
      subcategories: cat.subcategories?.map(sub => ({
        ...sub,
        products: sub.products?.filter(p => p.name.toLowerCase().includes(q)),
      })).filter(sub => sub.products?.length > 0),
    })).filter(cat => cat.subcategories?.length > 0);
  }, [catalogue]);

  // Tous les produits à plat
  const allProducts = catalogue.flatMap(cat =>
    cat.subcategories?.flatMap(sub => sub.products || []) || []
  );

  return { catalogue, loading, error, search, allProducts };
}

// ============================================================================
// useConfiguration — Sauvegarde / chargement de la config personnalisation
// ============================================================================
export function useConfiguration(productId) {
  const [config, setConfig] = useState({
    color: '#1a1a2e',
    technique: 'sublimation',
    techniqueId: null,
    customImageUrl: null,
    customImage: null, // base64 local
    positionX: 0,
    positionY: 0,
    logoSize: 0.55,
    textLayers: [],
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [configId, setConfigId] = useState(null);

  const update = useCallback((patch) => {
    setConfig(prev => ({ ...prev, ...patch }));
    setSaved(false);
  }, []);

  const save = useCallback(async () => {
    if (!productId) return;
    setSaving(true);
    try {
      const body = {
        productId,
        techniqueId: config.techniqueId,
        color: config.color,
        customImageUrl: config.customImageUrl,
        positionX: config.positionX,
        positionY: config.positionY,
        logoSize: config.logoSize,
        textLayers: config.textLayers,
      };

      let data;
      if (configId) {
        data = await apiFetch(`/configurations/${configId}`, { method: 'PUT', body: JSON.stringify(body) });
      } else {
        data = await apiFetch('/configurations', { method: 'POST', body: JSON.stringify(body) });
        setConfigId(data.id);
      }
      setSaved(true);
      return data;
    } catch (err) {
      console.error('Save config error:', err);
      throw err;
    } finally {
      setSaving(false);
    }
  }, [config, configId, productId]);

  const load = useCallback(async (id) => {
    try {
      const data = await apiFetch(`/configurations/${id}`);
      setConfig({
        color: data.color,
        technique: data.technique?.name?.toLowerCase() || 'sublimation',
        techniqueId: data.techniqueId,
        customImageUrl: data.customImageUrl,
        customImage: data.customImageUrl,
        positionX: data.positionX,
        positionY: data.positionY,
        logoSize: data.logoSize,
        textLayers: data.textLayers || [],
      });
      setConfigId(id);
    } catch (err) {
      console.error('Load config error:', err);
    }
  }, []);

  return { config, update, save, load, saving, saved, configId };
}

// ============================================================================
// useUpload — Upload image vers Cloudinary via l'API
// ============================================================================
export function useUpload() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const uploadImage = useCallback(async (file) => {
    setUploading(true); setError(null);
    try {
      const token = localStorage.getItem('nomad_token');
      const formData = new FormData();
      formData.append('image', file);

      const res = await fetch(`${API_URL}/upload/logo`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload échoué');
      return data; // { url, publicId, width, height }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setUploading(false);
    }
  }, []);

  const uploadBase64 = useCallback(async (base64) => {
    // Convertir base64 en File puis uploader
    const res = await fetch(base64);
    const blob = await res.blob();
    const file = new File([blob], 'logo.png', { type: blob.type });
    return uploadImage(file);
  }, [uploadImage]);

  return { uploadImage, uploadBase64, uploading, error };
}

// ============================================================================
// useOrders — Commandes de l'utilisateur
// ============================================================================
export function useOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const data = await apiFetch(`/orders?page=${page}&limit=10`);
      setOrders(data.orders || []);
      return data;
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const cancelOrder = useCallback(async (orderId) => {
    await apiFetch(`/orders/${orderId}/cancel`, { method: 'PATCH' });
    fetchOrders();
  }, [fetchOrders]);

  return { orders, loading, error, fetchOrders, cancelOrder };
}

// ============================================================================
// usePayment — Paiement Stripe + CinetPay
// ============================================================================
export function usePayment() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState([]);

  // Charger les méthodes selon le pays
  const loadMethods = useCallback(async (country = 'CI') => {
    try {
      const data = await apiFetch(`/payment/methods?country=${country}`);
      setPaymentMethods(data.methods || []);
    } catch (err) {
      console.error('Load methods error:', err);
    }
  }, []);

  // Créer une commande
  const createOrder = useCallback(async (items, currency, shippingAddress) => {
    return apiFetch('/orders', {
      method: 'POST',
      body: JSON.stringify({ items, currency, shippingAddress }),
    });
  }, []);

  // Payer par Stripe
  const payWithStripe = useCallback(async (orderId, stripe, elements, CardElement) => {
    setLoading(true); setError(null);
    try {
      const { clientSecret } = await apiFetch('/payment/stripe/create-intent', {
        method: 'POST',
        body: JSON.stringify({ orderId }),
      });

      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card: elements.getElement(CardElement) },
      });

      if (result.error) throw new Error(result.error.message);
      return result.paymentIntent;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Payer par CinetPay (Wave, Orange Money, MTN...)
  const payWithCinetPay = useCallback(async (orderId) => {
    setLoading(true); setError(null);
    try {
      const data = await apiFetch('/payment/cinetpay/init', {
        method: 'POST',
        body: JSON.stringify({ orderId }),
      });
      // Rediriger vers la page de paiement CinetPay
      window.location.href = data.paymentUrl;
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Vérifier statut CinetPay (après retour)
  const verifyCinetPay = useCallback(async (transactionId) => {
    return apiFetch(`/payment/cinetpay/verify/${transactionId}`);
  }, []);

  return {
    loading, error, paymentMethods, loadMethods,
    createOrder, payWithStripe, payWithCinetPay, verifyCinetPay,
  };
}

// ============================================================================
// useCurrency — Détection devise selon le pays
// ============================================================================
export function useCurrency() {
  const [currency, setCurrency] = useState('XOF');
  const [country, setCountry] = useState('CI');

  useEffect(() => {
    // Détecter le pays via l'IP (optionnel)
    fetch('https://ipapi.co/json/')
      .then(r => r.json())
      .then(data => {
        const euroZone = ['FR', 'DE', 'ES', 'IT', 'BE', 'NL', 'PT', 'LU'];
        const c = data.country_code || 'CI';
        setCountry(c);
        setCurrency(euroZone.includes(c) ? 'EUR' : 'XOF');
      })
      .catch(() => {
        // Fallback XOF
        setCountry('CI');
        setCurrency('XOF');
      });
  }, []);

  const format = useCallback((amount) => {
    // amount en centimes
    const value = amount / 100;
    if (currency === 'EUR') return `${value.toFixed(2)} €`;
    return `${Math.round(value).toLocaleString('fr-FR')} FCFA`;
  }, [currency]);

  const convert = useCallback((amountXOF) => {
    if (currency === 'EUR') return Math.round(amountXOF * 0.00152);
    return amountXOF;
  }, [currency]);

  return { currency, country, format, convert, setCurrency };
}

// ============================================================================
// useTechniques — Chargement des techniques
// ============================================================================
export function useTechniques() {
  const [techniques, setTechniques] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/techniques')
      .then(data => setTechniques(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return { techniques, loading };
}
