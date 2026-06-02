import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface AlkalineFood {
  name: string;
  ph: number;
  category: string;
}

const ALKALINE_FOODS: AlkalineFood[] = [
  { name: "Key Limes", ph: 9.0, category: "Fruits" },
  { name: "Lemons", ph: 9.0, category: "Fruits" },
  { name: "Watermelon", ph: 9.0, category: "Fruits" },
  { name: "Limes", ph: 8.5, category: "Fruits" },
  { name: "Mangoes", ph: 8.5, category: "Fruits" },
  { name: "Papayas", ph: 8.5, category: "Fruits" },
  { name: "Spinach", ph: 9.0, category: "Vegetables" },
  { name: "Kale", ph: 8.5, category: "Vegetables" },
  { name: "Cucumber", ph: 8.0, category: "Vegetables" },
  { name: "Broccoli", ph: 8.0, category: "Vegetables" },
  { name: "Celery", ph: 8.5, category: "Vegetables" },
  { name: "Avocado", ph: 8.0, category: "Vegetables" },
  { name: "Garlic", ph: 8.0, category: "Vegetables" },
  { name: "Almonds", ph: 8.0, category: "Nuts & Seeds" },
  { name: "Chia Seeds", ph: 8.0, category: "Nuts & Seeds" },
  { name: "Flax Seeds", ph: 7.5, category: "Nuts & Seeds" },
  { name: "Sea Moss", ph: 9.0, category: "Superfoods" },
  { name: "Spirulina", ph: 9.0, category: "Superfoods" },
  { name: "Wheatgrass", ph: 9.0, category: "Superfoods" },
  { name: "Moringa", ph: 9.0, category: "Superfoods" },
];

const ACIDIC_FOODS = [
  { name: "Processed Meats", ph: 4.5 },
  { name: "Sodas", ph: 3.0 },
  { name: "White Bread", ph: 5.0 },
  { name: "Alcohol", ph: 4.0 },
  { name: "Refined Sugar", ph: 4.5 },
  { name: "Coffee", ph: 5.0 },
];

const MORNING_ROUTINE = [
  { 
    icon: "sunrise" as const, 
    title: "Key Lime Water First Thing", 
    description: "Squeeze fresh key lime into room temp water. Drink 20 minutes before food to alkalize and kickstart digestion.",
    highlight: true,
  },
  { 
    icon: "coffee" as const, 
    title: "Copper Cup Water", 
    description: "Store water overnight in a copper cup. Copper naturally alkalizes water and provides trace minerals.",
    highlight: true,
  },
  { 
    icon: "sun" as const, 
    title: "Morning Supplements", 
    description: "Take sea moss gel, shilajit, or moringa with your morning water for maximum absorption.",
    highlight: false,
  },
  { 
    icon: "activity" as const, 
    title: "Light Movement", 
    description: "Gentle stretching or a short walk before breakfast activates your metabolism.",
    highlight: false,
  },
];

const SHOPPING_TIPS = [
  { icon: "check-circle" as const, title: "Choose Organic", description: "Organic produce has higher mineral content" },
  { icon: "check-circle" as const, title: "Eat Seasonal", description: "Seasonal foods are more nutrient-dense" },
  { icon: "check-circle" as const, title: "Go Green First", description: "Fill half your cart with leafy greens" },
  { icon: "check-circle" as const, title: "Avoid Processed", description: "Skip the inner aisles with packaged foods" },
];

const CATEGORIES = ["All", "Fruits", "Vegetables", "Nuts & Seeds", "Superfoods"];

export default function AlkalineScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredFoods = selectedCategory === "All" 
    ? ALKALINE_FOODS 
    : ALKALINE_FOODS.filter(f => f.category === selectedCategory);

  const getPhColor = (ph: number) => {
    if (ph >= 8.5) return theme.success;
    if (ph >= 7.5) return theme.primary;
    return theme.secondary;
  };

  const getAcidicColor = (ph: number) => {
    if (ph <= 4.0) return theme.error;
    return theme.warning;
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <ThemedText type="h2">Alkaline Food Guide</ThemedText>
      <ThemedText type="body" secondary style={{ marginTop: Spacing.xs }}>
        Your daily guide for balanced pH and optimal wellness
      </ThemedText>

      <View style={[styles.phScale, { backgroundColor: theme.backgroundDefault }]}>
        <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>pH Scale</ThemedText>
        <View style={styles.scaleBar}>
          <View style={[styles.scaleSection, { backgroundColor: "#E74C3C", flex: 1 }]} />
          <View style={[styles.scaleSection, { backgroundColor: "#F39C12", flex: 1 }]} />
          <View style={[styles.scaleSection, { backgroundColor: "#F1C40F", flex: 1 }]} />
          <View style={[styles.scaleSection, { backgroundColor: "#2ECC71", flex: 1 }]} />
          <View style={[styles.scaleSection, { backgroundColor: "#27AE60", flex: 1 }]} />
        </View>
        <View style={styles.scaleLabels}>
          <ThemedText type="caption">Acidic</ThemedText>
          <ThemedText type="caption">Neutral (7)</ThemedText>
          <ThemedText type="caption">Alkaline</ThemedText>
        </View>
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>Morning Alkaline Routine</ThemedText>
      <ThemedText type="body" secondary style={{ marginBottom: Spacing.md }}>
        Start your day right with these alkalizing practices
      </ThemedText>
      {MORNING_ROUTINE.map((item, index) => (
        <View 
          key={index}
          style={[
            styles.recommendationCard, 
            { backgroundColor: theme.backgroundDefault },
            item.highlight && { borderWidth: 1, borderColor: theme.primary }
          ]}
        >
          <View style={[styles.recIcon, { backgroundColor: item.highlight ? theme.primary + "30" : theme.primary + "20" }]}>
            <Feather name={item.icon} size={20} color={theme.primary} />
          </View>
          <View style={styles.recContent}>
            <ThemedText type="body" style={{ fontWeight: "600" }}>{item.title}</ThemedText>
            <ThemedText type="caption" secondary>{item.description}</ThemedText>
          </View>
          {item.highlight ? (
            <View style={[styles.starBadge, { backgroundColor: theme.gold + "20" }]}>
              <Feather name="star" size={12} color={theme.gold} />
            </View>
          ) : null}
        </View>
      ))}

      <View style={[styles.copperCard, { backgroundColor: "#B87333" + "15", borderColor: "#B87333" }]}>
        <View style={styles.copperHeader}>
          <Feather name="droplet" size={24} color="#B87333" />
          <ThemedText type="h4" style={{ marginLeft: Spacing.md, color: "#B87333" }}>Copper Cup Tip</ThemedText>
        </View>
        <ThemedText type="body" style={{ marginTop: Spacing.sm }}>
          Store water overnight in a copper cup or vessel. Copper naturally ionizes and alkalizes the water while adding beneficial trace minerals. Drink first thing in the morning for maximum benefits.
        </ThemedText>
        <View style={styles.copperBenefits}>
          <View style={[styles.copperBenefit, { backgroundColor: "#B87333" + "20" }]}>
            <ThemedText type="caption" style={{ color: "#B87333" }}>Alkalizes Water</ThemedText>
          </View>
          <View style={[styles.copperBenefit, { backgroundColor: "#B87333" + "20" }]}>
            <ThemedText type="caption" style={{ color: "#B87333" }}>Trace Minerals</ThemedText>
          </View>
          <View style={[styles.copperBenefit, { backgroundColor: "#B87333" + "20" }]}>
            <ThemedText type="caption" style={{ color: "#B87333" }}>Anti-bacterial</ThemedText>
          </View>
        </View>
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>Shopping Guide</ThemedText>
      <ThemedText type="body" secondary style={{ marginBottom: Spacing.md }}>
        Use this chart when buying or eating foods
      </ThemedText>
      <View style={[styles.shoppingGrid, { backgroundColor: theme.backgroundDefault }]}>
        {SHOPPING_TIPS.map((tip, index) => (
          <View 
            key={index}
            style={[
              styles.shoppingItem,
              index < SHOPPING_TIPS.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }
            ]}
          >
            <Feather name={tip.icon} size={18} color={theme.success} />
            <View style={styles.shoppingContent}>
              <ThemedText type="body" style={{ fontWeight: "500" }}>{tip.title}</ThemedText>
              <ThemedText type="caption" secondary>{tip.description}</ThemedText>
            </View>
          </View>
        ))}
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>Alkaline Foods Chart</ThemedText>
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

      <View style={[styles.foodGrid, { backgroundColor: theme.backgroundDefault }]}>
        {filteredFoods.map((food, index) => (
          <View 
            key={food.name}
            style={[
              styles.foodItem,
              index < filteredFoods.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }
            ]}
          >
            <View style={[styles.phBadge, { backgroundColor: getPhColor(food.ph) + "20" }]}>
              <ThemedText type="small" style={{ color: getPhColor(food.ph), fontWeight: "600" }}>
                {food.ph.toFixed(1)}
              </ThemedText>
            </View>
            <ThemedText type="body" style={{ flex: 1, marginLeft: Spacing.md }}>{food.name}</ThemedText>
            <ThemedText type="caption" secondary>{food.category}</ThemedText>
          </View>
        ))}
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>Foods to Avoid</ThemedText>
      <ThemedText type="body" secondary style={{ marginBottom: Spacing.md }}>
        These acidic foods can disrupt your pH balance
      </ThemedText>
      <View style={[styles.foodGrid, { backgroundColor: theme.backgroundDefault }]}>
        {ACIDIC_FOODS.map((food, index) => (
          <View 
            key={food.name}
            style={[
              styles.foodItem,
              index < ACIDIC_FOODS.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }
            ]}
          >
            <View style={[styles.phBadge, { backgroundColor: getAcidicColor(food.ph) + "20" }]}>
              <ThemedText type="small" style={{ color: getAcidicColor(food.ph), fontWeight: "600" }}>
                {food.ph.toFixed(1)}
              </ThemedText>
            </View>
            <ThemedText type="body" style={{ flex: 1, marginLeft: Spacing.md }}>{food.name}</ThemedText>
            <Feather name="x-circle" size={16} color={theme.error} />
          </View>
        ))}
      </View>

      <View style={[styles.tipCard, { backgroundColor: theme.primary + "10", borderColor: theme.primary }]}>
        <Feather name="info" size={20} color={theme.primary} />
        <ThemedText type="body" style={{ flex: 1, marginLeft: Spacing.md }}>
          Aim for 80% alkaline and 20% acidic foods in your diet for optimal health.
        </ThemedText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  phScale: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xl,
  },
  scaleBar: {
    flexDirection: "row",
    height: 24,
    borderRadius: 12,
    overflow: "hidden",
  },
  scaleSection: {
    height: "100%",
  },
  scaleLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: Spacing.sm,
  },
  sectionTitle: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  recommendationCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  recIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  recContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  starBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  copperCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginTop: Spacing.lg,
  },
  copperHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  copperBenefits: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  copperBenefit: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  shoppingGrid: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  shoppingItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
  },
  shoppingContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  categoriesContainer: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  categoryPill: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  foodGrid: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  foodItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
  },
  phBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    minWidth: 40,
    alignItems: "center",
  },
  tipCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginTop: Spacing.xl,
  },
});
