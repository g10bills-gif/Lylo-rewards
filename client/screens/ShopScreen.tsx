import React, { useState } from "react";
import { View, FlatList, StyleSheet, Pressable, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { CATEGORIES, PRODUCTS, Product } from "@/data/products";

export default function ShopScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredProducts = selectedCategory === "All" 
    ? PRODUCTS 
    : PRODUCTS.filter(p => p.category === selectedCategory);

  const renderProduct = ({ item, index }: { item: Product; index: number }) => {
    const isLeft = index % 2 === 0;
    return (
      <Pressable
        style={[
          styles.productCard,
          { 
            backgroundColor: theme.backgroundDefault,
            marginLeft: isLeft ? 0 : Spacing.sm,
            marginRight: isLeft ? Spacing.sm : 0,
          }
        ]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          navigation.navigate("ProductDetail", { productId: item.id });
        }}
      >
        <View style={[styles.productImageContainer, { backgroundColor: theme.backgroundSecondary }]}>
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.productImage}
            contentFit="contain"
            transition={200}
          />
        </View>
        <View style={[styles.pointsBadge, { backgroundColor: theme.gold }]}>
          <ThemedText type="caption" style={{ color: "#FFFFFF", fontWeight: "600" }}>+{item.points}</ThemedText>
        </View>
        {item.originalPrice ? (
          <View style={[styles.saleBadge, { backgroundColor: theme.error }]}>
            <ThemedText type="caption" style={{ color: "#FFFFFF", fontWeight: "600" }}>SALE</ThemedText>
          </View>
        ) : null}
        <ThemedText type="caption" secondary style={styles.category}>{item.category}</ThemedText>
        <ThemedText type="body" style={styles.productName} numberOfLines={2}>{item.name}</ThemedText>
        <View style={styles.ratingRow}>
          <Feather name="star" size={12} color={theme.gold} />
          <ThemedText type="caption" style={{ marginLeft: 4 }}>{item.rating}</ThemedText>
          <ThemedText type="caption" secondary style={{ marginLeft: 4 }}>({item.reviews})</ThemedText>
        </View>
        <View style={styles.priceRow}>
          <ThemedText type="h4" style={{ color: theme.primary }}>${item.price.toFixed(2)}</ThemedText>
          {item.originalPrice ? (
            <ThemedText type="caption" style={styles.originalPrice}>${item.originalPrice.toFixed(2)}</ThemedText>
          ) : null}
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <View style={{ paddingTop: headerHeight }}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
        >
          {CATEGORIES.map((category) => (
            <Pressable
              key={category}
              style={[
                styles.categoryPill,
                { 
                  backgroundColor: selectedCategory === category ? theme.primary : theme.backgroundDefault,
                  borderColor: selectedCategory === category ? theme.primary : theme.border,
                }
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                setSelectedCategory(category);
              }}
            >
              <ThemedText 
                type="small" 
                style={{ 
                  color: selectedCategory === category ? "#FFFFFF" : theme.text,
                  fontWeight: selectedCategory === category ? "600" : "400",
                }}
              >
                {category}
              </ThemedText>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={{
          paddingTop: Spacing.lg,
          paddingBottom: tabBarHeight + Spacing.xl,
          paddingHorizontal: Spacing.lg,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={styles.row}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  categoriesContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  categoryPill: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    marginRight: Spacing.sm,
  },
  row: {
    marginBottom: Spacing.md,
  },
  productCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  productImageContainer: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
    overflow: "hidden",
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  pointsBadge: {
    position: "absolute",
    top: Spacing.md + 4,
    right: Spacing.md + 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  saleBadge: {
    position: "absolute",
    top: Spacing.md + 4,
    left: Spacing.md + 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  category: {
    marginBottom: 2,
  },
  productName: {
    marginBottom: Spacing.xs,
    minHeight: 40,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.xs,
    gap: Spacing.sm,
  },
  originalPrice: {
    textDecorationLine: "line-through",
    opacity: 0.5,
  },
});
