// context/CartContext.tsx
import React, { createContext, useContext, useState } from "react";
import { Product } from "../types";

type CartContextType = {
  cart: Product[];
  addToCart: (item: Product) => void;
  removeFromCart: (index: number) => void;
  updateQuantity: (index: number, delta: number) => void;
  totalPrice: number;
  clearCart: () => void;   // 👈 added
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Product[]>([]);

  const addToCart = (item: Product) => setCart([...cart, item]);

  const removeFromCart = (index: number) =>
    setCart(cart.filter((_, i) => i !== index));

  const updateQuantity = (index: number, delta: number) =>
    setCart((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, quantity: Math.max((item.quantity || 1) + delta, 1) }
          : item
      )
    );

  const clearCart = () => setCart([]); // 👈 clears all items

  const totalPrice = cart.reduce(
    (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        totalPrice,
        clearCart, // 👈 provided here
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
};
