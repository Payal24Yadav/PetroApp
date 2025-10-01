import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  Text,
  StyleSheet,
  FlatList,
  View,
  ActivityIndicator,
} from "react-native";
import axios from "axios";
import { useUser } from "../context/UserContext";

// Backend URL
const API_URL = "http://192.168.1.17:5000/api/orders";

export default function OrdersScreen() {
  const { user, loading: userLoading } = useUser();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userLoading && user?._id) {
      const fetchOrders = async () => {
        try {
          const res = await axios.get(`${API_URL}/user/${user._id}`);
          setOrders(res.data);
        } catch (error) {
          console.error("Error fetching orders:", error);
        } finally {
          setLoading(false);
        }
      };

      fetchOrders();
    } else if (!userLoading && !user?._id) {
      setLoading(false);
    }
  }, [user, userLoading]);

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
        <Text style={styles.noOrdersText}>You haven't placed any orders yet.</Text>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ paddingBottom: 30 }}
          renderItem={({ item }) => (
            <View style={styles.orderCard}>
              <View style={styles.orderHeader}>
                <Text style={styles.orderId}>#{item._id}</Text>
                <Text style={styles.paymentMode}>{item.paymentMode}</Text>
              </View>
              <Text style={styles.customerName}>{item.customer.name}</Text>
              <Text style={styles.phone}>{item.customer.phone}</Text>
              <View style={styles.amountRow}>
                <Text style={styles.amountLabel}>Total Amount:</Text>
                <Text style={styles.amountValue}>₹{item.amount.toLocaleString("en-IN")}</Text>
              </View>
              <Text style={styles.date}>Ordered: {new Date(item.createdAt).toLocaleDateString()}</Text>
              <Text style={styles.items}>Items: {item.items.length}</Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loaderContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f5f5f5" },
  container: { flex: 1, padding: 16, backgroundColor: "#f5f5f5" },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 16, textAlign: "center", color: "#2874f0" },
  noOrdersText: { fontSize: 16, color: "#555", textAlign: "center", marginTop: 20 },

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
  orderHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  orderId: { fontWeight: "700", fontSize: 14, color: "#333" },
  paymentMode: { fontWeight: "600", fontSize: 12, color: "#2874f0" },

  customerName: { fontSize: 16, fontWeight: "600", color: "#333", marginBottom: 2 },
  phone: { fontSize: 14, color: "#666", marginBottom: 8 },

  amountRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  amountLabel: { fontSize: 14, fontWeight: "600", color: "#333" },
  amountValue: { fontSize: 14, fontWeight: "700", color: "green" },

  date: { fontSize: 12, color: "#999", marginBottom: 4 },
  items: { fontSize: 13, color: "#555", fontWeight: "500" },
});
