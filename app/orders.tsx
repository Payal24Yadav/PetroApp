import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  Text,
  StyleSheet,
  FlatList,
  View,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from "react-native";
import axios from "axios";
import { useUser } from "../context/UserContext";

const API_URL = "https://api.thepetroshop.com/api/orders";

export default function OrdersScreen() {
  const { user, loading: userLoading } = useUser();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  //  Fetch orders for the logged-in user
  useEffect(() => {
    const fetchOrders = async () => {
      if (!userLoading && user?._id && user?.token) {
        try {
          console.log("Fetching orders for user:", user._id);

          const res = await axios.get(`${API_URL}/me`, {
            headers: { Authorization: `Bearer ${user.token}` },
          });

          console.log("Orders fetched successfully:", res.data);
          setOrders(res.data?.data || res.data || []);
        } catch (error: any) {
          console.error(
            "Error fetching orders:",
            error.response?.data || error.message
          );
        } finally {
          setLoading(false);
        }
      } else if (!userLoading && !user?._id) {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, userLoading]);

  //  Cancel an order (only if pending)
  const cancelOrder = async (orderId: string) => {
    Alert.alert(
      "Confirm Cancel",
      "Are you sure you want to cancel this order?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes",
          onPress: async () => {
            try {
              const res = await axios.patch(
                `${API_URL}/${orderId}/cancel`,
                {},
                {
                  headers: { Authorization: `Bearer ${user?.token}` },
                }
              );
              console.log("Order cancelled:", res.data);
              Alert.alert("Order cancelled successfully!");
              setOrders((prev) =>
                prev.map((o) =>
                  o._id === orderId ? { ...o, status: "cancelled" } : o
                )
              );
            } catch (err: any) {
              console.error(
                "Error cancelling order:",
                err.response?.data || err.message
              );
              Alert.alert("Failed to cancel order.");
            }
          },
        },
      ]
    );
  };

  //  Loader while fetching
  if (loading || userLoading) {
    return (
      <SafeAreaView style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#2874f0" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>My Orders</Text>

      {orders.length === 0 ? (
        <Text style={styles.noOrdersText}>
          You haven't placed any orders yet.
        </Text>
      ) : (
        <FlatList
          data={orders.filter((order) => order.status !== "pending")} // 🔹 filter out pending orders
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ paddingBottom: 30 }}
          renderItem={({ item }) => (
            <View style={styles.orderCard}>
              <View style={styles.orderHeader}>
                <Text style={styles.orderId}>#{item._id}</Text>

                <Text
                  style={[
                    styles.statusText,
                    {
                      color:
                        item.status === "cancelled"
                          ? "red"
                          : item.status === "processing"
                          ? "orange"
                          : "green",
                    },
                  ]}
                >
                  {item.status?.toUpperCase() || "UNKNOWN"}
                </Text>
              </View>

              <Text style={styles.customerName}>
                {item.customer?.name || "N/A"}
              </Text>
              <Text style={styles.phone}>{item.customer?.phone || "N/A"}</Text>

              <View style={styles.amountRow}>
                <Text style={styles.amountLabel}>Total Amount:</Text>
                <Text style={styles.amountValue}>
                  ₹{item.total?.toLocaleString("en-IN") || "0"}
                </Text>
              </View>

              <Text style={styles.date}>
                Ordered:{" "}
                {item.createdAt
                  ? new Date(item.createdAt).toLocaleDateString()
                  : "N/A"}
              </Text>

              <Text style={styles.items}>Items: {item.items?.length || 0}</Text>

              <Text
                style={[
                  styles.paymentMode,
                  {
                    color:
                      item.paymentDetails?.status === "success"
                        ? "green"
                        : item.paymentDetails?.status === "failed"
                        ? "red"
                        : item.paymentDetails?.status === "pending"
                        ? "orange"
                        : "gray", // default
                  },
                ]}
              >
                Payment: {item.paymentDetails?.mode || "N/A"} -{" "}
                {item.paymentDetails?.status || "N/A"}
              </Text>

              <Text style={styles.address}>
                Address:{" "}
                {item.address
                  ? `${item.address.city || ""}, ${item.address.state || ""}`
                  : "N/A"}
              </Text>

              {/* Show Cancel Button only if status is "processing" */}
              {item.status === "processing" && (
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => cancelOrder(item._id)}
                >
                  <Text style={styles.cancelText}>Cancel Order</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 16,
    textAlign: "center",
    color: "#2874f0",
  },
  noOrdersText: {
    fontSize: 16,
    color: "#555",
    textAlign: "center",
    marginTop: 20,
  },
  orderCard: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 18,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
    borderLeftWidth: 5,
    borderLeftColor: "#2874f0",
  },
  orderHeader: {
    flexDirection: "column",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  orderId: { fontWeight: "700", fontSize: 14, color: "#333" },
  statusText: {
    fontWeight: "700",
    fontSize: 12,
  },
  customerName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 2,
  },
  phone: { fontSize: 14, color: "#666", marginBottom: 8 },
  amountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  amountLabel: { fontSize: 14, fontWeight: "600", color: "#333" },
  amountValue: { fontSize: 14, fontWeight: "700", color: "green" },
  date: { fontSize: 12, color: "#999", marginBottom: 4 },
  items: { fontSize: 13, color: "#555", fontWeight: "500" },
  paymentMode: { fontSize: 13, color: "#000000ff", marginBottom: 4 },
  address: { fontSize: 12, color: "#666", marginBottom: 8 },
  cancelButton: {
    marginTop: 8,
    backgroundColor: "#ff4444",
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: "center",
  },
  cancelText: { color: "white", fontWeight: "600" },
});
