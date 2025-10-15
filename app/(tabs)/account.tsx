// app/(tabs)/account.tsx
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Image,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useUser } from "../../context/UserContext";

// Modern Color Palette
const Colors = {
  primary: "#10316B", // Indigo
  secondary: "#10B981", // Emerald
  background: "#F9FAFB",
  card: "#FFFFFF",
  textPrimary: "#1F2937", // Dark Gray
  textSecondary: "#6B7280", // Medium Gray
  danger: "#EF4444",
  lightGray: "#E5E7EB",
};

export default function AccountScreen() {
  const { user, logout } = useUser();
  const router = useRouter();
  const isLoggedIn = !!user;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/*  Fixed Header Area */}
      <View style={styles.headerContainer}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>
      </View>

      {/* Scrollable content below header */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <Image
            source={{
              uri:
                user?.avatar ||
                "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
            }}
            style={styles.avatar}
          />
          <View style={{ flex: 1, marginLeft: 16 }}>
            {isLoggedIn ? (
              <>
                <Text style={styles.name}>{user.name}</Text>
                <Text style={styles.email}>{user.email}</Text>
              </>
            ) : (
              <>
                <Text style={styles.name}>Welcome, Guest 👋</Text>
                <TouchableOpacity
                  style={styles.loginBtn}
                  onPress={() => router.push("/login")}
                  activeOpacity={0.7}
                >
                  <Text style={styles.loginText}>Login / Sign Up</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* My Orders Section */}
        {isLoggedIn && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>My Orders</Text>
            <TouchableOpacity
              style={styles.row}
              onPress={() => router.push("/orders")}
              activeOpacity={0.7}
            >
              <Ionicons name="cube-outline" size={24} color={Colors.primary} />
              <Text style={styles.rowText}>All Orders</Text>
              <Ionicons
                name="chevron-forward-outline"
                size={20}
                color={Colors.textSecondary}
                style={styles.chevron}
              />
            </TouchableOpacity>

            <View style={styles.rowSeparator} />

            <TouchableOpacity
              style={styles.row}
              onPress={() => router.push("/return")}
              activeOpacity={0.7}
            >
              <Ionicons
                name="refresh-circle-outline"
                size={24}
                color={Colors.primary}
              />
              <Text style={styles.rowText}>Returns & Replacements</Text>
              <Ionicons
                name="chevron-forward-outline"
                size={20}
                color={Colors.textSecondary}
                style={styles.chevron}
              />
            </TouchableOpacity>
          </View>
        )}

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>

          <TouchableOpacity
            style={styles.row}
            onPress={() => router.push("/term")}
            activeOpacity={0.7}
          >
            <Ionicons
              name="document-text-outline"
              size={24}
              color={Colors.textSecondary}
            />
            <Text style={styles.rowText}>Terms & Conditions</Text>
            <Ionicons
              name="chevron-forward-outline"
              size={20}
              color={Colors.textSecondary}
              style={styles.chevron}
            />
          </TouchableOpacity>

          <View style={styles.rowSeparator} />

          <TouchableOpacity
            style={styles.row}
            onPress={() => router.push("/privacy")}
            activeOpacity={0.7}
          >
            <Ionicons
              name="lock-closed-outline"
              size={24}
              color={Colors.textSecondary}
            />
            <Text style={styles.rowText}>Privacy Policy</Text>
            <Ionicons
              name="chevron-forward-outline"
              size={20}
              color={Colors.textSecondary}
              style={styles.chevron}
            />
          </TouchableOpacity>

          <View style={styles.rowSeparator} />

          <TouchableOpacity
            style={styles.row}
            onPress={() => router.push("/contact")}
            activeOpacity={0.7}
          >
            <Ionicons
              name="call-outline"
              size={24}
              color={Colors.textSecondary}
            />
            <Text style={styles.rowText}>Contact Us</Text>
            <Ionicons
              name="chevron-forward-outline"
              size={20}
              color={Colors.textSecondary}
              style={styles.chevron}
            />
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
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={24} color="#fff" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  headerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  header: {
    // marginTop:0,
    backgroundColor: Colors.primary,
    paddingVertical: 18,
    alignItems: "center",
    justifyContent: "center",
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 16,
    elevation: 6,
    shadowColor: Colors.primary,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  scrollContent: {
    paddingTop: 90, // Add top space for fixed header
    paddingBottom: 40,
  },

  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 10,
    elevation: 8,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: Colors.lightGray,
  },
  name: { fontSize: 20, fontWeight: "700", color: Colors.textPrimary },
  email: { fontSize: 15, color: Colors.textSecondary, marginTop: 4 },
  loginBtn: {
    marginTop: 10,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignSelf: "flex-start",
    shadowColor: Colors.primary,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 5,
    elevation: 4,
  },
  loginText: { color: "#fff", fontWeight: "700", fontSize: 15 },

  section: {
    backgroundColor: Colors.card,
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
    paddingTop: 8,
    color: Colors.textPrimary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
    paddingBottom: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },
  rowText: {
    marginLeft: 15,
    fontSize: 16,
    color: Colors.textPrimary,
    flex: 1,
  },
  rowSeparator: {
    height: 1,
    backgroundColor: Colors.lightGray,
    marginLeft: 40,
  },
  chevron: { marginLeft: "auto" },

  logoutBtn: {
    flexDirection: "row",
    backgroundColor: Colors.danger,
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    shadowColor: Colors.danger,
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 8,
    elevation: 6,
  },
  logoutText: { color: "#fff", fontWeight: "700", fontSize: 16, marginLeft: 8 },
});