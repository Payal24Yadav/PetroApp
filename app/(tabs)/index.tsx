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
import { fetchProducts } from "../../src/products";
import { Product } from "../../types";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { CartItem, useCart } from "../../context/CartContext";
import { useUser } from "../../context/UserContext";
import logo from "../../assets/images/logo1.png";
const banner1 = require("../../assets/images/banner1.jpg");
const banner2= require("../../assets/images/banner2.jpg");
const discountPoster= require("../../assets/images/banner3.jpg");
const screenWidth = Dimensions.get("window").width;
const screenHeight = Dimensions.get("window").height; // Added for better modal sizing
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
    Animated.spring(pressAnim, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  const endPress = () =>
    Animated.spring(pressAnim, { toValue: 1, useNativeDriver: true }).start();

  const imgSrc =
    Array.isArray(item.images) && item.images.length > 0
      ? typeof item.images[0] === "string"
        ? item.images[0]
        : item.images[0]?.url ?? ""
      : "";
  return (
    <Pressable
      onPress={() => onOpen(item)}
      onPressIn={startPress}
      onPressOut={endPress}
    >
      <Animated.View
        style={[styles.card, { transform: [{ scale: pressAnim }] }]}
      >
        {imgSrc ? (
          <Image
            source={{ uri: imgSrc }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text>No Image</Text>
          </View>
        )}
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.price}>
          ₹
          {item.selectedVariant
            ? item.selectedVariant.price.toLocaleString("en-IN")
            : item.variants?.length
            ? item.variants
                .reduce(
                  (min, v) => (v.price < min.price ? v : min),
                  item.variants[0]
                )
                .price.toLocaleString("en-IN")
            : item.price?.toLocaleString("en-IN")}
        </Text>

        {/* The Add to Cart button is commented out here as the primary action is to open the modal */}
        {/* <TouchableOpacity style={styles.addBtn} onPress={() => onAdd(item)}>
                    <Text style={styles.addBtnText}>Add to Cart</Text>
                </TouchableOpacity> */}
      </Animated.View>
    </Pressable>
  );
});

const mapProductToCartItem = (product: Product): CartItem => {
  // Ensure that if variants exist, a selection is made or the first one is used
  let variant = product.selectedVariant;
  if (!variant && product.variants?.length) {
    // Fallback: If no variant is selected in the modal, use the first one available
    variant = product.variants[0];
  }

  const item: CartItem = {
    id: product._id || `temp-id-${Date.now()}`, // ensure id is always string
    title: product.title + (variant ? ` (${variant.size})` : ""),
    price: variant ? variant.price : product.price,
    images: product.images ?? [],
    quantity: 1,
    variant: variant
      ? {
          ...variant,
          // Ensure ID exists for the variant object itself
          _id: variant._id || `v-temp-id-${Date.now()}`,
          price: variant.price,
        }
      : undefined,
  };
  return item;
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [location, setLocation] = useState<string>("Fetching location...");
  const [scrollX] = useState(new Animated.Value(0));
  const [productModalVisible, setProductModalVisible] =
    useState<boolean>(false);
  const [locationModalVisible, setLocationModalVisible] =
    useState<boolean>(false);
  // Use an object state to ensure re-render when selectedVariant changes
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [citySearch, setCitySearch] = useState<string>("");
  const [countryList, setCountryList] = useState<string[]>([]);
  const [verifyingLocation, setVerifyingLocation] = useState<boolean>(false);
  const { user } = useUser();
  const router = useRouter();
  const banners = [banner1, banner2, discountPoster];

  // useCart from context (shared global cart)
  const { cart, addToCart } = useCart();

  useEffect(() => {
    (async () => {
      try {
        const productData = await fetchProducts();
        // Assign a default selected variant if variants exist
        const initialProducts = productData.map((p) => {
          if (p.variants?.length && !p.selectedVariant) {
            return {
              ...p,
              selectedVariant: p.variants.reduce(
                (min, v) => (v.price < min.price ? v : min),
                p.variants[0]
              ),
            };
          }
          return p;
        });
        setProducts(initialProducts || []);
        getCountries("https://countriesnow.space/api/v0.1/countries/");
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    })();
    getCurrentLocation();
  }, []);

  const getCountries = async (url: string) => {
    try {
      const response = await axios.get(url);
      const indiaData = response.data.data.find(
        (country: any) => country.country === "India"
      );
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
          `${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(
            4
          )}`
        );
      }
    } catch (err) {
      console.error("Location fetching failed:", err);
      setLocation("Enable location");
    }
  };

  const handleSearch = (text: string) => setSearch(text);

  // Replace handleAddToCart with this
  const handleAddToCart = (product: Product) => {
    //  Check if user is logged in or not
    if (!user) {
      Alert.alert("Login Required", "Please login to add items to your cart.", [
        {
          text: "Go to Login",
          onPress: () => router.push("/login"),
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]);
      return; // ❌ Stop here if user is not logged in
    }

    //  Apply default variant if none is selected
    if (product.variants?.length && !product.selectedVariant) {
      product.selectedVariant = product.variants.reduce(
        (min, v) => (v.price < min.price ? v : min),
        product.variants[0]
      );
    }

    //  Add product to cart
    const itemToAdd = mapProductToCartItem(product);
    console.log("Adding to cart item:", itemToAdd);
    addToCart(itemToAdd);

    //  Show confirmation
    Alert.alert("Added to Cart", `${itemToAdd.title} has been added!`);
  };

  const openProductModal = (product: Product) => {
    // Ensure the product opened in the modal has a mutable copy for variant selection
    setSelectedProduct({ ...product });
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
          `Your live location appears to be in ${
            liveCity ?? "an unknown location"
          }, not ${selectedCity}. Do you want to set the location to ${
            liveCity ?? "your current location"
          }?`,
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

  const renderProductCategory = ({
    item: category,
    index,
  }: {
    item: string;
    index: number;
  }) => (
    <View style={{ marginBottom: 22 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text style={styles.categoryTitle}>{category}</Text>
        <TouchableOpacity
          onPress={() =>
            setExpandedCategory(expandedCategory === category ? null : category)
          }
        >
          <Text style={{ color: "#2874f0", fontWeight: "600", marginEnd: 10 }}>
            {expandedCategory === category ? "Show Less" : "See All"}
          </Text>
        </TouchableOpacity>
      </View>

      {expandedCategory === category ? (
        <View style={styles.fullListContainer}>
          {groupedByCategory[category].map((item, itemIndex) => (
            <ProductCard
              key={item._id ?? itemIndex.toString()}
              item={item}
              onOpen={openProductModal}
              onAdd={handleAddToCart}
            />
          ))}
        </View>
      ) : (
        <FlatList
          data={groupedByCategory[category].slice(0, 4)}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => item._id ?? index.toString()}
          renderItem={({ item }) => (
            <ProductCard
              item={item}
              onOpen={openProductModal}
              onAdd={handleAddToCart}
            />
          )}
          contentContainerStyle={{ paddingVertical: 6, paddingHorizontal: 7 }}
          ItemSeparatorComponent={() => <View style={{ width: 10 }} />}
          // scrollEnabled={false} // Removed for horizontal scroll
        />
      )}
      {index === 1 && (
        <View style={styles.midPageBanner}>
          <Image
            source={discountPoster}
            style={styles.discountPosterImage}
            resizeMode="cover"
          />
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
      {/* Header (Absolute Positioning) */}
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
          <TouchableOpacity onPress={() => router.push({ pathname: "./cart" })}>
            <Ionicons name="cart-outline" size={28} color="#fff" />
            {cart.length > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartCount}>{cart.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={20}
            color="#666"
            style={{ marginRight: 8 }}
          />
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
              onScroll={Animated.event(
                [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                { useNativeDriver: false }
              )}
              scrollEventThrottle={16}
              style={styles.bannerContainer}
            >
              {banners.map((banner, idx) => (
                <Image
                  key={idx}
                  source={banner}
                  style={styles.bannerImage}
                  resizeMode="cover"
                />
              ))}
            </Animated.ScrollView>
          </>
        }
        contentContainerStyle={{
          paddingBottom: BOTTOM_SAFE_PADDING,
          paddingHorizontal: 0,
        }}
      />

      {/* Product Modal (Fixed Height, No Scroll) - FIXED */}
      <Modal visible={productModalVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setProductModalVisible(false)}
            >
              <Ionicons name="close" size={26} color="#333" />
            </TouchableOpacity>

            {selectedProduct && (
              <View style={styles.modalDetailsWrapper}>
                {/* Scrollable Content Area (Image, Title, Price, Description) */}
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  style={styles.scrollableContent}
                  contentContainerStyle={{ alignItems: "center" }}
                >
                  <Image
                    source={
                      Array.isArray(selectedProduct.images) &&
                      selectedProduct.images.length > 0
                        ? typeof selectedProduct.images[0] === "string"
                          ? { uri: selectedProduct.images[0] }
                          : selectedProduct.images[0]?.url
                          ? { uri: selectedProduct.images[0].url }
                          : require("../../assets/images/logo1.png") // fallback image
                        : require("../../assets/images/logo1.png") // fallback image
                    }
                    style={styles.modalImage}
                    resizeMode="contain"
                  />

                  <Text style={styles.modalTitle} numberOfLines={2}>
                    {selectedProduct.title}
                  </Text>

                  <Text style={styles.modalPrice}>
                    ₹
                    {selectedProduct.selectedVariant
                      ? selectedProduct.selectedVariant.price.toLocaleString(
                          "en-IN"
                        )
                      : selectedProduct.variants?.length
                      ? selectedProduct.variants
                          .reduce(
                            (min, v) => (v.price < min.price ? v : min),
                            selectedProduct.variants[0]
                          )
                          .price.toLocaleString("en-IN")
                      : selectedProduct.price?.toLocaleString("en-IN")}
                  </Text>

                  <View style={styles.modalDescriptionInner}>
                    <Text style={styles.modalDesc}>
                      {selectedProduct.description}
                    </Text>
                  </View>
                </ScrollView>

                {/* Fixed Bottom Area (Variants and Button) */}
                <View style={styles.fixedBottomContainer}>
                  {/* Variants selection */}
                  {selectedProduct.variants?.length ? (
                    <View style={styles.variantSelectionContainer}>
                      <Text style={styles.variantSelectionTitle}>
                        Select Variant:
                      </Text>
                      <ScrollView
                        horizontal={true}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ alignItems: "center" }}
                      >
                        {selectedProduct.variants.map((v) => (
                          <TouchableOpacity
                            key={v._id ?? v.size}
                            style={[
                              styles.variantButton,
                              selectedProduct.selectedVariant?._id === v._id
                                ? styles.variantButtonSelected
                                : {},
                            ]}
                            onPress={() => {
                              setSelectedProduct((prev) => {
                                if (!prev) return null;
                                return { ...prev, selectedVariant: v };
                              });
                            }}
                          >
                            <Text
                              style={{
                                fontSize: 13,
                                color:
                                  selectedProduct.selectedVariant?._id === v._id
                                    ? "#2874f0"
                                    : "#333",
                              }}
                            >
                              {v.size}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>
                  ) : null}

                  <TouchableOpacity
                    style={styles.modalAddBtn} // Use dedicated modal style for spacing
                    onPress={() => {
                      handleAddToCart(selectedProduct);
                      setProductModalVisible(false);
                    }}
                  >
                    {user ? (
                      <TouchableOpacity
                        style={styles.addBtn}
                        onPress={() => handleAddToCart(selectedProduct)}
                      >
                        <Text style={styles.addBtnText}>Add to Cart</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={[styles.addBtn, { backgroundColor: "#10316B" }]}
                        onPress={() => router.push("/login")}
                      >
                        <Text style={styles.addBtnText}>Login to Buy</Text>
                      </TouchableOpacity>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Location Selection Modal */}
      <Modal visible={locationModalVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.locationModalContent}>
            <View style={styles.locationModalHeader}>
              <Text style={styles.locationModalTitle}>
                Select Your Location
              </Text>
              <TouchableOpacity onPress={() => setLocationModalVisible(false)}>
                <Ionicons name="close" size={26} color="#333" />
              </TouchableOpacity>
            </View>
            <View style={styles.searchContainer}>
              <Ionicons
                name="search"
                size={20}
                color="#666"
                style={{ marginRight: 8 }}
              />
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
                <Text style={styles.verificationText}>
                  Verifying location...
                </Text>
              </View>
            ) : (
              <FlatList
                data={filteredCities}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => handleSelectLocation(item)}
                    style={styles.cityItem}
                  >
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
    backgroundColor: "#10316B",
    paddingTop: Platform.OS === "ios" ? 50 : 42,
    paddingHorizontal: 15,
    paddingBottom: 8,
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
  cartBadge: {
    position: "absolute",
    right: -6,
    top: -6,
    backgroundColor: "red",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  cartCount: { color: "#fff", fontSize: 11, fontWeight: "700" },
  searchContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",

    paddingHorizontal: 12,
    alignItems: "center",
    height: 44,
    marginTop: 8,
    borderRadius: 8, // Added border radius for search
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
    marginHorizontal: 18,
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
    height: 160, // Adjust height as needed
  },
  // *** PRODUCT CARD STYLES ***
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 10,
    width: screenWidth / 2 - 20,
    height: 250, // FIXED CARD HEIGHT
    marginVertical: 8,
    marginHorizontal: 5,
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  image: {
    width: "100%",
    height: 120, // FIXED IMAGE HEIGHT
    borderRadius: 10,
    marginBottom: 4,
    resizeMode: "cover",
  },
  imagePlaceholder: {
    width: "100%",
    height: 120,
    borderRadius: 10,
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
    textAlign: "center",
    flexGrow: 0,
  },
  price: { fontSize: 14, color: "green", fontWeight: "700", marginBottom: 4 },
  addBtn: {
    backgroundColor: "#10316B",

    borderRadius: 8,
    alignItems: "center",
    marginTop: 2,
    width: "100%",
  },
  //     addBtn: {
  //   backgroundColor: "#007AFF",
  //   paddingVertical: 12,
  //   borderRadius: 10,
  //   alignItems: "center",
  //   justifyContent: "center",
  //   marginTop: 10,
  // },
  addBtnText: { color: "#fff", fontWeight: "600", fontSize: 20 }, // Slightly larger text for buttons
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  categoryTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    marginLeft: 10,
  },
  fullListContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    paddingHorizontal: 5,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  // *** PRODUCT MODAL STYLES (Fixed for stability) ***
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 15,
    width: "90%",
    maxHeight: screenHeight * 0.85,
    minHeight: screenHeight * 0.65,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 12,
  },
  modalDetailsWrapper: {
    flex: 1, // Main container to manage flexible content and fixed footer
  },
  scrollableContent: {
    flex: 1, // Allows content area to scroll if description is long
    paddingBottom: 10, // Small bottom padding inside the scrollable view
  },
  fixedBottomContainer: {
    // This is the fixed area at the bottom for the variant selector and button
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    alignItems: "center",
  },
  closeBtn: { position: "absolute", top: 10, right: 10, zIndex: 10 },
  modalImage: {
    width: "90%",
    height: 200,
    borderRadius: 10,
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 5,
    textAlign: "center",
    color: "#333",
    width: "100%",
    paddingHorizontal: 10,
  },
  modalPrice: {
    fontSize: 20,
    color: "#10316B",
    fontWeight: "700",
    marginBottom: 10,
    textAlign: "center",
  },
  modalDescriptionInner: {
    width: "95%",
    marginBottom: 10,
    paddingHorizontal: 5,
    // Removed max height and inner scroll view from the previous attempt
    // as the outer scroll view (scrollableContent) handles it better.
  },
  modalDesc: {
    fontSize: 14,
    color: "#555",
    textAlign: "center",
    lineHeight: 18,
  },
  // Variant Selection Styles
  variantSelectionContainer: {
    marginVertical: 5,
    width: "95%",
  },
  variantSelectionTitle: {
    fontWeight: "600",
    marginBottom: 8,
    fontSize: 15,
    color: "#333",
  },
  variantButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginEnd: 8,
    backgroundColor: "#f9f9f9",
  },
  variantButtonSelected: {
    borderColor: "#10316B",
    borderWidth: 2,
    backgroundColor: "#e6f0ff",
  },
  modalAddBtn: {
    backgroundColor: "#10316B",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: "center",
    width: "95%",
    marginTop: 15,
    shadowColor: "#10316B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  // Location Modal Styles (Kept the same)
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
