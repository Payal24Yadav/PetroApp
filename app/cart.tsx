// // app/cart.tsx
// import { Link } from "expo-router";
// import { FlatList, SafeAreaView, StyleSheet, Text, View } from "react-native";

// const CART_ITEMS = [
//   { id: "2", title: "Engine Oil 5W-30", price: 899, qty: 1 },
// ];

// export default function CartScreen() {
//   const total = CART_ITEMS.reduce((sum, i) => sum + i.price * i.qty, 0);

//   return (
//     <SafeAreaView style={styles.container}>
//       <Text style={styles.title}>Your Cart</Text>
//       <FlatList
//         data={CART_ITEMS}
//         keyExtractor={(item) => item.id}
//         renderItem={({ item }) => (
//           <View style={styles.item}>
//             <Text style={styles.itemTitle}>{item.title}</Text>
//             <Text>Qty: {item.qty}</Text>
//             <Text style={styles.price}>₹{item.price}</Text>
//           </View>
//         )}
//         ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
//         ListEmptyComponent={<Text>Your cart is empty.</Text>}
//         contentContainerStyle={{ paddingBottom: 24 }}
//       />
//       <View style={styles.footer}>
//         <Text style={styles.total}>Total: ₹{total}</Text>
//         <Link href="/" style={styles.link}>
//           Continue shopping
//         </Link>
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, padding: 16, gap: 12 },
//   title: { fontSize: 22, fontWeight: "700" },
//   item: { padding: 14, borderRadius: 12, borderWidth: 1, borderColor: "#E5E7EB" },
//   itemTitle: { fontSize: 16, fontWeight: "600" },
//   price: { marginTop: 4, fontWeight: "600" },
//   footer: { marginTop: "auto", borderTopWidth: 1, borderTopColor: "#E5E7EB", paddingTop: 12, gap: 8 },
//   total: { fontSize: 18, fontWeight: "700" },
//   link: { color: "#0A84FF", fontWeight: "600" },
// });
