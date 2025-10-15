// app/_layout.tsx

import { Stack, useFocusEffect } from "expo-router"; //  useFocusEffect import
import { UserProvider } from "../context/UserContext";
import { CartProvider } from "../context/CartContext";


export default function RootLayout() {
  return (
    <UserProvider>
      <CartProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </CartProvider>
    </UserProvider>
  );
}
