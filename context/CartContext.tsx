import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useUser } from "./UserContext";
import { Alert } from "react-native";

export type CartItem = {
  _id?: string;
  id: string | number;
  title: string;
  price: number | string;
  images: string[] | { url: string }[];
  quantity: number;
  variantId?: string;
  variant?: {
    _id: string;
    size?: string;
    price?: number | string;
    [key: string]: any;
  };
};

type CartContextType = {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (index: number) => void;
  updateQuantity: (
    productId: string,
    delta: number,
    variantId?: string
  ) => Promise<void>;
  clearCart: () => void;
  totalPrice: number;
  fetchCart: () => void;
  totalAmountWithDelivery: number;
  deliveryCharges: number;
};

const BASE_URL = "https://api.thepetroshop.com";

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
};

type QueuedAction = () => void;

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const { user, loading } = useUser();
  const token = user?.token;

  const [queue, setQueue] = useState<QueuedAction[]>([]);

  const processQueue = () => {
    if (token && queue.length > 0) {
      queue.forEach((action) => action());
      setQueue([]);
    }
  };

  const fetchCart = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${BASE_URL}/api/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const text = await res.text();
      let data: any = {};
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error("Non-JSON cart response:", text);
        return;
      }
      setCart(
        (data.items || []).map((i: any) => ({
          _id: i._id || i.product._id,
          id: i.product._id,
          title: i.product.title,
          price: i.product.price,
          images: i.product.images,
          quantity: i.quantity,
          variantId: i.variant?._id,
          variant: i.variant
            ? {
                _id: i.variant._id,
                name: i.variant.name,
                size: i.variant.size,
                price: Number(i.variant.price),
              }
            : undefined,
        }))
      );
    } catch (err) {
      console.error("Failed to fetch cart", err);
    }
  };

  useEffect(() => {
    if (!loading && token) {
      fetchCart();
      processQueue();
    }
  }, [loading, token]);

  const addToCart = async (item: CartItem) => {
    setCart((prev) => {
      const exist = prev.find(
        (i) => i.id === item.id && i.variant?._id === item.variant?._id
      );
      if (exist) {
        return prev.map((i) =>
          i.id === item.id && i.variant?._id === item.variant?._id
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        );
      } else {
        return [...prev, item];
      }
    });

    const action = async () => {
      try {
        console.log("🔵 Adding to cart on server:", item);

        const payload: any = {
          productId: item.id, // only product _id
          quantity: item.quantity,
        };
        if (item.variant?._id) payload.variantId = item.variant._id; // send variantId explicitly

        const res = await fetch(`${BASE_URL}/api/cart/add`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        const text = await res.text();
        console.log("🟠 /cart/add response text:", text);
        console.log("🟠 status:", res.status, "ok:", res.ok);

        let data: any = {};
        try {
          data = JSON.parse(text);
        } catch (e) {
          console.error("⚠️ Non-JSON response:", text);
          throw new Error("Server returned invalid response.");
        }

        if (!res.ok) {
          throw new Error(data?.message || "Failed to add item to cart");
        }

        fetchCart(); // refresh cart after successful addition
      } catch (err: any) {
        console.error("Failed to add to cart:", err);
        Alert.alert("Error", err.message || "Unable to add item to cart.");
      }
    };

    if (!token) {
      setQueue((prev) => [...prev, action]);
      return;
    }

    action();
  };

  const updateQuantity = async (productId: string, delta: number, variantId?: string | null) => {
  console.log("updateQuantity called:", { productId, delta, variantId });

  setCart((prev) => {
    const updated = prev.map((item) => {
      const sameProduct = item._id === productId || item.id === productId;
      const sameVariant =
        !variantId ||
        !item.variant?._id ||
        item.variant?._id === variantId;

      if (sameProduct && sameVariant) {
        const newQty = Math.max(1, (item.quantity ?? 1) + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    });

    const found = updated.some(
      (item) =>
        item._id === productId ||
        item.id === productId
    );

    if (!found) {
      console.warn("❌ Product/variant not in cart:", { productId, variantId });
      throw new Error("Product/variant not in cart");
    }

    return updated;
  });
};



  const removeFromCart = async (index: number) => {
    const item = cart[index];
    setCart((prev) => prev.filter((_, i) => i !== index));

    const action = async () => {
      if (!item.id || !token) return;
      try {
        const payload: any = { productId: item.id };
        if (item.variantId) payload.variantId = item.variantId; // include variant

        console.log("Deleting item from cart:", payload);

        const res = await fetch(`${BASE_URL}/api/cart/${item.id}`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        const text = await res.text();
        console.log("🟠 /cart delete response:", text, "status:", res.status);

        if (res.ok) fetchCart();
      } catch (err) {
        console.error("Failed to remove from cart", err);
      }
    };

    if (!token) {
      setQueue((prev) => [...prev, action]);
      return;
    }

    action();
  };

  const clearCart = async () => {
    const action = async () => {
      if (!token) return;
      try {
        await fetch(`${BASE_URL}/api/cart/clear`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        setCart([]);
      } catch (err) {
        console.error("Failed to clear cart", err);
      }
    };

    if (!token) {
      setQueue((prev) => [...prev, action]);
      return;
    }

    action();
  };

  const totalPrice = cart.reduce((acc, item) => {
    const price = Number(item.variant?.price ?? item.price ?? 0);
    return acc + price * (item.quantity ?? 0);
  }, 0);

  const deliveryCharges =
    !isNaN(totalPrice) && totalPrice > 1000 ? 0 : !isNaN(totalPrice) ? 50 : 0;
  const totalAmountWithDelivery = totalPrice + deliveryCharges;

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalPrice,
        fetchCart,
        totalAmountWithDelivery,
        deliveryCharges,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
// import { useUser } from "./UserContext";

// type CartItem = {
//   _id?: string;
//   id?: string | number;
//   title: string;
//   price: number;
//   images: string[] | { url: string }[];
//   quantity: number;
//   variantId?: string;
// };

// type CartContextType = {
//   cart: CartItem[];
//   addToCart: (item: CartItem) => void;
//   removeFromCart: (id: string) => void;
//   updateQuantity: (id: string, delta: number) => void;
//   clearCart: () => void;
//   totalPrice: number;
//   fetchCart: () => void;
// };

// const BASE_URL = "https://api.thepetroshop.com";

// const CartContext = createContext<CartContextType | undefined>(undefined);

// export const useCart = (): CartContextType => {
//   const context = useContext(CartContext);
//   if (!context) throw new Error("useCart must be used within CartProvider");
//   return context;
// };

// type QueuedAction = () => void;

// export const CartProvider = ({ children }: { children: ReactNode }) => {
//   const [cart, setCart] = useState<CartItem[]>([]);
//   const { user, loading } = useUser();
//   const token = user?.token;
//   const [queue, setQueue] = useState<QueuedAction[]>([]);

//   const fetchCart = async () => {
//     if (!token) return;
//     try {
//       const res = await fetch(`${BASE_URL}/api/cart`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();
//       setCart(
//         data.items.map((i: any) => ({
//           _id: i.product._id,
//           id: i.product._id,
//           title: i.product.title,
//           price: i.product.price,
//           images: i.product.images,
//           quantity: i.quantity,
//           variantId: i.product.variantId,
//         }))
//       );
//     } catch (err) {
//       console.error("Failed to fetch cart", err);
//     }
//   };

//   const processQueue = () => {
//     if (token && queue.length > 0) {
//       queue.forEach((action) => action());
//       setQueue([]);
//     }
//   };

//   useEffect(() => {
//     if (!loading && token) {
//       fetchCart().then(() => processQueue());
//     }
//   }, [loading, token]);

//   const addToCart = (item: CartItem) => {
//     const action = async () => {

//       const existingIndex = cart.findIndex((c) => c.id === item.id);
//       if (existingIndex !== -1) {
//         const updatedItem = { ...cart[existingIndex], quantity: cart[existingIndex].quantity + item.quantity };
//         await fetch(`${BASE_URL}/api/cart/${updatedItem._id}`, {
//           method: "PUT",
//           headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
//           body: JSON.stringify({ quantity: updatedItem.quantity }),
//         });
//       } else {
//         await fetch(`${BASE_URL}/api/cart/add`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
//           body: JSON.stringify({ productId: item.id, quantity: item.quantity }),
//         });
//       }
//       fetchCart();
//     };

//     if (!token) {
//       setQueue((prev) => [...prev, action]);
//       return;
//     }

//     action();
//   };

//   const updateQuantity = (id: string, delta: number) => {
//     const action = async () => {
//       const item = cart.find((c) => c.id === id);
//       if (!item) return;
//       const newQty = Math.max(item.quantity + delta, 1);
//       await fetch(`${BASE_URL}/api/cart/${item._id}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
//         body: JSON.stringify({ quantity: newQty }),
//       });
//       fetchCart();
//     };

//     if (!token) {
//       setQueue((prev) => [...prev, action]);
//       return;
//     }

//     action();
//   };

//   const removeFromCart = (id: string) => {
//     const action = async () => {
//       const item = cart.find((c) => c.id === id);
//       if (!item) return;
//       await fetch(`${BASE_URL}/api/cart/${item._id}`, {
//         method: "DELETE",
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       fetchCart();
//     };

//     if (!token) {
//       setQueue((prev) => [...prev, action]);
//       return;
//     }

//     action();
//   };

//   const clearCart = () => {
//     const action = async () => {
//       await fetch(`${BASE_URL}/api/cart/clear`, {
//         method: "DELETE",
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       setCart([]);
//     };

//     if (!token) {
//       setQueue((prev) => [...prev, action]);
//       return;
//     }

//     action();
//   };

//   const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

//   return (
//     <CartContext.Provider
//       value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, totalPrice, fetchCart }}
//     >
//       {children}
//     </CartContext.Provider>
//   );
// };
