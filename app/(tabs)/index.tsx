// app/(tabs)/Home.tsx
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Alert,
  Animated,
  Modal,
  Pressable,
  Platform,
} from "react-native";
import * as Location from "expo-location";
import axios from "axios";
import { fetchProducts } from "../api/products";
import { Product } from "../../types";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { useCart } from "../../context/CartContext";

import logo from "../../assets/images/logo1.png";
import Banner1 from "../../assets/images/banner1.png";
import Banner2 from "../../assets/images/banner2.png";
import DiscountPoster from "../../assets/images/banner3.png";

const screenWidth = Dimensions.get("window").width;
const HEADER_HEIGHT = 150;
const BOTTOM_SAFE_PADDING = 100;

// ProductCard Component
const ProductCard: React.FC<{
  item: Product;
  onOpen: (p: Product) => void;
  onAdd: (p: Product) => void;
}> = React.memo(({ item, onOpen, onAdd }) => {
  const pressAnim = useRef(new Animated.Value(1)).current;

  const startPress = () =>
    Animated.spring(pressAnim, { toValue: 0.96, useNativeDriver: true }).start();
  const endPress = () =>
    Animated.spring(pressAnim, { toValue: 1, useNativeDriver: true }).start();

  const imgSrc =
    Array.isArray(item.images) && item.images.length > 0
      ? typeof item.images[0] === "string"
        ? item.images[0]
        : item.images[0]?.url ?? ""
      : "";
  return (
    <Pressable onPress={() => onOpen(item)} onPressIn={startPress} onPressOut={endPress}>
      <Animated.View style={[styles.card, { transform: [{ scale: pressAnim }] }]}>
        {imgSrc ? (
          <Image source={{ uri: imgSrc }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text>No Image</Text>
          </View>
        )}
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.price}>₹{item.price?.toLocaleString("en-IN")}</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => onAdd(item)}>
          <Text style={styles.addBtnText}>Add to Cart</Text>
        </TouchableOpacity>
      </Animated.View>
    </Pressable>
  );
});

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [location, setLocation] = useState<string>("Fetching location...");
  const [scrollX] = useState(new Animated.Value(0));
  const [productModalVisible, setProductModalVisible] = useState<boolean>(false);
  const [locationModalVisible, setLocationModalVisible] = useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [citySearch, setCitySearch] = useState<string>("");
  const [countryList, setCountryList] = useState<string[]>([]);
  const [verifyingLocation, setVerifyingLocation] = useState<boolean>(false);
  const router = useRouter();
  const banners = [Banner1, Banner2, DiscountPoster];

  // useCart from context (shared global cart)
  const { cart, addToCart } = useCart();

  useEffect(() => {
    (async () => {
      try {
        const productData = await fetchProducts();
        setProducts(productData || []);
        getCountries("https://countriesnow.space/api/v0.1/countries/");
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    })();
    getCurrentLocation();
  }, []);

  // {console.log("product",products)}

  const getCountries = async (url: string) => {
    try {
      const response = await axios.get(url);
      const indiaData = response.data.data.find((country: any) => country.country === "India");
      if (indiaData && indiaData.cities) {
        setCountryList(indiaData.cities);
      } else {
        console.error("India data not found in API response.");
        setCountryList([]);
      }
    } catch (error) {
      console.error("Error fetching cities:", error);
    }
  };

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocation("Permission denied");
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      if (!loc) {
        setLocation("Location unavailable");
        return;
      }

      const geo = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      if (geo && geo.length > 0) {
        const place = geo[0];
        const city = place.city || place.subregion || "Unknown City";
        const region = place.region || "Unknown Region";
        setLocation(`${city}, ${region}`);
      } else {
        setLocation(
          `${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(4)}`
        );
      }
    } catch (err) {
      console.error("Location fetching failed:", err);
      setLocation("Enable location");
    }
  };

  const handleSearch = (text: string) => setSearch(text);

  // Use addToCart from context. Merge quantities if needed here (simple push for now).
  const handleAddToCart = (product: Product) => {
    // Ensure a quantity field exists
    const itemToAdd = { ...product, quantity: product.quantity ?? 1 } as Product;
    addToCart(itemToAdd);
    Alert.alert("Added to Cart", `${product.title} has been added!`);
  };

  const openProductModal = (product: Product) => {
    setSelectedProduct(product);
    setProductModalVisible(true);
  };

  const handleSelectLocation = async (selectedCity: string) => {
    setVerifyingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Cannot verify location without access. Please enable location permissions in settings."
        );
        setVerifyingLocation(false);
        setLocationModalVisible(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      const geo = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      const liveCity = geo[0]?.city || geo[0]?.subregion;
      if (liveCity && liveCity.toLowerCase() === selectedCity.toLowerCase()) {
        setLocation(selectedCity);
        Alert.alert("Success!", `Location set to ${selectedCity}.`);
        setLocationModalVisible(false);
      } else {
        Alert.alert(
          "Location Mismatch",
          `Your live location appears to be in ${liveCity ?? "an unknown location"}, not ${selectedCity}. Do you want to set the location to ${liveCity ?? "your current location"}?`,
          [
            {
              text: "Yes",
              onPress: () => {
                setLocation(liveCity ?? "Unknown City");
                setLocationModalVisible(false);
              },
            },
            {
              text: "No",
              onPress: () => {
                setLocation("Verification failed, please try again.");
              },
              style: "cancel",
            },
          ]
        );
      }
    } catch (err) {
      console.error("Verification failed:", err);
      Alert.alert(
        "Verification Failed",
        "Could not verify your location. Please check your GPS and internet connection."
      );
    } finally {
      setVerifyingLocation(false);
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.description?.toLowerCase() ?? "").includes(search.toLowerCase())
  );

  const filteredCities = countryList.filter((city) =>
    city.toLowerCase().includes(citySearch.toLowerCase())
  );

  const groupedByCategory: Record<string, Product[]> = filteredProducts.reduce(
    (acc, product) => {
      const category = product.category ?? "Uncategorized";
      if (!acc[category]) acc[category] = [];
      acc[category].push(product);
      return acc;
    },
    {} as Record<string, Product[]>
  );

  const sortedCategories = Object.keys(groupedByCategory).sort((a, b) =>
    a.localeCompare(b)
  );

  const renderProductCategory = ({ item: category, index }: { item: string; index: number }) => (
    <View style={{ marginBottom: 22 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={styles.categoryTitle}>{category}</Text>
        <TouchableOpacity onPress={() => setExpandedCategory(expandedCategory === category ? null : category)}>
          <Text style={{ color: "#2874f0", fontWeight: "600", marginEnd: 10 }}>
            {expandedCategory === category ? "Show Less" : "See All"}
          </Text>
        </TouchableOpacity>
      </View>

      {expandedCategory === category ? (
        <View style={styles.fullListContainer}>
          {groupedByCategory[category].map((item, itemIndex) => (
            <ProductCard key={item.id ?? itemIndex.toString()} item={item} onOpen={openProductModal} onAdd={handleAddToCart} />
          ))}
        </View>
      ) : (
        <FlatList
          data={groupedByCategory[category].slice(0, 4)}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => item.id ?? index.toString()}
          renderItem={({ item }) => (
            <ProductCard item={item} onOpen={openProductModal} onAdd={handleAddToCart} />
          )}
          contentContainerStyle={{ paddingVertical: 6 }}
          ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
          scrollEnabled={false}
        />
      )}
      {index === 1 && (
        <View style={styles.midPageBanner}>
          <Image source={DiscountPoster} style={styles.discountPosterImage} resizeMode="cover" />
        </View>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2874f0" />
        <Text>PetroShop App loading.....</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.topHeader}>
          <Image source={logo} style={styles.logo} />
          <TouchableOpacity 
            style={styles.locationContainer} 
            onPress={() => setLocationModalVisible(true)}
          >
            <Text style={styles.locationText}>{location}</Text>
            <Text style={styles.selectDelivery}>Select delivery location</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push({ pathname: "./cart" })}
          >
            <Ionicons name="cart-outline" size={28} color="#fff" />
            {cart.length > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartCount}>{cart.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Search for products..."
            placeholderTextColor="#999"
            value={search}
            onChangeText={handleSearch}
            style={styles.searchInput}
          />
          {search !== "" && (
            <TouchableOpacity onPress={() => handleSearch("")}>
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
      </View>
      
      <FlatList
        data={sortedCategories}
        keyExtractor={(item) => item}
        renderItem={renderProductCategory}
        ListHeaderComponent={
          <>
            <View style={{ paddingTop: HEADER_HEIGHT + 20 }} />
            <Animated.ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
              scrollEventThrottle={16}
              style={styles.bannerContainer}
            >
              {banners.map((banner, idx) => (
                <Image key={idx} source={banner} style={styles.bannerImage} resizeMode="cover" />
              ))}
            </Animated.ScrollView>
          </>
        }
        contentContainerStyle={{ paddingBottom: BOTTOM_SAFE_PADDING, paddingHorizontal: 7 }}
      />
      
      {/* Product Modal */}
      <Modal visible={productModalVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setProductModalVisible(false)}>
              <Ionicons name="close" size={26} color="#333" />
            </TouchableOpacity>

            {selectedProduct && (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ alignItems: "center" }}>
                <Image
                  source={{
                    uri:
                      Array.isArray(selectedProduct.images) && selectedProduct.images.length > 0
                        ? typeof selectedProduct.images[0] === "string"
                          ? selectedProduct.images[0]
                          : selectedProduct.images[0]?.url ?? ""
                        : "",
                  }}
                  style={styles.modalImage}
                  resizeMode="contain"
                />
                <Text style={styles.modalTitle}>{selectedProduct.title}</Text>
                <Text style={styles.modalPrice}>₹{selectedProduct.price?.toLocaleString("en-IN")}</Text>
                <Text style={styles.modalDesc}>{selectedProduct.description}</Text>
                <TouchableOpacity
                  style={[styles.addBtn, { width: "80%", marginTop: 10 }]}
                  onPress={() => {
                    handleAddToCart(selectedProduct);
                    setProductModalVisible(false);
                  }}
                >
                  <Text style={styles.addBtnText}>Add to Cart</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Location Selection Modal */}
      <Modal visible={locationModalVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.locationModalContent}>
            <View style={styles.locationModalHeader}>
              <Text style={styles.locationModalTitle}>Select Your Location</Text>
              <TouchableOpacity onPress={() => setLocationModalVisible(false)}>
                <Ionicons name="close" size={26} color="#333" />
              </TouchableOpacity>
            </View>
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color="#666" style={{ marginRight: 8 }} />
              <TextInput
                placeholder="Search for a city..."
                placeholderTextColor="#999"
                value={citySearch}
                onChangeText={setCitySearch}
                style={styles.searchInput}
              />
            </View>
            {verifyingLocation ? (
              <View style={styles.verificationContainer}>
                <ActivityIndicator size="large" color="#2874f0" />
                <Text style={styles.verificationText}>Verifying location...</Text>
              </View>
            ) : (
              <FlatList
                data={filteredCities}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                  <TouchableOpacity onPress={() => handleSelectLocation(item)} style={styles.cityItem}>
                    <Text style={styles.cityText}>{item}</Text>
                  </TouchableOpacity>
                )}
                style={styles.cityList}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f2f5",
  },
  contentContainer: {
    // padding will be handled by ListHeaderComponent
    paddingBottom: BOTTOM_SAFE_PADDING,
  },
  header: {
    backgroundColor: "#2874f0",
    paddingTop: Platform.OS === "ios" ? 50 : 42,
    paddingHorizontal: 15,
    paddingBottom: 10,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 5.84,
    elevation: 10,
  },
  topHeader: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  logo: { width: 100, height: 50, resizeMode: "contain" },
  locationContainer: { flex: 15, marginLeft: 12 },
  locationText: { fontSize: 12, color: "#fff" },
  selectDelivery: { fontSize: 13, color: "#fff", fontWeight: "600" },
  cartBadge: { position: "absolute", right: -6, top: -6, backgroundColor: "red", borderRadius: 10, paddingHorizontal: 6, paddingVertical: 1 },
  cartCount: { color: "#fff", fontSize: 11, fontWeight: "700" },
  searchContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
  
    paddingHorizontal: 12,
    alignItems: "center",
    height: 44,
    marginTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  searchInput: { flex: 1, height: 40, fontSize: 14, color: "#000" },
  bannerContainer: {
    marginBottom: 18,
    borderRadius: 12,
    overflow: "hidden",
    marginHorizontal: 15,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  bannerImage: {
    width: screenWidth - 30,
    height: 150,
  },
  midPageBanner: {
    marginVertical: 18,
    marginHorizontal: 15,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  discountPosterImage: {
    width: screenWidth - 30,
    height: 120, // Adjust height as needed
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    width: (screenWidth / 2) - 30,
    marginVertical: 8,
    marginHorizontal: 8,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  image: { width: "100%", height: 140, borderRadius: 10, marginBottom: 8 },
  imagePlaceholder: { width: "100%", height: 140, borderRadius: 10, backgroundColor: "#eee", justifyContent: "center", alignItems: "center", marginBottom: 8 },
  title: { fontSize: 14, fontWeight: "700", marginBottom: 6, textAlign: "center" },
  price: { fontSize: 14, color: "green", fontWeight: "700", marginBottom: 8 },
  addBtn: {
    backgroundColor: "#2c84e2ff",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 4,
    width: "100%",
  },
  addBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  categoryTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  fullListContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  modalContainer: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center", alignItems: "center" },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: "90%",
    maxHeight: "85%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 12,
  },
  closeBtn: { position: "absolute", top: 8, right: 8, zIndex: 10 },
  modalImage: { width: "100%", height: 260, borderRadius: 10, marginBottom: 12 },
  modalTitle: { fontSize: 22, fontWeight: "bold", marginBottom: 8, textAlign: "center" },
  modalPrice: { fontSize: 16, color: "green", fontWeight: "700", marginBottom: 8, textAlign: "center" },
  modalDesc: { fontSize: 16, color: "#555", textAlign: "center", lineHeight: 22 },
  locationModalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: "90%",
    maxHeight: "85%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 12,
  },
  locationModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  locationModalTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  cityList: {
    marginTop: 10,
  },
  cityItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  cityText: {
    fontSize: 16,
    color: "#333",
  },
  verificationContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  verificationText: {
    marginTop: 10,
    fontSize: 16,
    color: "#555",
  },
});

