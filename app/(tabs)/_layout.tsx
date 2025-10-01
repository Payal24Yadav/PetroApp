
import React from "react";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false, // ✅ Hide top header
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = "home";

          if (route.name === "index") iconName = "home";
          else if (route.name === "cart") iconName = "cart";
          else if (route.name === "shop") iconName = "storefront";
          else if (route.name === "offers") iconName = "pricetags";
          else if (route.name === "wishlist") iconName = "heart";

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    />
  );
}
