// app/_layout.tsx
import { Stack } from "expo-router";
import { UserProvider, useUser } from "../context/UserContext";
import { CartProvider } from "../context/CartContext";
import { useEffect } from "react";
import { registerForPushNotifications } from "./services/notifications";

function NotificationHandler() {
  const { user } = useUser();

  useEffect(() => {
    // ✅ Null & type check added
    if (user && user._id) {
      registerForPushNotifications(user._id);
    }
  }, [user]);

  return null; // effect-only component
}

export default function RootLayout() {
  return (
    <UserProvider>
      <CartProvider>
        <NotificationHandler /> {/* Notification registration */}
        <Stack screenOptions={{ headerShown: false }} />
      </CartProvider>
    </UserProvider>
  );
}
