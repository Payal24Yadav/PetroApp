import React, { useRef } from "react";
import { 
  ScrollView, 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Platform 
} from "react-native";

const Terms: React.FC = () => {
  const scrollRef = useRef<ScrollView | null>(null);
  const HEADER_HEIGHT = Platform.OS === "ios" ? 120 : 100; // adjust if needed

  const handleBackToTop = () => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <View style={styles.container}>
      {/* Fixed Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Terms & Conditions</Text>
        <Text style={styles.headerDesc}>
          Welcome to <Text style={styles.bold}>Petro Shop</Text>. These Terms and Conditions outline
          the rules and regulations for using our services and website.
        </Text>
      </View>

      {/* Scrollable Content */}
      <ScrollView
        ref={scrollRef} 
        contentContainerStyle={{ paddingTop: HEADER_HEIGHT + 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {termsData.map((section, idx) => (
            <View key={idx} style={styles.card}>
              <Text style={styles.cardTitle}>{`${idx + 1}. ${section.title}`}</Text>
              {section.items?.length ? (
                section.items.map((item, index) => (
                  <Text key={index} style={styles.listItem}>• {item}</Text>
                ))
              ) : (
                <Text style={styles.cardText}>{section.text}</Text>
              )}
            </View>
          ))}

          {/* Back to Top */}
          <TouchableOpacity style={styles.backToTop} onPress={handleBackToTop}>
            <Text style={styles.backToTopText}>↑ Back to Top</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

// Sample Terms Data
const termsData = [
  { title: "Company Overview", text: "Petro Shop is a supplier of petrol pump equipment and accessories, providing high-quality products across India." },
  { title: "Products and Services", items: ["Fuel dispenser accessories", "Petrol pump uniforms", "LED lights and signage", "Safety equipment", "General maintenance tools"] },
  { title: "Orders and Payments", items: ["All orders must be placed through our official website.", "Prices are displayed in INR and may change without prior notice.", "Payments via Razorpay and other supported methods.", "Orders processed after full payment confirmation."] },
  { title: "Delivery Policy", items: ["Standard delivery: 0–7 business days.", "Delivery may vary by availability and location.", "Tracking details shared after dispatch."] },
  { title: "Returns and Refunds", items: ["Accepted for defective or incorrect items.", "Report issues within 48 hours.", "Refunds/replacements after inspection.", "Return shipping borne by customer unless product was damaged/incorrect."] },
  { title: "Warranty and Liability", items: ["Some products may carry manufacturer warranty.", "Petro Shop not responsible for misuse or improper installation.", "Not liable for damages beyond purchase value."] },
  { title: "Privacy Policy", text: "Customer information collected during ordering is kept secure. We do not share or sell data to third parties without consent." },
  { title: "Intellectual Property", text: "All website content, images, descriptions, logos, and designs are property of Petro Shop and cannot be reproduced without permission." },
  { title: "Governing Law", text: "These Terms are governed by the laws of India. Disputes are subject to the jurisdiction of local courts." },
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f6fa" },
  header: {
    position: "relative",
    top: 0,
    left: 0,
    right: 0,
    paddingVertical: 20,
    paddingHorizontal: 36,
    backgroundColor: "#0984e3",
    zIndex: 10,
    borderRadius: 10,
    marginBottom:-100,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 10,
    textTransform: "uppercase",
    textAlign: "center",
  },
  headerDesc: {
    fontSize: 15,
    color: "#e0e0e0",
    textAlign: "center",
    lineHeight: 22,
  },
  bold: { fontWeight: "700", color: "#fff" },

  content: { width: "100%" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 18,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 2,
  },
  cardTitle: { fontSize: 17, fontWeight: "700", marginBottom: 10, color: "#0984e3" },
  cardText: { fontSize: 15, color: "#2d3436", lineHeight: 22 },
  listItem: { fontSize: 15, color: "#636e72", marginBottom: 6, lineHeight: 22 },
  backToTop: { marginTop: 20, alignSelf: "center", paddingHorizontal: 24, paddingVertical: 12, borderRadius: 999, backgroundColor: "#0984e3" },
  backToTopText: { color: "#fff", fontWeight: "700" },
});

export default Terms;
