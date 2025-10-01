// app/product-detail.tsx
import { useLocalSearchParams, router } from "expo-router";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";

export default function ProductDetailScreen() {
  const params = useLocalSearchParams<{ id?: string; title?: string; price?: string }>();
  const title = params.title ?? "Product";
  const price = Number(params.price ?? 0);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Price</Text>
        <Text style={styles.value}>₹{price}</Text>
        <Text style={[styles.label, { marginTop: 12 }]}>Description</Text>
        <Text>High-quality product for your vehicle’s best performance.</Text>

        <Pressable style={styles.button} onPress={() => router.push("/cart")}>
          <Text style={styles.buttonText}>Add to Cart</Text>
        </Pressable>
      </View>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.link}>Go back</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: "700" },
  card: { padding: 14, borderRadius: 12, borderWidth: 1, borderColor: "#E5E7EB" },
  label: { fontWeight: "600" },
  value: { marginTop: 4, fontSize: 18, fontWeight: "700" },
  button: { marginTop: 16, backgroundColor: "#0A84FF", padding: 12, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "700" },
  link: { color: "#0A84FF", fontWeight: "600" },
});
