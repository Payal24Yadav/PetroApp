import {
  Text,
  StyleSheet,
  View,
  ScrollView,
  Linking,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Ionicons,
  MaterialIcons,
  FontAwesome5,
  MaterialCommunityIcons,
  Entypo,
} from "@expo/vector-icons";

export default function ReturnScreen() {
  //  Clickable contact handlers
  const handleCall = async () => {
    const phoneNumber = "tel:+919977716698";
    const supported = await Linking.canOpenURL(phoneNumber);
    if (supported) {
      await Linking.openURL(phoneNumber);
    } else {
      Alert.alert("Error", "Dialer not available on this device");
    }
  };

  const handleEmail = async () => {
    const email = "mailto:support@standardpetro.in";
    const supported = await Linking.canOpenURL(email);
    if (supported) {
      await Linking.openURL(email);
    } else {
      Alert.alert("Error", "No email app found on this device");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* HEADER */}
        <View style={styles.headerBox}>
          {/* <MaterialCommunityIcons name="clipboard-list-outline" size={30} color="#1E90FF" /> */}
          <Text style={styles.header}>Return & Replacement Policy</Text>
        </View>

        {/* 7 Days Return */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="refresh-circle" size={22} color="#2E86DE" />
            <Text style={styles.title}>7 Days Return Policy</Text>
          </View>
          <Text style={styles.text}>
            Most items sold on <Text style={styles.brand}>PetroShop</Text> are
            eligible for a <Text style={styles.bold}>7-day return or replacement</Text> from the date of
            delivery.
          </Text>
          <Text style={styles.text}>You can return a product if you’ve received:</Text>
          <View style={styles.bulletRow}>
            <Entypo name="check" size={16} color="#27AE60" />
            <Text style={styles.bullet}>A damaged or defective product</Text>
          </View>
          <View style={styles.bulletRow}>
            <Entypo name="check" size={16} color="#27AE60" />
            <Text style={styles.bullet}>A different item from your order</Text>
          </View>
        </View>

        {/* No Return */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="block" size={22} color="#E74C3C" />
            <Text style={styles.title}>No Return on Certain Products</Text>
          </View>
          <Text style={styles.text}>
            Some products are not eligible for return or replacement due to
            safety and usage conditions. These include:
          </Text>
          <View style={styles.bulletRow}>
            <Ionicons name="warning-outline" size={16} color="#E74C3C" />
            <Text style={styles.bullet}>Fuel, oil, and lubricants (if seal is broken)</Text>
          </View>
          <View style={styles.bulletRow}>
            <Ionicons name="warning-outline" size={16} color="#E74C3C" />
            <Text style={styles.bullet}>Electrical or mechanical parts</Text>
          </View>
          <View style={styles.bulletRow}>
            <Ionicons name="warning-outline" size={16} color="#E74C3C" />
            <Text style={styles.bullet}>Products under special discount or clearance sale</Text>
          </View>
          <View style={styles.bulletRow}>
            <Ionicons name="warning-outline" size={16} color="#E74C3C" />
            <Text style={styles.bullet}>Items marked as “Non-Returnable” on the product page</Text>
          </View>
        </View>

        {/* Return Steps */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <FontAwesome5 name="box-open" size={20} color="#27AE60" />
            <Text style={styles.title}>How Return Works</Text>
          </View>
          <Text style={styles.text}>Follow these simple steps:</Text>
          <View style={styles.stepRow}>
            <MaterialCommunityIcons name="numeric-1-circle" size={18} color="#27AE60" />
            <Text style={styles.bullet}>Go to “My Orders” → Select your product</Text>
          </View>
          <View style={styles.stepRow}>
            <MaterialCommunityIcons name="numeric-2-circle" size={18} color="#27AE60" />
            <Text style={styles.bullet}>Tap on “Request Return/Replacement”</Text>
          </View>
          <View style={styles.stepRow}>
            <MaterialCommunityIcons name="numeric-3-circle" size={18} color="#27AE60" />
            <Text style={styles.bullet}>Mention your reason and upload proof if required</Text>
          </View>
          <View style={styles.stepRow}>
            <MaterialCommunityIcons name="numeric-4-circle" size={18} color="#27AE60" />
            <Text style={styles.bullet}>Our team will verify and arrange pickup</Text>
          </View>
          <Text style={styles.text}>
            Refund or replacement will be processed after successful pickup and
            quality check.
          </Text>
        </View>

        {/* Notes */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="information-circle-outline" size={22} color="#F39C12" />
            <Text style={styles.title}>Important Notes</Text>
          </View>
          <Text style={styles.text}>
            <Entypo name="dot-single" size={16} color="#F39C12" />
            Return requests after <Text style={styles.bold}>7 days</Text> of delivery will not be accepted.
          </Text>
          <Text style={styles.text}>
            <Entypo name="dot-single" size={16} color="#F39C12" />
            Ensure the product is unused and in its original packaging.
          </Text>
          <Text style={styles.text}>
            <Entypo name="dot-single" size={16} color="#F39C12" />
            For high-value products, additional verification may be required.
          </Text>
        </View>

        {/* Contact */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="call" size={22} color="#1ABC9C" />
            <Text style={styles.title}>Need Help?</Text>
          </View>
          <Text style={styles.text}>Our support team is available 24/7:</Text>

          <TouchableOpacity onPress={handleCall} style={styles.contactRow}>
            <Ionicons name="call-outline" size={18} color="#1E90FF" />
            <Text style={styles.contact}>+91 99777 16698</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleEmail} style={styles.contactRow}>
            <MaterialCommunityIcons name="email-outline" size={18} color="#1E90FF" />
            <Text style={styles.contact}>support@standardpetro.in@gmail.com</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          *PetroShop reserves the right to modify this policy at any time without prior notice.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7FA" },
  scrollContent: { padding: 16, paddingBottom: 70 },
  headerBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    gap: 8,
  },
  header: {
    fontSize: 23,
    fontWeight: "700",
    color: "#2C3E50",
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    borderWidth: 0.3,
    borderColor: "#E0E0E0",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1F2937",
  },
  text: {
    fontSize: 14.5,
    color: "#374151",
    marginBottom: 5,
    lineHeight: 20,
  },
  bullet: {
    fontSize: 14.5,
    color: "#2C3E50",
    marginLeft: 6,
    marginBottom: 3,
    flexShrink: 1,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 4,
    marginBottom: 3,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 4,
    marginBottom: 5,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 6,
  },
  contact: {
    fontSize: 15,
    color: "#1E90FF",
    fontWeight: "600",
  },
  footer: {
    fontSize: 12,
    color: "#7F8C8D",
    textAlign: "center",
    marginTop: 25,
  },
  brand: { color: "#1E90FF", fontWeight: "700" },
  bold: { fontWeight: "700" },
});
