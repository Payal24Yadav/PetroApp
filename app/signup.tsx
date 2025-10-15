// app/signup.tsx
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
  ImageBackground,
  ActivityIndicator,
} from "react-native";
import { useState } from "react";
import { useUser } from "../context/UserContext";

// Import your downloaded background image
import bgImage from "../assets/loginbg.jpg"; // <-- replace with your local file name

export default function SignupScreen() {
  const { signup } = useUser();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!name || !email || !phone || !pass) {
      return Alert.alert("Error", "Please fill all fields");
    }

    try {
      setLoading(true);
      const success = await signup({ name, email, phone, password: pass });
      if (!success) return;

      Alert.alert("Success", "Account created successfully!");
      router.replace("/account");
    } catch (err: any) {
      console.error("Signup Error:", err);
      Alert.alert("Signup Failed", "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground source={bgImage} style={styles.bg} blurRadius={8}>
      <SafeAreaView style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Create Account </Text>
          <Text style={styles.subtitle}>
            Join us and start saving smarter today
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your Name"
              style={styles.input}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              inputMode="email"
              placeholder="you@example.com"
              style={styles.input}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Phone</Text>
            <TextInput
              value={phone}
              onChangeText={(val) =>
                setPhone(val.replace(/[^0-9]/g, "").slice(0, 10))
              }
              keyboardType="numeric"
              placeholder="1234567890"
              style={styles.input}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              value={pass}
              onChangeText={setPass}
              secureTextEntry
              placeholder="••••••••"
              style={styles.input}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <Pressable
            style={[styles.button, loading && { opacity: 0.7 }]}
            onPress={handleSignup}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign Up</Text>
            )}
          </Pressable>

          {/* Already have an account */}
          <View style={styles.switchAuth}>
            <Text style={{ color: "#6B7280" }}>Already have an account?</Text>
            <Pressable onPress={() => router.push("/login")}>
              <Text style={styles.link}> Log In</Text>
            </Pressable>
          </View>

          {/*  Back to Home Link */}
          <View style={styles.backHome}>
            <Pressable onPress={() => router.push("/")}>
              <Text style={styles.backText}>← Back to Home</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  // Background
  bg: {
    flex: 1,
    resizeMode: "cover",
    justifyContent: "center",
  },

  // Main container
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },

  // Glass-style card
  card: {
    backgroundColor: "rgba(255,255,255,0.88)",
    borderRadius: 22,
    padding: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },

  // Title
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#1E293B",
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 25,
  },

  // Input fields
  field: {
    marginBottom: 16,
  },
  label: {
    fontWeight: "600",
    fontSize: 14,
    color: "#374151",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 16,
    backgroundColor: "#F9FAFB",
    color: "#111827",
  },

  // Button
  button: {
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  buttonText: {
    color: "white",
    fontWeight: "700",
    fontSize: 17,
  },

  // Footer (login link)
  switchAuth: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
  },
  link: {
    color: "#2563EB",
    fontWeight: "700",
    textDecorationLine: "underline",
  },

  //  Back to Home link
  backHome: {
    alignItems: "center",
    marginTop: 15,
  },
  backText: {
    color: "#2563EB",
    fontWeight: "700",
    // textDecorationLine: "underline",
    fontSize: 15,
  },
});
