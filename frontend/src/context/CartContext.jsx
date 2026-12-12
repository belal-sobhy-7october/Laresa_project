import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { endpoints } from '../api/axios';
import { priceInfo } from '../lib/format';
import { uploadImageUrl } from '../utils/imageUrls';

/**
 * Cart for everyone:
 *  - signed-in users use the server cart (/cart);
 *  - guests get a local cart (localStorage) that is moved to the server
 *    automatically right after they sign in.
 * Components only see the normalized `items` list.
 */
const CartContext = createContext(null);
const GUEST_KEY = 'laresa_guest_cart';
const MAX_QTY = 100;

const hasToken = () => !!localStorage.getItem('laresa_token');

function readGuest() {
  try {
    const list = JSON.parse(localStorage.getItem(GUEST_KEY) || '[]');
    return Array.isArray(list) ? list.filter((i) => i && i.productId && i.quantity > 0) : [];
  } catch {
    return [];
  }
}

function writeGuest(items) {
  if (items.length) localStorage.setItem(GUEST_KEY, JSON.stringify(items));
  else localStorage.removeItem(GUEST_KEY);
}

function normalizeServer(cart) {
  if (!cart) return [];
  return (cart.cartItems || []).map((it) => {
    const product = it.product && typeof it.product === 'object' ? it.product : null;
    return {
      key: it._id,
      itemId: it._id,
      productId: product?._id || it.product,
      title: product?.title || '',
      image: uploadImageUrl(product?.imageCover, 'products'),
      price: Number(it.price) || 0,
      quantity: it.quantity,
      maxQty: MAX_QTY,
      available: !!product,
    };
  });
}

function normalizeGuest(list) {
  return list.map((it) => ({
    key: `g-${it.productId}`,
    itemId: it.productId,
    productId: it.productId,
    title: it.title,
    image: it.image,
    price: Number(it.price) || 0,
    quantity: it.quantity,
    maxQty: Math.min(it.maxQty || MAX_QTY, MAX_QTY),
    available: true,
  }));
}

export function CartProvider({ children }) {
  const [serverCart, setServerCart] = useState(null);
  const [guest, setGuest] = useState(readGuest);
  const [loggedIn, setLoggedIn] = useState(hasToken);
  const [loading, setLoading] = useState(hasToken);
  const [justSynced, setJustSynced] = useState(false);
  const syncing = useRef(false);

  const fetchCart = useCallback(async () => {
    if (!hasToken()) {
      setServerCart(null);
      setLoading(false);
      return null;
    }
    setLoading(true);
    try {
      const { data } = await endpoints.cart.get();
      setServerCart(data.data);
      return data.data;
    } catch {
      setServerCart(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /** Push guest items into the server cart, then clear the local copy. */
  const syncGuestToServer = useCallback(async () => {
    const pending = readGuest();
    if (!pending.length || syncing.current) return false;
    syncing.current = true;
    try {
      for (const item of pending) {
        try {
          await endpoints.cart.add({ productId: item.productId, quantity: item.quantity });
        } catch {
          /* product may be gone or out of stock — skip it */
        }
      }
      writeGuest([]);
      setGuest([]);
      return true;
    } finally {
      syncing.current = false;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const onAuth = async () => {
      const token = hasToken();
      setLoggedIn(token);
      if (token) {
        setLoading(true);
        const moved = await syncGuestToServer();
        if (!cancelled && moved) setJustSynced(true);
        if (!cancelled) await fetchCart();
      } else {
        setServerCart(null);
        setGuest(readGuest());
        setLoading(false);
      }
    };
    onAuth();
    window.addEventListener('laresa-auth-changed', onAuth);
    window.addEventListener('storage', onAuth);
    return () => {
      cancelled = true;
      window.removeEventListener('laresa-auth-changed', onAuth);
      window.removeEventListener('storage', onAuth);
    };
  }, [fetchCart, syncGuestToServer]);

  const addToCart = useCallback(
    async (product, quantity = 1) => {
      const qty = Math.max(1, Number(quantity) || 1);
      if (hasToken()) {
        const { data } = await endpoints.cart.add({ productId: product._id, quantity: qty });
        setServerCart(data.data);
        return data.data;
      }
      const stock = Number(product.quantity);
      const maxQty = Number.isFinite(stock) && stock > 0 ? Math.min(stock, MAX_QTY) : MAX_QTY;
      setGuest((list) => {
        const existing = list.find((i) => i.productId === product._id);
        const next = existing
          ? list.map((i) =>
              i.productId === product._id ? { ...i, quantity: Math.min(i.quantity + qty, maxQty), maxQty } : i
            )
          : [
              ...list,
              {
                productId: product._id,
                title: product.title,
                image: uploadImageUrl(product.imageCover, 'products'),
                price: priceInfo(product).price,
                quantity: Math.min(qty, maxQty),
                maxQty,
              },
            ];
        writeGuest(next);
        return next;
      });
      return null;
    },
    []
  );

  const updateQuantity = useCallback(async (item, quantity) => {
    const qty = Math.max(1, Math.min(Number(quantity) || 1, item.maxQty || MAX_QTY));
    if (hasToken()) {
      const { data } = await endpoints.cart.updateItem(item.itemId, { quantity: qty });
      setServerCart(data.data);
      return;
    }
    setGuest((list) => {
      const next = list.map((i) => (i.productId === item.productId ? { ...i, quantity: qty } : i));
      writeGuest(next);
      return next;
    });
  }, []);

  const removeItem = useCallback(async (item) => {
    if (hasToken()) {
      const { data } = await endpoints.cart.removeItem(item.itemId);
      setServerCart(data.data);
      return;
    }
    setGuest((list) => {
      const next = list.filter((i) => i.productId !== item.productId);
      writeGuest(next);
      return next;
    });
  }, []);

  const clearCart = useCallback(async () => {
    if (hasToken()) {
      try {
        await endpoints.cart.clear();
      } catch {
        /* already empty */
      }
      setServerCart(null);
      return;
    }
    writeGuest([]);
    setGuest([]);
  }, []);

  const applyCoupon = useCallback(async (code) => {
    const { data } = await endpoints.cart.applyCoupon(code);
    setServerCart(data.data);
    return data.data;
  }, []);

  const value = useMemo(() => {
    const items = loggedIn ? normalizeServer(serverCart) : normalizeGuest(guest);
    const subtotal = loggedIn
      ? Number(serverCart?.totalCartPrice) || 0
      : items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const afterDiscount = loggedIn ? serverCart?.totalPriceAfterDiscount : undefined;
    const total = afterDiscount !== undefined && afterDiscount !== null ? Number(afterDiscount) : subtotal;
    return {
      cart: serverCart,
      cartId: serverCart?._id || null,
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      lines: items.length,
      subtotal,
      total,
      discount: Math.max(0, subtotal - total),
      loading,
      isGuest: !loggedIn,
      justSynced,
      ackSynced: () => setJustSynced(false),
      fetchCart,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
      applyCoupon,
    };
  }, [loggedIn, serverCart, guest, loading, justSynced, fetchCart, addToCart, updateQuantity, removeItem, clearCart, applyCoupon]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
