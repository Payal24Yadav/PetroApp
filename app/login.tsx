// app/login.tsx
import { router } from "expo-router";
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
} from "react-native";
import { useState } from "react";
import { useUser } from "../context/UserContext"; // 👈 UserContext import

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useUser(); // 👈 context se login function

  const handleLogin = async () => {
  if (!email || !pass) {
    return Alert.alert("Error", "Please enter email and password");
  }

  try {
    setLoading(true);

    const success = await login({ email, password: pass });
    console.log("🟢 Login success flag:", success);

    if (success) {
      Alert.alert("Success", "Logged in successfully!");
      console.log("➡️ Navigating to /account");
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
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <View style={styles.field}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          inputMode="email"
          placeholder="you@example.com"
          style={styles.input}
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
        />
      </View>

      <Pressable style={styles.button} onPress={handleLogin} disabled={loading}>
        <Text style={styles.buttonText}>
          {loading ? "Logging in..." : "Login"}
        </Text>
      </Pressable>

      <View style={styles.switchAuth}>
        <Text>Don’t have an account?</Text>
        <Pressable onPress={() => router.push("/signup")}>
          <Text style={styles.link}> Sign Up</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 2, padding: 50, gap: 10, backgroundColor: "#F9FAFB" },
  title: { fontSize: 36, fontWeight: "700", color: "#0A84FF" },
  field: { gap: 5, marginBottom: 12 },
  label: { fontWeight: "600", color: "#374151" },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#0A84FF",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: "white", fontWeight: "700", fontSize: 16 },
  switchAuth: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 14,
  },
  link: { color: "#0A84FF", fontWeight: "600" },
});
