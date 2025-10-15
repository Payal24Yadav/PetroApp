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
import { useCart } from "../../context/CartContext";
import { useUser } from "../../context/UserContext";
import { WebView } from "react-native-webview";
  
const BASE_URL = "https://api.thepetroshop.com";
const ORDER_API_URL = `${BASE_URL}/api/orders`;
const RAZORPAY_CREATE_URL = `${BASE_URL}/api/payments/create`;

export default function Cart() {
  // Tracks loading for each item by its ID
  const [loadingItems, setLoadingItems] = useState<{ [key: string]: boolean }>(
    {}
  );

  const router = useRouter();
  const { cart, removeFromCart, updateQuantity, totalPrice, clearCart } =
    useCart();
  const { user } = useUser();
  const token = user?.token || null;

  const [checkoutVisible, setCheckoutVisible] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [razorpayUrl, setRazorpayUrl] = useState<string | null>(null);

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [email, setEmail] = useState(user?.email || "");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [landmark, setLandmark] = useState("");
  const [instructions, setInstructions] = useState("");

  // In your Cart component:

  const calculateDeliveryCharges = (amount: number) => {
    if (amount >= 50000) return amount * 0.02;
    if (amount >= 10000) return amount * 0.04;
    if (amount >= 1000) return amount * 0.06;
    return amount * 0.08;
  };
  const deliveryCharges = Math.round(calculateDeliveryCharges(totalPrice ?? 0));
  const totalAmountWithDelivery =
    Number(totalPrice ?? 0) + Number(deliveryCharges);

  const submitOrder = async (orderId: string) => {
    Alert.alert("Success", "Payment confirmed and order placed!");
    clearCart();
    setCheckoutVisible(false);
    setRazorpayUrl(null);
    router.push({
      pathname: "/order-success",
      params: { orderId, amount: totalAmountWithDelivery, payment: "ONLINE" },
    });
  };

  const processOnlinePayment = async () => {
    if (!token) return Alert.alert("Error", "User not logged in");
    setIsProcessing(true);

    try {
      const itemsPayload = cart
        .filter((item) => item._id || item.id)
        .map((item) => {
          const price = Number(item.variant?.price ?? item.price ?? 0);
          const quantity = Number(item.quantity ?? 0);
          const subtotal = price * quantity;
          return {
            product: item._id || item.id,
            variantId: item.variant?._id || null,
            title: item.title,
            price,
            quantity,
            subtotal,
          };
        });

      console.log("Order payload items:", itemsPayload);

      const orderPayload = {
        customer: { name, phone, email },
        address: {
          recipientName: name,
          recipientPhone: phone,
          line1: addressLine1,
          line2: addressLine2,
          city,
          state,
          postalCode: pincode,
          country: "India",
        },
        shipping: deliveryCharges,
        total: Number(totalAmountWithDelivery) || 0,
        paymentMode: "ONLINE",
        items: itemsPayload,
        notes: { landmark, instructions },
      };

      console.log("Sending order payload:", orderPayload);

      const orderRes = await fetch(ORDER_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderPayload),
      });

      let orderData;
      try {
        orderData = await orderRes.json();
      } catch (e) {
        console.error("Invalid JSON response from order API", e);
        throw new Error("Server returned invalid response.");
      }

      console.log("Order API response:", orderData);

      if (!orderRes.ok || !orderData?.data) {
        throw new Error(orderData?.message || "Order creation failed");
      }

      const order = orderData.data;

      const rzpRes = await fetch(RAZORPAY_CREATE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderId: order._id }),
      });

      let rzpData;
      try {
        rzpData = await rzpRes.json();
      } catch (e) {
        console.error("Invalid JSON response from Razorpay API", e);
        throw new Error("Failed to initialize payment.");
      }

      console.log("Razorpay API response:", rzpData);

      if (!rzpData.success || !rzpData.rzpOrderId) {
        throw new Error("Failed to create Razorpay order");
      }

      const checkoutUrl = `https://api.razorpay.com/v1/checkout/embedded?key_id=${
        rzpData.key
      }&order_id=${rzpData.rzpOrderId}&amount=${rzpData.amount}&currency=${
        rzpData.currency
      }&name=PetroShop&description=Order Payment&prefill[name]=${encodeURIComponent(
        name
      )}&prefill[email]=${encodeURIComponent(
        email
      )}&prefill[contact]=${encodeURIComponent(phone)}`;

      setRazorpayUrl(checkoutUrl);
    } catch (err: any) {
      console.error("processOnlinePayment Error:", err);
      Alert.alert("Error", err.message || "Payment initialization failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  const validateAndSubmit = () => {
    if (!name.trim())
      return Alert.alert("Validation", "Please enter your name.");
    if (!phone.trim() || phone.trim().length < 10)
      return Alert.alert("Validation", "Enter valid phone number.");
    if (!addressLine1.trim())
      return Alert.alert("Validation", "Enter address line 1.");
    if (!city.trim()) return Alert.alert("Validation", "Enter city.");
    if (!pincode.trim() || pincode.trim().length < 5)
      return Alert.alert("Validation", "Enter valid pincode.");
    if (cart.length === 0)
      return Alert.alert("Cart empty", "Add products before checkout.");

    processOnlinePayment();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Cart ({cart.length})</Text>
        <View style={{ width: 28 }} />
      </View>

      {cart.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Your cart is empty! 🛒</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={cart}
            keyExtractor={(item, index) =>
              `${item._id || index}-${item.variant?._id || "default"}`
            }
            contentContainerStyle={{ paddingBottom: 220 }}
            renderItem={({ item, index }) => {
              const price = Number(item.variant?.price ?? item.price ?? 0);
              const subtotal = price * Number(item.quantity ?? 0);
              const itemId = item._id || index.toString();
              const loading = loadingItems[itemId] || false;

              // Use a function outside of renderItem for async update
              const handleUpdate = async (delta: number) => {
                const productId = String(item._id || item.id);
                const variantId = item.variant?._id; // undefined if no variant

                setLoadingItems((prev) => ({ ...prev, [itemId]: true }));
                try {
                  await updateQuantity(productId, delta, variantId);
                } catch (err: unknown) {
                  console.error("❌ Failed to update quantity:", err);
                  const message =
                    err instanceof Error
                      ? err.message
                      : String(err) || "Failed to update quantity.";
                  Alert.alert("Error", message);
                } finally {
                  setLoadingItems((prev) => ({ ...prev, [itemId]: false }));
                }
              };

              return (
                <View style={styles.itemCard}>
                  <Image
                    source={{
                      uri:
                        Array.isArray(item.images) && item.images.length > 0
                          ? typeof item.images[0] === "string"
                            ? item.images[0]
                            : item.images[0]?.url
                          : "https://via.placeholder.com/100",
                    }}
                    style={styles.itemImage}
                    resizeMode="cover"
                  />
                  <View style={styles.itemDetails}>
                    <View>
                      <Text style={styles.itemTitle} numberOfLines={2}>
                        {item.title}
                      </Text>
                      {item.variant && (
                        <Text
                          style={{ fontSize: 14, color: "#555", marginTop: 2 }}
                        >
                          {item.variant?.size}
                        </Text>
                      )}
                    </View>

                    <Text style={styles.itemPrice}>
                      ₹{subtotal.toLocaleString("en-IN")}
                    </Text>

                    <View style={styles.quantityContainer}>
                      <TouchableOpacity
                        style={[
                          styles.qtyBtn,
                          (item.quantity <= 1 || loading) && { opacity: 0.5 },
                        ]}
                        onPress={() => handleUpdate(-1)}
                        disabled={item.quantity <= 1 || loading}
                      >
                        <Text style={styles.qtyText}>-</Text>
                      </TouchableOpacity>

                      {loading ? (
                        <ActivityIndicator
                          size="small"
                          color="#000"
                          style={{ marginHorizontal: 8 }}
                        />
                      ) : (
                        <Text style={styles.qtyValue}>{item.quantity}</Text>
                      )}

                      <TouchableOpacity
                        style={[styles.qtyBtn, loading && { opacity: 0.5 }]}
                        onPress={() => handleUpdate(1)}
                        disabled={loading}
                      >
                        <Text style={styles.qtyText}>+</Text>
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      style={styles.removeBtn}
                      onPress={() => removeFromCart(index)}
                      disabled={loading}
                    >
                      <Text style={styles.removeText}>Remove</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }}
          />

          <View style={styles.footer}>
            <View style={styles.priceBox}>
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Subtotal</Text>
                <Text style={styles.subtotalValue}>
                  ₹{Number(totalPrice).toLocaleString("en-IN")}
                </Text>
              </View>
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Delivery</Text>
                <Text style={styles.deliveryValue}>
                  ₹{Number(deliveryCharges).toLocaleString("en-IN")}
                </Text>
              </View>
              <View style={styles.separator} />
              <View style={styles.priceRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>
                  ₹{Number(totalAmountWithDelivery).toLocaleString("en-IN")}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.checkoutBtn}
              onPress={() => setCheckoutVisible(true)}
              disabled={isProcessing}
            >
              <Text style={styles.checkoutText}>Checkout</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Checkout Modal */}
      <Modal animationType="slide" visible={checkoutVisible} transparent={true}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalWrapper}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Shipping & Payment</Text>
              <Pressable
                onPress={() => setCheckoutVisible(false)}
                disabled={isProcessing}
              >
                <Ionicons name="close" size={24} color="#333" />
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={styles.form}
              keyboardShouldPersistTaps="handled"
            >
              {/* Contact & Address Inputs */}
              <Text style={styles.sectionHeader}>Contact Information</Text>
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                value={name}
                onChangeText={setName}
              />
              <TextInput
                style={styles.input}
                placeholder="Phone"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={(t) => setPhone(t.replace(/[^0-9]/g, ""))}
                maxLength={10}
              />
              <TextInput
                style={styles.input}
                placeholder="Email"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />

              <Text style={styles.sectionHeader}>Shipping Address</Text>
              <TextInput
                style={styles.input}
                placeholder="Address line 1"
                value={addressLine1}
                onChangeText={setAddressLine1}
              />
              <TextInput
                style={styles.input}
                placeholder="Address line 2 (optional)"
                value={addressLine2}
                onChangeText={setAddressLine2}
              />
              <View style={styles.row}>
                <TextInput
                  style={[styles.input, { flex: 1, marginRight: 8 }]}
                  placeholder="City"
                  value={city}
                  onChangeText={setCity}
                />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="State"
                  value={state}
                  onChangeText={setState}
                />
              </View>
              <View style={styles.row}>
                <TextInput
                  style={[styles.input, { flex: 1, marginRight: 8 }]}
                  placeholder="Pincode"
                  keyboardType="number-pad"
                  value={pincode}
                  onChangeText={(t) => setPincode(t.replace(/[^0-9]/g, ""))}
                  maxLength={6}
                />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Landmark (optional)"
                  value={landmark}
                  onChangeText={setLandmark}
                />
              </View>
              <TextInput
                style={[styles.input, { height: 80 }]}
                placeholder="Delivery Instructions"
                value={instructions}
                onChangeText={setInstructions}
                multiline
              />

              <Text style={styles.sectionHeader}>Payment Method: Razorpay</Text>
              <Text style={styles.finalTotal}>
                Total Payable: ₹
                {Number(totalAmountWithDelivery).toLocaleString("en-IN")}
              </Text>

              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={validateAndSubmit}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.confirmText}>
                    Pay Now • ₹
                    {Number(totalAmountWithDelivery).toLocaleString("en-IN")}
                  </Text>
                )}
              </TouchableOpacity>
              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {razorpayUrl && (
        <Modal visible={true} animationType="slide">
          <View style={{ flex: 1 }}>
            <Pressable
              style={{ padding: 10, backgroundColor: "#eee" }}
              onPress={() => {
                setRazorpayUrl(null);
                setCheckoutVisible(false);
                Alert.alert("Payment cancelled", "You cancelled the payment.");
              }}
            >
              <Text style={{ textAlign: "center" }}>Cancel Payment</Text>
            </Pressable>

            <WebView
              source={{ uri: razorpayUrl }}
              style={{ flex: 1 }}
              javaScriptEnabled
              injectedJavaScript={`
          window.addEventListener('message', function(e) {
            window.ReactNativeWebView.postMessage(JSON.stringify(e.data));
          });
          true;
        `}
              onNavigationStateChange={(navState) => {
                console.log("LOG WebView navigation URL:", navState.url);
              }}
              onMessage={async (event) => {
                console.log(
                  "LOG WebView message event:",
                  event.nativeEvent.data
                );

                try {
                  const data = JSON.parse(event.nativeEvent.data);

                  // Razorpay emits payment_id, order_id, and signature
                  if (
                    data.razorpay_payment_id &&
                    data.razorpay_order_id &&
                    data.razorpay_signature
                  ) {
                    console.log(
                      "Payment captured, verifying with backend...",
                      data
                    );

                    // Call backend to verify payment
                    const res = await fetch(`${BASE_URL}/api/payments/verify`, {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                      },
                      body: JSON.stringify({
                        razorpay_order_id: data.razorpay_order_id,
                        razorpay_payment_id: data.razorpay_payment_id,
                        razorpay_signature: data.razorpay_signature,
                        orderId: data.notes?.orderId || "",
                      }),
                    });

                    const verifyData = await res.json();
                    console.log("Backend verify response:", verifyData);

                    if (verifyData.success) {
                      Alert.alert(
                        "Payment Success",
                        "Your payment was successful!"
                      );
                      submitOrder(data.notes?.orderId || "");
                      setRazorpayUrl(null);
                    } else {
                      Alert.alert(
                        "Payment verification failed",
                        verifyData.message || "Try again."
                      );
                    }
                  }
                } catch (err) {
                  console.error("Error in WebView onMessage:", err);
                }
              }}
            />
          </View>
        </Modal>
      )}
    </View>
  );
}

// Add your styles below
const styles = StyleSheet.create({
  // --- Global Container and Header ---
  container: { 
    flex: 1, 
    backgroundColor: "#F8F9FA" 
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 18,
    paddingHorizontal: 16,
    backgroundColor: "#10316B", 
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: { 
    color: "#fff", 
    fontSize: 20, 
    fontWeight: "700" 
  },
  emptyContainer: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center",
    padding: 20,
  },
  emptyText: { 
    fontSize: 18, 
    color: "#6C757D", 
    fontWeight: '500' 
  },

  // --- Cart Item Card ---
  itemCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 3,
  },
  itemImage: { 
    width: 90, 
    height: 90, 
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  itemDetails: { 
    flex: 1, 
    paddingLeft: 12, 
    justifyContent: "space-between" 
  },
  itemTitle: { 
    fontSize: 15, 
    fontWeight: "600",
    color: "#212529",
  },
  itemPrice: { 
    fontSize: 17, 
    fontWeight: "700", 
    color: "#007AFF", 
    marginTop: 4,
  },
  quantityContainer: { 
    flexDirection: "row", 
    alignItems: "center",
    backgroundColor: '#F1F3F5',
    borderRadius: 6,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DDE2E7',
  },
  qtyText: { 
    fontSize: 20, 
    fontWeight: '500', 
    color: "#10316B" 
  },
  qtyValue: { 
    marginHorizontal: 12, 
    fontSize: 16, 
    fontWeight: '600',
    color: "#212529"
  },
  removeBtn: { 
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  removeText: { 
    color: "#DC3545",
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },

  // --- Footer and Price Summary ---
  footer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderColor: "#E9ECEF",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: -5 },
    shadowRadius: 10,
    elevation: 10,
  },
  priceBox: {
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  priceLabel: { 
    fontSize: 15, 
    color: "#6C757D" 
  },
  subtotalValue: { 
    fontSize: 15, 
    color: "#6C757D" 
  },
  deliveryValue: { 
    fontSize: 15, 
    color: "#28A745",
    fontWeight: '500',
  },
  separator: { 
    height: 1, 
    backgroundColor: "#E9ECEF", 
    marginVertical: 8 
  },
  totalLabel: { 
    fontWeight: "700", 
    fontSize: 18,
    color: "#10316B"
  },
  totalValue: { 
    fontWeight: "700", 
    fontSize: 18,
    color: "#10316B"
  },
  checkoutBtn: {
    marginTop: 10,
    backgroundColor: "#007AFF",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    shadowColor: "#007AFF",
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  checkoutText: { 
    color: "#fff", 
    fontWeight: "700", 
    fontSize: 18 
  },

  // --- Checkout Modal ---
  modalWrapper: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  modalContainer: {
    flex: 0.9,
    backgroundColor: "#fff",
    borderTopLeftRadius: 20, 
    borderTopRightRadius: 20,
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: 'center',
    padding: 18,
    backgroundColor: '#F8F9FA',
    borderBottomWidth: 1,
    borderColor: "#E9ECEF",
  },
  modalTitle: { 
    fontSize: 20, 
    fontWeight: "700",
    color: "#10316B"
  },
  form: { 
    padding: 20, 
    paddingBottom: 80 
  },
  sectionHeader: {
    fontWeight: "700",
    fontSize: 17,
    marginTop: 20,
    marginBottom: 10,
    color: "#10316B"
  },
  input: {
    borderWidth: 1,
    borderColor: "#CED4DA",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    backgroundColor: "#FFFFFF",
    fontSize: 15,
  },
  row: { 
    flexDirection: "row",
    marginBottom: 3,
  },
  finalTotal: { 
    fontWeight: "700", 
    fontSize: 18, 
    marginVertical: 15, 
    color: "#DC3545" 
  },
  confirmBtn: {
    backgroundColor: "#DC3545",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    shadowColor: "#DC3545",
    shadowOpacity: 0.5,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
  },
  confirmText: { 
    color: "#fff", 
    fontWeight: "700", 
    fontSize: 18 
  },
});
