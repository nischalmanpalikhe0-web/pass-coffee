import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const CART_KEY = "pass-coffee-cart";
const MAX_QUANTITY = 20;
const CartContext = createContext(null);

function readCart() {
  try {
    return JSON.parse(sessionStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    sessionStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((menuItem) => {
    setItems((current) => {
      const existing = current.find((item) => item.id === menuItem.id);
      if (existing) {
        return current.map((item) =>
          item.id === menuItem.id ? { ...item, quantity: Math.min(item.quantity + 1, MAX_QUANTITY) } : item
        );
      }
      const { id, name, price, imageUrl, imageAlt } = menuItem;
      return [...current, { id, name, price, imageUrl, imageAlt, quantity: 1 }];
    });
  }, []);

  const changeQuantity = useCallback((id, delta) => {
    setItems((current) =>
      current
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.min(item.quantity + delta, MAX_QUANTITY) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    return { items, total, count, addItem, changeQuantity, clear, maxQuantity: MAX_QUANTITY };
  }, [items, addItem, changeQuantity, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
