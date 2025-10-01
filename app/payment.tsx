// app/payment.tsx
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from "react-native";

export default function PaymentScreen() {
  const handlePaymentPress = () => {
    Alert.alert(
      "Payment",
      "This is a demo. Real payment integration will be added here.",
      [{ text: "OK" }]
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Payment & Checkout</Text>
      <Text style={styles.subtitle}>
        Complete your purchase securely. Choose a payment method below and follow the instructions.
      </Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Accepted Payment Methods:</Text>
        <Text style={styles.sectionText}>• Credit / Debit Card</Text>
        <Text style={styles.sectionText}>• UPI / QR Payment</Text>
        <Text style={styles.sectionText}>• Net Banking</Text>
        <Text style={styles.sectionText}>• Cash on Delivery (COD)</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Instructions:</Text>
        <Text style={styles.sectionText}>
          1. Select your preferred payment method.
        </Text>
        <Text style={styles.sectionText}>
          2. Enter the required payment details securely.
        </Text>
        <Text style={styles.sectionText}>
          3. Confirm your order to complete the transaction.
        </Text>
        <Text style={styles.sectionText}>
          4. You will receive a confirmation message after successful payment.
        </Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={handlePaymentPress}>
        <Text style={styles.buttonText}>Proceed to Payment</Text>
      </TouchableOpacity>

      <Text style={styles.note}>
        Note: This is a demo screen. Real payment gateway integration will be implemented in production.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#f0f4f8",
    justifyContent: "flex-start",
  },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 10, color: "#111" },
  subtitle: { fontSize: 14, color: "#6B7280", marginBottom: 20 },
  section: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  sectionTitle: { fontSize: 16, fontWeight: "600", marginBottom: 8, color: "#111" },
  sectionText: { fontSize: 14, color: "#374151", marginBottom: 4 },
  button: {
    backgroundColor: "#0A84FF",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  note: { marginTop: 15, fontSize: 12, color: "#6B7280", textAlign: "center" },
});
