import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  Switch, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert 
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useUser } from "../context/UserContext"; // 👈 import user context

const NotificationSettings: React.FC = () => {
  const { user } = useUser(); // 👈 user context se user info
  const [orderUpdates, setOrderUpdates] = useState(true);
  const [promotions, setPromotions] = useState(false);
  const [appUpdates, setAppUpdates] = useState(true);
  const [reminders, setReminders] = useState(false);

  // Load saved settings
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const savedSettings = await AsyncStorage.getItem("notificationSettings");
        if (savedSettings) {
          const settings = JSON.parse(savedSettings);
          setOrderUpdates(settings.orderUpdates);
          setPromotions(settings.promotions);
          setAppUpdates(settings.appUpdates);
          setReminders(settings.reminders);
        }
      } catch (error) {
        console.log("Error loading settings:", error);
      }
    };
    loadSettings();
  }, []);

  // Save settings
  const saveSettings = async () => {
    try {
      const settings = { orderUpdates, promotions, appUpdates, reminders };
      await AsyncStorage.setItem("notificationSettings", JSON.stringify(settings));

      // ✅ Agar order updates ON hain to backend ko token bhejo
      if (orderUpdates && user?._id) {
        const token = await AsyncStorage.getItem("expoPushToken");
        if (token) {
          await axios.post("http://192.168.1.17:5000/api/notifications/token", {
            userId: user._id, // 👈 real logged-in user id
            token,
          });
        }
      }

      Alert.alert("Settings Saved", "Your notification preferences have been updated.");
    } catch (error) {
      console.log("Error saving settings:", error);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={styles.header}>Notification Settings</Text>
      <Text style={styles.description}>
        Control how and when you receive notifications from <Text style={styles.bold}>Petro Shop</Text>. 
        Toggle the switches below to customize your preferences.
      </Text>

      <View style={styles.option}>
        <Text style={styles.label}>Order Updates 🔔</Text>
        <Switch 
          value={orderUpdates} 
          onValueChange={setOrderUpdates} 
          trackColor={{ false: "#ccc", true: "#4ade80" }}
          thumbColor={orderUpdates ? "#16a34a" : "#f5f5f5"}
        />
      </View>

      <View style={styles.option}>
        <Text style={styles.label}>Promotions & Offers 🎉</Text>
        <Switch 
          value={promotions} 
          onValueChange={setPromotions} 
          trackColor={{ false: "#ccc", true: "#60a5fa" }}
          thumbColor={promotions ? "#2563eb" : "#f5f5f5"}
        />
      </View>

      <View style={styles.option}>
        <Text style={styles.label}>App Updates ⚡</Text>
        <Switch 
          value={appUpdates} 
          onValueChange={setAppUpdates} 
          trackColor={{ false: "#ccc", true: "#facc15" }}
          thumbColor={appUpdates ? "#eab308" : "#f5f5f5"}
        />
      </View>

      <View style={styles.option}>
        <Text style={styles.label}>Reminders & Alerts ⏰</Text>
        <Switch 
          value={reminders} 
          onValueChange={setReminders} 
          trackColor={{ false: "#ccc", true: "#f87171" }}
          thumbColor={reminders ? "#dc2626" : "#f5f5f5"}
        />
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={saveSettings}>
        <Text style={styles.saveText}>Save Preferences</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6", padding: 16 },
  header: { fontSize: 24, fontWeight: "700", marginBottom: 12, color: "#1f2937" },
  description: { fontSize: 16, color: "#4b5563", marginBottom: 24, lineHeight: 22 },
  bold: { fontWeight: "700", color: "#111827" },
  option: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    padding: 16, marginBottom: 12, backgroundColor: "#fff", borderRadius: 12,
    shadowColor: "#000", shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4, elevation: 2,
  },
  label: { fontSize: 16, color: "#111827", fontWeight: "500" },
  saveBtn: {
    marginTop: 20, backgroundColor: "#2563eb", paddingVertical: 14,
    borderRadius: 12, alignItems: "center",
  },
  saveText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});

export default NotificationSettings;
