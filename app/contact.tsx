// app/contact.tsx
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  ScrollView,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Easing,
  Pressable,
} from "react-native";
import { Ionicons, MaterialIcons, FontAwesome } from "@expo/vector-icons";

export default function ContactScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  // Animated values
  const cardsAnim = useRef(new Animated.Value(0)).current;
  const socialAnim = useRef(new Animated.Value(0)).current;
  const cardScales = useRef([new Animated.Value(1), new Animated.Value(1), new Animated.Value(1), new Animated.Value(1)]).current;

  useEffect(() => {
    Animated.timing(cardsAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
      easing: Easing.out(Easing.poly(4)),
    }).start(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(socialAnim, { toValue: 1, duration: 550, useNativeDriver: true }),
          Animated.timing(socialAnim, { toValue: 0, duration: 550, useNativeDriver: true }),
        ])
      ).start();
    });
  }, [cardsAnim, socialAnim]);

  const handlePress = (url: string) => {
    Linking.openURL(url).catch(() => {
      Alert.alert("Unable to open this link");
    });
  };

  const handleSubmit = () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      Alert.alert("Validation Error", "Please fill in all fields.");
      return;
    }
    const emailPattern = /\S+@\S+\.\S+/;
    if (!emailPattern.test(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }
    Alert.alert("Message Sent", `Thank you, ${name}! Your message has been sent successfully.`);
    setName(""); setEmail(""); setMessage("");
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
      { translateX: cardsAnim.interpolate({ inputRange: [0, 1], outputRange: [40 + index * 10, 0] }) }
    ],
    opacity: cardsAnim,
  });

  const socialScale = socialAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#f2f4f8" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Fixed Header */}
      <View style={styles.headerContainer}>
        <Text style={styles.header}>Contact Us</Text>
        <Text style={styles.subHeader}>Reach out to us any time — we usually reply within 24 hours.</Text>
      </View>

      {/* Scrollable Content */}
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 36, paddingTop: 140 }} keyboardShouldPersistTaps="handled">
        {/* Contact Methods */}
        <View style={styles.methodsContainer}>
          {[{
            icon: <Ionicons name="call" size={28} color="#2874f0" />,
            title: "Call Us",
            desc: "+91 9691365052",
            url: "tel:+9196913650"
          },{
            icon: <MaterialIcons name="email" size={28} color="#e63946" />,
            title: "Email",
            desc: "support@patelhimanshu60006",
            url: "mailto:patelhimanshu60006@gmail.com"
          },{
            icon: <FontAwesome name="whatsapp" size={28} color="#25D366" />,
            title: "WhatsApp",
            desc: "Chat with us instantly",
            url: "https://wa.me/919691365052"
          },{
            icon: <Ionicons name="location" size={28} color="#f77f00" />,
            title: "Our Office",
            desc: "STANDARD PETRO INDIA PVT.LTD",
            url: null
          }].map((item, index) => (
            <Animated.View key={index} style={[styles.animatedCardWrapper, cardContainerStyle(index)]}>
              {item.url ? (
                <Pressable
                  onPress={() => handlePress(item.url!)}
                  onPressIn={() => animateCardPress(index, 0.96)}
                  onPressOut={() => animateCardPress(index, 1)}
                >
                  <Animated.View style={[styles.card, { transform: [{ scale: cardScales[index] }] }]}>
                    {item.icon}
                    <View style={styles.cardText}>
                      <Text style={styles.title}>{item.title}</Text>
                      <Text style={styles.desc}>{item.desc}</Text>
                    </View>
                  </Animated.View>
                </Pressable>
              ) : (
                <Animated.View style={[styles.card, { transform: [{ scale: cardScales[index] }] }]}>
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
              { icon: <FontAwesome name="facebook-square" size={40} color="#1877F2" />, url: "https://facebook.com" },
              { icon: <FontAwesome name="instagram" size={40} color="#C13584" />, url: "https://instagram.com" },
              { icon: <FontAwesome name="twitter-square" size={40} color="#1DA1F2" />, url: "https://twitter.com" }
            ].map((item, idx) => (
              <Animated.View key={idx} style={{ transform: [{ scale: socialScale }], marginHorizontal: 6 }}>
                <TouchableOpacity onPress={() => handlePress(item.url)}>
                  {item.icon}
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>
        </View>

        {/* Form */}
        <View style={styles.formContainer}>
          <Text style={styles.formHeader}>Send us a message</Text>
          <TextInput placeholder="Your name" placeholderTextColor="#888" style={styles.input} value={name} onChangeText={setName} />
          <TextInput placeholder="Your email" placeholderTextColor="#888" style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          <TextInput placeholder="Your message" placeholderTextColor="#888" style={[styles.input, { height: 110, textAlignVertical: "top" }]} value={message} onChangeText={setMessage} multiline />
          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
            <Text style={styles.submitText}>Send Message</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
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
  subHeader: { marginTop: 6, fontSize: 15, color: "#6b7280", textAlign: "center", maxWidth: 520 },
  container: { backgroundColor: "#f2f4f8", flex: 1 },
  methodsContainer: { marginBottom: 20, marginTop: 6 },
  animatedCardWrapper: { marginBottom: 12 },
  card: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", padding: 16, borderRadius: 14, elevation: 6, shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 6 } },
  cardText: { marginLeft: 14 },
  title: { fontSize: 16, fontWeight: "700", color: "#111827" },
  desc: { fontSize: 14, color: "#6b7280", marginTop: 2 },
  socialContainer: { alignItems: "center", marginVertical: 18 },
  socialTitle: { fontSize: 16, fontWeight: "700", color: "#111827", marginBottom: 12 },
  socialRow: { flexDirection: "row", justifyContent: "center", width: "100%" },
  formContainer: { backgroundColor: "#fff", padding: 18, borderRadius: 14, elevation: 6, shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 6 } },
  formHeader: { fontSize: 18, fontWeight: "800", marginBottom: 12, color: "#111827", textAlign: "center" },
  input: { backgroundColor: "#f7f8fb", paddingHorizontal: 14, paddingVertical: 12, borderRadius: 10, marginBottom: 12, fontSize: 15, borderWidth: 1, borderColor: "#e6e9ef", color: "#111827" },
  submitBtn: { backgroundColor: "#2874f0", paddingVertical: 14, borderRadius: 10, alignItems: "center", marginTop: 4 },
  submitText: { color: "#fff", fontSize: 16, fontWeight: "800" }
});
