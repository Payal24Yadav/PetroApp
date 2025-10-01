import React from "react";
import { View, Text, ScrollView, StyleSheet, Linking, Platform } from "react-native";

const PrivacyPolicyScreen = () => {
  const HEADER_HEIGHT = Platform.OS === "ios" ? 120 : 100;

  return (
    <View style={{ flex: 1, backgroundColor: "#f5f6fa" }}>
      {/* Fixed Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Privacy Policy</Text>
        <Text style={styles.subtitle}>
          At <Text style={styles.bold}>Petro Shop</Text>, we are committed to protecting your privacy.
        </Text>
        <Text style={styles.subtitle}>
          By accessing or using our app, you agree to the terms of this Privacy Policy.
        </Text>
      </View>

      {/* Scrollable Content */}
      <ScrollView
        contentContainerStyle={{ paddingTop: HEADER_HEIGHT + 8, paddingHorizontal: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <PolicySection title="1. Information We Collect">
          <SubSection title="a. Personal Information">
            <BulletList items={["Name", "Contact number", "Email address", "Billing & shipping address", "Payment details (securely processed)"]} />
          </SubSection>
          <SubSection title="b. Technical Information">
            <BulletList items={["IP address", "Browser type", "Device information", "Cookies and usage data"]} />
          </SubSection>
        </PolicySection>

        <PolicySection title="2. How We Use Your Information">
          <BulletList items={["Process orders", "Customer communication", "Improve services", "Send promotional offers (opt-in)", "Comply with legal obligations"]} />
        </PolicySection>

        <PolicySection title="3. Payment Security">
          <Text style={styles.paragraph}>
            We use <Text style={styles.bold}>Razorpay</Text>, a secure payment gateway. Your payment details are encrypted and never stored on our servers.
          </Text>
        </PolicySection>

        <PolicySection title="4. Sharing Your Information">
          <Text style={styles.paragraph}>We do not sell your data. We share only with:</Text>
          <BulletList items={["Delivery partners", "Payment processors", "Legal authorities (if required)"]} />
        </PolicySection>

        <PolicySection title="5. Cookies">
          <Text style={styles.paragraph}>We use cookies to enhance your shopping experience:</Text>
          <BulletList items={["Track browsing behavior", "Maintain sessions", "Personalize content"]} />
        </PolicySection>

        <PolicySection title="6. Data Protection">
          <Text style={styles.paragraph}>We safeguard your personal data against unauthorized access or misuse using strict security measures.</Text>
        </PolicySection>

        <PolicySection title="7. Your Rights">
          <Text style={styles.paragraph}>You have the right to:</Text>
          <BulletList items={["Access personal data", "Request corrections/deletion", "Withdraw marketing consent"]} />
          <Text style={styles.paragraph}>
            Contact us:{" "}
            <Text style={styles.link} onPress={() => Linking.openURL("mailto:md@digitalflyhigh.in")}>
              md@digitalflyhigh.in
            </Text>
          </Text>
        </PolicySection>

        <PolicySection title="8. Third-Party Links">
          <Text style={styles.paragraph}>
            Our app may link to third-party websites. We are not responsible for their privacy practices.
          </Text>
        </PolicySection>

        <PolicySection title="9. Changes to This Policy">
          <Text style={styles.paragraph}>
            Updates to this Privacy Policy will be posted here with a new effective date.
          </Text>
        </PolicySection>
      </ScrollView>
    </View>
  );
};

const PolicySection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={styles.sectionCard}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const SubSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={{ marginBottom: 12 }}>
    <Text style={styles.subSectionTitle}>{title}</Text>
    {children}
  </View>
);

const BulletList = ({ items }: { items: string[] }) => (
  <View style={{ paddingLeft: 12, marginBottom: 8 }}>
    {items.map((item, idx) => (
      <View key={idx} style={styles.bulletItem}>
        <Text style={styles.bulletIcon}>•</Text>
        <Text style={styles.bulletText}>{item}</Text>
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  header: {
    position: "relative",
    top: 0,
    left: 0,
    right: 0,
    paddingVertical: 30,
    paddingHorizontal: 20,
    backgroundColor: "#2874f0",
    zIndex: 10,
    paddingBottom: 10,
    marginBottom: -90,
  },
  title: { fontSize: 28, fontWeight: "700", color: "#fff", marginBottom: 6, textAlign: "center" },
  subtitle: { fontSize: 14, color: "#e0e0e0", lineHeight: 20, textAlign: "center", marginBottom: 4 },
  bold: { fontWeight: "700", color: "#fff" },
  link: { color: "#ff7f50", textDecorationLine: "underline" },

  content: {},
  sectionCard: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: { fontSize: 20, fontWeight: "600", marginBottom: 10, color: "#2874f0" },
  subSectionTitle: { fontSize: 16, fontWeight: "500", marginBottom: 6, color: "#444" },
  paragraph: { fontSize: 14, lineHeight: 20, color: "#555", marginBottom: 6 },
  bulletItem: { flexDirection: "row", alignItems: "flex-start", marginBottom: 4 },
  bulletIcon: { color: "#2874f0", marginRight: 6, fontSize: 14 },
  bulletText: { color: "#555", fontSize: 14, lineHeight: 20, flexShrink: 1 },
});

export default PrivacyPolicyScreen;
