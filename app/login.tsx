// app/login.tsx
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
  ActivityIndicator,
  ImageBackground,
} from "react-native";
import { useState } from "react";
import { useUser } from "../context/UserContext";

//  Import your local image (place it in assets folder)
import bgImage from "../assets/loginbg.jpg"; // <-- change name if needed

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useUser();

  const handleLogin = async () => {
    if (!email || !pass) {
      return Alert.alert("Error", "Please enter email and password");
    }

    try {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1500));

      const success = await login({ email, password: pass });

      if (success) {
        Alert.alert("Success", "Logged in successfully!");
        router.replace("/account");
      } else {
        Alert.alert("Login Failed", "Invalid email or password");
      }
    } catch (err: any) {
      console.error("🔴 Login error:", err.message);
      Alert.alert("Login Failed", "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground source={bgImage} style={styles.bg} blurRadius={8}>
      <SafeAreaView style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Welcome Back </Text>
          <Text style={styles.subtitle}>Log in to continue your journey</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              inputMode="email"
              placeholder="you@example.com"
              style={styles.input}
              keyboardType="email-address"
              editable={!loading}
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
              editable={!loading}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <Pressable
            style={[styles.button, loading && { opacity: 0.7 }]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign In</Text>
            )}
          </Pressable>

          <View style={styles.switchAuth}>
            <Text style={{ color: "#6B7280" }}>Don’t have an account?</Text>
            <Pressable onPress={() => router.push("/signup")}>
              <Text style={styles.link}> Sign Up</Text>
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

  // Container
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },

  // Card (glass effect)
  card: {
    backgroundColor: "rgba(255,255,255,0.88)",
    borderRadius: 20,
    padding: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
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

  // Footer text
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
   // Back to Home link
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