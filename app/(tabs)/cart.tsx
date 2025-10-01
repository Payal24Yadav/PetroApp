import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useUser } from "../../context/UserContext";
import { useCart } from "../../context/CartContext";
import { Product } from "../../types";

export default function Cart() {
  const { user, loading } = useUser(); // ✅ now supports loading
  const router = useRouter();
  const { cart, removeFromCart, updateQuantity, totalPrice, clearCart } = useCart();

  const [checkoutVisible, setCheckoutVisible] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [landmark, setLandmark] = useState("");
  const [instructions, setInstructions] = useState("");
  const [paymentMode, setPaymentMode] = useState<"COD" | "ONLINE">("COD");

  const handleRemove = (index: number) => {
    removeFromCart(index);
    Alert.alert("Removed", "Item removed from cart!");
  };

  const handleQuantityChange = (index: number, delta: number) => {
    updateQuantity(index, delta);
  };

  const calculateDeliveryCharges = (amount: number) => {
    if (amount >= 50000) return amount * 0.02;
    if (amount >= 10000) return amount * 0.04;
    if (amount >= 1000) return amount * 0.06;
    return amount * 0.08;
  };

  const deliveryCharges = calculateDeliveryCharges(totalPrice);
  const totalAmountWithDelivery = totalPrice + deliveryCharges;

  const validateAndSubmit = async () => {
    if (loading) return Alert.alert("Please wait", "User data is loading...");

    if (!user || !user._id) {
      return Alert.alert("Login Required", "Please login before placing an order.");
    }

    if (!name.trim()) return Alert.alert("Valid   ation", "Please enter a name.");
    if (!phone.trim() || phone.trim().length < 10)
      return Alert.alert("Validation", "Please enter a valid 10-digit phone number.");
    if (!addressLine1.trim()) return Alert.alert("Validation", "Please enter address line 1.");
    if (!city.trim()) return Alert.alert("Validation", "Please enter city.");
    if (!pincode.trim() || pincode.trim().length < 5)
      return Alert.alert("Validation", "Please enter a valid pincode.");
    if (cart.length === 0) return Alert.alert("Cart empty", "Add products before placing an order.");

    const order = {
      userId: user._id,
      customer: { name, phone },
      address: { addressLine1, addressLine2, landmark, city, state, pincode },
      instructions,
      paymentMode,
      items: cart.map((item: Product) => ({
        productId: item._id,
        title: item.title,
        price: item.price,
        quantity: item.quantity || 1,
      })),
      amount: totalAmountWithDelivery,
      deliveryCharges,
      createdAt: new Date().toISOString(),
    };

    try {
      const response = await fetch("http://192.168.1.17:5000/api/orders/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Success", "Order placed successfully!");
        if (typeof clearCart === "function") clearCart();
        setCheckoutVisible(false);
        router.push({
          pathname: "/order-success",
          params: { name, amount: totalAmountWithDelivery, payment: paymentMode },
        });
      } else {
        Alert.alert("Error", data.message || "Something went wrong");
      }
    } catch (err) {
      console.error("Order submission error:", err);
      Alert.alert("Error", "Failed to place order. Please try again.");
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color="#2874f0" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Cart</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Cart list */}
      {cart.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Your cart is empty!</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={cart}
            keyExtractor={(item, index) => item._id ?? index.toString()}
            contentContainerStyle={{ paddingBottom: 220 }}
            renderItem={({ item, index }) => (
              <View style={styles.itemCard}>
                <Image
                  source={{
                    uri:
                      Array.isArray(item.images) && item.images.length > 0
                        ? typeof item.images[0] === "string"
                          ? item.images[0]
                          : item.images[0]?.url ?? ""
                        : "",
                  }}
                  style={styles.itemImage}
                  resizeMode="cover"
                />
                <View style={styles.itemDetails}>
                  <Text style={styles.itemTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text style={styles.itemPrice}>₹{item.price?.toLocaleString("en-IN")}</Text>
                  <View style={styles.quantityContainer}>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => handleQuantityChange(index, -1)}>
                      <Text style={styles.qtyText}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.qtyValue}>{item.quantity || 1}</Text>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => handleQuantityChange(index, 1)}>
                      <Text style={styles.qtyText}>+</Text>
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity style={styles.removeBtn} onPress={() => handleRemove(index)}>
                    <Text style={styles.removeText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />

          {/* Footer */}
          <View style={styles.footer}>
            <View>
              <Text style={styles.totalText}>Subtotal: ₹{totalPrice.toLocaleString("en-IN")}</Text>
              <Text style={styles.totalText}>Delivery: ₹{deliveryCharges.toLocaleString("en-IN")}</Text>
              <Text style={[styles.totalText, { fontWeight: "bold" }]}>
                Total: ₹{totalAmountWithDelivery.toLocaleString("en-IN")}
              </Text>
            </View>
            <TouchableOpacity style={styles.checkoutBtn} onPress={() => setCheckoutVisible(true)}>
              <Text style={styles.checkoutText}>Checkout</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Checkout Modal */}
      <Modal animationType="slide" visible={checkoutVisible} transparent={true}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.modalWrapper}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Shipping & Payment</Text>
              <Pressable onPress={() => setCheckoutVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
              {/* Form fields */}
              <Text style={styles.label}>Full name</Text>
              <TextInput style={styles.input} placeholder="John Doe" value={name} onChangeText={setName} />

              <Text style={styles.label}>Phone number</Text>
              <TextInput
                style={styles.input}
                placeholder="9876543210"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={t => setPhone(t.replace(/[^0-9]/g, ""))}
                maxLength={10}
              />

              <Text style={styles.label}>Address line 1</Text>
              <TextInput style={styles.input} placeholder="House / Building / Flat" value={addressLine1} onChangeText={setAddressLine1} />

              <Text style={styles.label}>Address line 2</Text>
              <TextInput style={styles.input} placeholder="Street / Area" value={addressLine2} onChangeText={setAddressLine2} />

              <View style={styles.row}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.label}>City</Text>
                  <TextInput style={styles.input} placeholder="City" value={city} onChangeText={setCity} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>State</Text>
                  <TextInput style={styles.input} placeholder="State" value={state} onChangeText={setState} />
                </View>
              </View>

              <View style={styles.row}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.label}>Pincode</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Pin code"
                    keyboardType="number-pad"
                    value={pincode}
                    onChangeText={t => setPincode(t.replace(/[^0-9]/g, ""))}
                    maxLength={6}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Landmark (optional)</Text>
                  <TextInput style={styles.input} placeholder="Near..." value={landmark} onChangeText={setLandmark} />
                </View>
              </View>

              <Text style={styles.label}>Delivery instructions (optional)</Text>
              <TextInput
                style={[styles.input, { height: 80 }]}
                placeholder="Any notes for delivery"
                value={instructions}
                onChangeText={setInstructions}
                multiline
              />

              <Text style={[styles.label, { marginTop: 8 }]}>Payment method</Text>
              <View style={styles.paymentRow}>
                <TouchableOpacity
                  style={[styles.paymentOption, paymentMode === "COD" ? styles.paymentSelected : undefined]}
                  onPress={() => setPaymentMode("COD")}
                >
                  <Text style={paymentMode === "COD" ? styles.paymentSelectedText : styles.paymentText}>Cash on Delivery</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.paymentOption, paymentMode === "ONLINE" ? styles.paymentSelected : undefined]}
                  onPress={() => setPaymentMode("ONLINE")}
                >
                  <Text style={paymentMode === "ONLINE" ? styles.paymentSelectedText : styles.paymentText}>Online Payment</Text>
                </TouchableOpacity>
              </View>

              {/* Order summary */}
              <View style={styles.orderSummary}>
                <Text style={styles.summaryText}>Items: {cart.length}</Text>
                <Text style={styles.summaryText}>Amount: ₹{totalPrice.toLocaleString("en-IN")}</Text>
                <Text style={styles.summaryText}>Delivery: ₹{deliveryCharges.toLocaleString("en-IN")}</Text>
                <Text style={styles.summaryText}>Total: ₹{totalAmountWithDelivery.toLocaleString("en-IN")}</Text>
              </View>

              <TouchableOpacity style={styles.confirmBtn} onPress={validateAndSubmit}>
                <Text style={styles.confirmText}>Place Order • ₹{totalAmountWithDelivery.toLocaleString("en-IN")}</Text>
              </TouchableOpacity>

              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f2f5" },
  header: {
    backgroundColor: "#2874f0",
    paddingTop: 50,
    paddingHorizontal: 15,
    paddingBottom: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { fontSize: 18, color: "#555" },
  itemCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginHorizontal: 12,
    marginVertical: 8,
    padding: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  itemImage: { width: 100, height: 100, borderRadius: 10 },
  itemDetails: { flex: 1, marginLeft: 12 },
  itemTitle: { fontSize: 16, fontWeight: "700", marginBottom: 6 },
  itemPrice: { fontSize: 14, color: "green", fontWeight: "700", marginBottom: 6 },
  quantityContainer: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#2874f0",
    justifyContent: "center",
    alignItems: "center",
  },
  qtyText: { color: "#fff", fontWeight: "700", fontSize: 18 },
  qtyValue: { marginHorizontal: 10, fontSize: 16 },
  removeBtn: { marginTop: 4 },
  removeText: { color: "red", fontSize: 14, fontWeight: "600" },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalText: { fontSize: 16 },
  checkoutBtn: {
    backgroundColor: "#2874f0",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  checkoutText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  modalWrapper: { flex: 1, justifyContent: "flex-end" },
  modalContainer: {
    height: "85%",
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 16,
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  modalTitle: { fontSize: 18, fontWeight: "700" },
  form: { padding: 16, paddingBottom: 40 },
  label: { fontSize: 13, color: "#333", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
    fontSize: 15,
    backgroundColor: "#fff",
  },
  row: { flexDirection: "row", alignItems: "center" },
  paymentRow: { flexDirection: "row", marginTop: 6 },
  paymentOption: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  paymentSelected: { borderColor: "#2874f0", backgroundColor: "#e9f0ff" },
  paymentText: { color: "#333" },
  paymentSelectedText: { color: "#2874f0", fontWeight: "700" },
  orderSummary: {
    marginTop: 8,
    flexDirection: "column",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fafafa",
  },
  summaryText: { fontWeight: "700", marginBottom: 4 },
  confirmBtn: {
    marginTop: 12,
    backgroundColor: "#2874f0",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  confirmText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
