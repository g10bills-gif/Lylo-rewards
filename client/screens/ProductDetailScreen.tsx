import React, { useState } from "react";
import { View, ScrollView, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { getProductById, PRODUCTS } from "@/data/products";

const REVIEWS = [
  { id: "r1", author: "Mike S.", rating: 5, text: "Amazing product! Noticed a difference within the first week.", date: "2 weeks ago" },
  { id: "r2", author: "Sarah L.", rating: 4, text: "Good quality, fast shipping. Will order again.", date: "1 month ago" },
  { id: "r3", author: "James T.", rating: 5, text: "Best I've tried. Natural ingredients and great results.", date: "1 month ago" },
];

export default function ProductDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const route = useRoute<RouteProp<RootStackParamList, "ProductDetail">>();
  const { theme } = useTheme();

  const productId = route.params?.productId || "irish-sea-moss-gel";
  const product = getProductById(productId) || PRODUCTS[0];

  const [addedToCart, setAddedToCart] = useState(false);
  const buttonScale = useSharedValue(1);

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const handleAddToCart = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    buttonScale.value = withSequence(
      withSpring(0.95, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );
    setAddedToCart(true);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: 100 + insets.bottom,
          paddingHorizontal: Spacing.lg,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.imageContainer, { backgroundColor: theme.backgroundSecondary }]}>
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.productImage}
            contentFit="contain"
            transition={300}
          />
          <View style={[styles.pointsBadge, { backgroundColor: theme.gold }]}>
            <Feather name="award" size={14} color="#FFFFFF" />
            <ThemedText type="body" style={{ color: "#FFFFFF", fontWeight: "600", marginLeft: 4 }}>
              +{product.points} points
            </ThemedText>
          </View>
          {product.originalPrice ? (
            <View style={[styles.saleBadge, { backgroundColor: theme.error }]}>
              <ThemedText type="small" style={{ color: "#FFFFFF", fontWeight: "600" }}>
                {Math.round((1 - product.price / product.originalPrice) * 100)}% OFF
              </ThemedText>
            </View>
          ) : null}
        </View>

        <ThemedText type="caption" secondary style={styles.category}>{product.category}</ThemedText>
        <ThemedText type="h1" style={styles.productName}>{product.name}</ThemedText>

        <View style={styles.ratingRow}>
          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Feather
                key={star}
                name="star"
                size={16}
                color={star <= Math.floor(product.rating) ? theme.gold : theme.border}
                style={{ marginRight: 2 }}
              />
            ))}
          </View>
          <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>{product.rating}</ThemedText>
          <ThemedText type="body" secondary style={{ marginLeft: 4 }}>({product.reviews} reviews)</ThemedText>
        </View>

        <View style={styles.priceRow}>
          <ThemedText type="h2" style={{ color: theme.primary }}>${product.price.toFixed(2)}</ThemedText>
          {product.originalPrice ? (
            <ThemedText type="h4" style={styles.originalPrice}>${product.originalPrice.toFixed(2)}</ThemedText>
          ) : null}
        </View>

        <ThemedText type="body" style={styles.description}>{product.description}</ThemedText>

        <ThemedText type="h3" style={styles.sectionTitle}>Benefits</ThemedText>
        <View style={[styles.benefitsList, { backgroundColor: theme.backgroundDefault }]}>
          {product.benefits.map((benefit, index) => (
            <View 
              key={index} 
              style={[
                styles.benefitRow,
                index < product.benefits.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }
              ]}
            >
              <View style={[styles.benefitIcon, { backgroundColor: theme.primary + "20" }]}>
                <Feather name="check" size={14} color={theme.primary} />
              </View>
              <ThemedText type="body" style={{ flex: 1 }}>{benefit}</ThemedText>
            </View>
          ))}
        </View>

        <ThemedText type="h3" style={styles.sectionTitle}>How to Use</ThemedText>
        <Card style={{ backgroundColor: theme.backgroundDefault }}>
          <ThemedText type="body">{product.usage}</ThemedText>
        </Card>

        <ThemedText type="h3" style={styles.sectionTitle}>Customer Reviews</ThemedText>
        {REVIEWS.map((review) => (
          <View 
            key={review.id} 
            style={[styles.reviewCard, { backgroundColor: theme.backgroundDefault }]}
          >
            <View style={styles.reviewHeader}>
              <View style={[styles.reviewAvatar, { backgroundColor: theme.primary + "20" }]}>
                <ThemedText type="body" style={{ color: theme.primary, fontWeight: "600" }}>
                  {review.author.charAt(0)}
                </ThemedText>
              </View>
              <View style={styles.reviewInfo}>
                <ThemedText type="body" style={{ fontWeight: "600" }}>{review.author}</ThemedText>
                <View style={styles.reviewStars}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Feather
                      key={star}
                      name="star"
                      size={12}
                      color={star <= review.rating ? theme.gold : theme.border}
                    />
                  ))}
                </View>
              </View>
              <ThemedText type="caption" secondary>{review.date}</ThemedText>
            </View>
            <ThemedText type="body" style={{ marginTop: Spacing.sm }}>{review.text}</ThemedText>
          </View>
        ))}
      </ScrollView>

      <Animated.View 
        style={[
          styles.footer,
          { 
            backgroundColor: theme.backgroundRoot,
            paddingBottom: insets.bottom + Spacing.lg,
            borderTopColor: theme.border,
          },
          buttonAnimatedStyle,
        ]}
      >
        <View style={styles.footerContent}>
          <View>
            <ThemedText type="h2" style={{ color: theme.primary }}>${product.price.toFixed(2)}</ThemedText>
            <ThemedText type="caption" style={{ color: theme.gold }}>+{product.points} points</ThemedText>
          </View>
          <Button 
            onPress={handleAddToCart} 
            style={[styles.addButton, addedToCart && { backgroundColor: theme.success }]}
            disabled={addedToCart}
          >
            {addedToCart ? "Added to Cart" : "Add to Cart"}
          </Button>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    marginBottom: Spacing.lg,
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  pointsBadge: {
    position: "absolute",
    top: Spacing.md,
    right: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  saleBadge: {
    position: "absolute",
    top: Spacing.md,
    left: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  category: {
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  productName: {
    marginTop: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  stars: {
    flexDirection: "row",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  originalPrice: {
    textDecorationLine: "line-through",
    opacity: 0.5,
  },
  description: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  benefitsList: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
  },
  benefitIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  reviewCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  reviewAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  reviewInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  reviewStars: {
    flexDirection: "row",
    marginTop: 2,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderTopWidth: 1,
  },
  footerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  addButton: {
    flex: 1,
    marginLeft: Spacing.lg,
  },
});
