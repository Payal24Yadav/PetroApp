// app/(tabs)/account.tsx
import { useRouter } from "expo-router";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useUser } from "../../context/UserContext";

export default function AccountScreen() {
  const { user, logout } = useUser();
  const router = useRouter();

  const isLoggedIn = !!user;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <Image
            source={{
              uri: user?.avatar || "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
            }}
            style={styles.avatar}
          />
          {/* {console.log("user",user)} */}
          <View style={{ flex: 1 }}>
            {isLoggedIn ? (
              <>
                <Text style={styles.name}>{user.name}</Text>
                <Text style={styles.email}>{user.email}</Text>
              </>
            ) : (
              <>
                <Text style={styles.name}>Guest User</Text>
                <TouchableOpacity style={styles.loginBtn} onPress={() => router.push("/login")}>
                  <Text style={styles.loginText}>Login / Sign Up</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* My Orders - Only for logged in users */}
        {isLoggedIn && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>My Orders</Text>
            <TouchableOpacity
              style={styles.row}
              onPress={() => router.push("/orders")}
            >
              <Ionicons name="cube-outline" size={22} color="#0A84FF" />
              <Text style={styles.rowText}>All Orders</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.row}
              onPress={() => router.push("/orders?filter=returns")}
            >
              <Ionicons name="refresh-outline" size={22} color="#0A84FF" />
              <Text style={styles.rowText}>Returns & Replacements</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Account Settings - Only for logged in users */}
        {isLoggedIn && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account Settings</Text>
            <TouchableOpacity
              style={styles.row}
              onPress={() => router.push("/notification")}
            >
              <Ionicons name="person-outline" size={22} color="#0A84FF" />
              <Text style={styles.rowText}>Notification Setting</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.row}
              onPress={() => router.push("/addresses")}
            >
              <Ionicons name="location-outline" size={22} color="#0A84FF" />
              <Text style={styles.rowText}>Saved Addresses</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.row}
              onPress={() => router.push("/payment")}
            >
              <Ionicons name="card-outline" size={22} color="#0A84FF" />
              <Text style={styles.rowText}>Payment Methods</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Support Section - Always visible */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <TouchableOpacity style={styles.row} onPress={() => router.push("/term")}>
            <Ionicons name="help-circle-outline" size={22} color="#0A84FF" />
            <Text style={styles.rowText}>Terms & Conditions</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.row} onPress={() => router.push("/privacy")}>
            <Ionicons name="chatbubble-outline" size={22} color="#0A84FF" />
            <Text style={styles.rowText}>Privacy Policy</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.row} onPress={() => router.push("/contact")}>
            <Ionicons name="chatbubble-outline" size={22} color="#0A84FF" />
            <Text style={styles.rowText}>Contact Us</Text>
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        {isLoggedIn && (
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => {
              logout();
              router.replace("/login");
            }}
          >
            <Ionicons name="log-out-outline" size={22} color="#fff" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
    margin: 10,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 2,
  },
  avatar: { width: 70, height: 70, borderRadius: 35, marginRight: 12 },
  name: { fontSize: 18, fontWeight: "700" },
  email: { fontSize: 14, color: "#6B7280" },
  loginBtn: {
    marginTop: 6,
    backgroundColor: "#0A84FF",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: "flex-start",
  },
  loginText: { color: "#fff", fontWeight: "600", fontSize: 14 },
  section: {
    backgroundColor: "#fff",
    marginHorizontal: 10,
    marginBottom: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 10,
    color: "#374151",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  rowText: {
    marginLeft: 10,
    fontSize: 15,
    color: "#111827",
  },
  logoutBtn: {
    flexDirection: "row",
    backgroundColor: "#EF4444",
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  logoutText: { color: "#fff", fontWeight: "700", marginLeft: 6 },
});
