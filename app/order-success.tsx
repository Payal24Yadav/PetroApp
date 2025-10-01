import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function OrderSuccess() {
  const router = useRouter();
  const { name, amount, payment } = useLocalSearchParams();

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: "https://cdn-icons-png.flaticon.com/512/845/845646.png" }}
        style={styles.icon}
      />
      <Text style={styles.title}>Order Placed Successfully 🎉</Text>
      <Text style={styles.subtitle}>
        Thank you {name || "Customer"}! Your order of ₹{amount} with{" "}
        {payment === "COD" ? "Cash on Delivery" : "Online Payment"} will be
        delivered soon.
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/")}
      >
        <Text style={styles.buttonText}>Continue Shopping</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20, backgroundColor: "#fff" },
  icon: { width: 120, height: 120, marginBottom: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 10, textAlign: "center" },
  subtitle: { fontSize: 16, color: "#555", textAlign: "center", marginBottom: 30 },
  button: { backgroundColor: "#2874f0", paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
