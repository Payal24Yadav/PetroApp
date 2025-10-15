import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Easing,
  Pressable,
  Modal,
} from "react-native";
import { Ionicons, MaterialIcons, FontAwesome } from "@expo/vector-icons";

export default function ContactScreen() {
  const [isWhatsAppModalVisible, setWhatsAppModalVisible] = useState(false);

  // Animated values
  const cardsAnim = useRef(new Animated.Value(0)).current;
  const socialAnim = useRef(new Animated.Value(0)).current;
  const cardScales = useRef([
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
  ]).current;

  useEffect(() => {
    Animated.timing(cardsAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
      easing: Easing.out(Easing.poly(4)),
    }).start(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(socialAnim, {
            toValue: 1,
            duration: 550,
            useNativeDriver: true,
          }),
          Animated.timing(socialAnim, {
            toValue: 0,
            duration: 550,
            useNativeDriver: true,
          }),
        ])
      ).start();
    });
  }, [cardsAnim, socialAnim]);

  const handlePress = (url: string) => {
    Linking.openURL(url).catch(() => {
      alert("Unable to open this link");
    });
  };

  const animateCardPress = (index: number, toValue: number) => {
    Animated.spring(cardScales[index], {
      toValue,
      useNativeDriver: true,
      friction: 6,
      tension: 150,
    }).start();
  };

  const cardContainerStyle = (index: number) => ({
    transform: [
      {
        translateX: cardsAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [40 + index * 10, 0],
        }),
      },
    ],
    opacity: cardsAnim,
  });

  const socialScale = socialAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.12],
  });

  // WhatsApp contacts
  const whatsappContacts = [
    { name: "Support Team 1", number: "919977716698" },
    { name: "Support Team 2", number: "919039033622" },
    
  ];

  // Handle WhatsApp selection
  const openWhatsApp = (number: string) => {
    const msg = encodeURIComponent("Hello, I need some help!");
    Linking.openURL(`https://wa.me/${number}?text=${msg}`);
    setWhatsAppModalVisible(false);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#f2f4f8" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Header */}
      <View style={styles.headerContainer}>
        <Text style={styles.header}>Contact Us</Text>
        <Text style={styles.subHeader}>
          Reach out to us any time — we usually reply within 24 hours.
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingBottom: 36,
          paddingTop: 140,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Contact Cards */}
        <View style={styles.methodsContainer}>
          {[
            {
              icon: <Ionicons name="call" size={28} color="#2874f0" />,
              title: "Call Us",
              desc: "+91 9977716698",
              onPress: () => handlePress("tel:+919977716698"),
            },
            {
              icon: <MaterialIcons name="email" size={28} color="#e63946" />,
              title: "Email",
              desc: "support@standardpetro.in@gmail.com",
              onPress: () =>
                handlePress("mailto:standardpetro.in@gmail.com"),
            },
            {
              icon: <FontAwesome name="whatsapp" size={28} color="#25D366" />,
              title: "WhatsApp",
              desc: "Chat with us instantly",
              onPress: () => setWhatsAppModalVisible(true), // open bottom sheet
            },
            {
              icon: <Ionicons name="location" size={28} color="#f77f00" />,
              title: "Our Office",
              desc: "STANDARD PETRO INDIA PVT.LTD",
              onPress: null,
            },
          ].map((item, index) => (
            <Animated.View
              key={index}
              style={[styles.animatedCardWrapper, cardContainerStyle(index)]}
            >
              {item.onPress ? (
                <Pressable
                  onPress={item.onPress}
                  onPressIn={() => animateCardPress(index, 0.96)}
                  onPressOut={() => animateCardPress(index, 1)}
                >
                  <Animated.View
                    style={[
                      styles.card,
                      { transform: [{ scale: cardScales[index] }] },
                    ]}
                  >
                    {item.icon}
                    <View style={styles.cardText}>
                      <Text style={styles.title}>{item.title}</Text>
                      <Text style={styles.desc}>{item.desc}</Text>
                    </View>
                  </Animated.View>
                </Pressable>
              ) : (
                <Animated.View
                  style={[
                    styles.card,
                    { transform: [{ scale: cardScales[index] }] },
                  ]}
                >
                  {item.icon}
                  <View style={styles.cardText}>
                    <Text style={styles.title}>{item.title}</Text>
                    <Text style={styles.desc}>{item.desc}</Text>
                  </View>
                </Animated.View>
              )}
            </Animated.View>
          ))}
        </View>

        {/* Social Links */}
        <View style={styles.socialContainer}>
          <Text style={styles.socialTitle}>Follow us</Text>
          <View style={styles.socialRow}>
            {[
              {
                icon: (
                  <FontAwesome name="instagram" size={40} color="#C13584" />
                ),
                url: "https://www.instagram.com/thepetroshop?igsh=NnBjY2JkdHB0ejNn",
              },
            ].map((item, idx) => (
              <Animated.View
                key={idx}
                style={{
                  transform: [{ scale: socialScale }],
                  marginHorizontal: 6,
                }}
              >
                <TouchableOpacity onPress={() => handlePress(item.url)}>
                  {item.icon}
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/*  WhatsApp Bottom Sheet */}
      <Modal
        transparent
        visible={isWhatsAppModalVisible}
        animationType="slide"
        onRequestClose={() => setWhatsAppModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setWhatsAppModalVisible(false)}
        >
          <View style={styles.bottomSheet}>
            <Text style={styles.modalTitle}>Contact on WhatsApp</Text>
            {whatsappContacts.map((c, i) => (
              <TouchableOpacity
                key={i}
                style={styles.whatsappButton}
                onPress={() => openWhatsApp(c.number)}
              >
                <FontAwesome name="whatsapp" size={22} color="#25D366" />
                <Text style={styles.whatsappText}>{c.name}</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.whatsappButton, { backgroundColor: "#eee" }]}
              onPress={() => setWhatsAppModalVisible(false)}
            >
              <Text style={[styles.whatsappText, { color: "#111" }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "#f2f4f8",
    zIndex: 10,
    paddingTop: Platform.OS === "ios" ? 60 : 40,
    paddingBottom: -8,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  header: { fontSize: 28, fontWeight: "800", color: "#111827" },
  subHeader: {
    marginTop: 6,
    fontSize: 15,
    color: "#6b7280",
    textAlign: "center",
    maxWidth: 520,
  },
  methodsContainer: { marginBottom: 20, marginTop: 6 },
  animatedCardWrapper: { marginBottom: 12 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 14,
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
  },
  cardText: { marginLeft: 14 },
  title: { fontSize: 16, fontWeight: "700", color: "#111827" },
  desc: { fontSize: 14, color: "#6b7280", marginTop: 2 },
  socialContainer: { alignItems: "center", marginVertical: 50 },
  socialTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  socialRow: { flexDirection: "row", justifyContent: "center", width: "100%" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "flex-end",
  },
  bottomSheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  whatsappButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e8f5e9",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  whatsappText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginLeft: 10,
  },
});