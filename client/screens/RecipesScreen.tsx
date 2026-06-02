import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface Recipe {
  id: string;
  name: string;
  category: string;
  time: number;
  servings: number;
  calories: number;
  ingredients: string[];
  instructions: string[];
  benefits: string[];
  productLink?: string;
  image: string;
}

const RECIPES: Recipe[] = [
  {
    id: "1",
    name: "Daily Sea Moss Gel",
    category: "Sea Moss",
    time: 30,
    servings: 14,
    calories: 15,
    image: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=400",
    ingredients: [
      "1 oz dried sea moss",
      "Spring water for soaking",
      "2 cups spring water for blending",
      "Glass jar for storage",
    ],
    instructions: [
      "Rinse dried sea moss thoroughly to remove salt and debris",
      "Soak in spring water for 12-24 hours until doubled in size",
      "Drain and rinse the expanded sea moss",
      "Add to blender with 2 cups fresh spring water",
      "Blend until completely smooth and creamy",
      "Transfer to glass jar and refrigerate",
      "Gel will set in 2-4 hours - use within 2-3 weeks",
    ],
    benefits: ["92 minerals", "Thyroid support", "Gut health", "Immune boost"],
    productLink: "sea-moss",
  },
  {
    id: "2",
    name: "Sea Moss Smoothie Bowl",
    category: "Sea Moss",
    time: 10,
    servings: 1,
    calories: 320,
    image: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=400",
    ingredients: [
      "2 tbsp sea moss gel",
      "1 frozen banana",
      "1/2 cup frozen berries",
      "1/2 cup almond milk",
      "1 tbsp chia seeds",
      "Granola for topping",
    ],
    instructions: [
      "Blend sea moss gel, frozen banana, berries, and almond milk until smooth",
      "Pour into a bowl",
      "Top with chia seeds and granola",
      "Add fresh fruit if desired",
    ],
    benefits: ["92 minerals", "Energy boost", "Digestive health"],
    productLink: "sea-moss",
  },
  {
    id: "3",
    name: "Sea Moss Face Mask",
    category: "Sea Moss",
    time: 5,
    servings: 1,
    calories: 0,
    image: "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=400",
    ingredients: [
      "2 tbsp sea moss gel",
      "1 tsp raw honey",
      "1 tsp turmeric powder",
      "1 tsp lemon juice",
    ],
    instructions: [
      "Mix sea moss gel with honey in a small bowl",
      "Add turmeric and lemon juice, stir until smooth",
      "Apply evenly to clean face avoiding eye area",
      "Leave on for 15-20 minutes",
      "Rinse with warm water and pat dry",
    ],
    benefits: ["Collagen support", "Skin hydration", "Anti-aging"],
    productLink: "sea-moss",
  },
  {
    id: "4",
    name: "Moringa Power Smoothie",
    category: "Moringa",
    time: 5,
    servings: 1,
    calories: 280,
    image: "https://images.unsplash.com/photo-1638176066666-ffb2f013c7dd?w=400",
    ingredients: [
      "1 tsp moringa powder",
      "1 frozen banana",
      "1 cup spinach",
      "1 cup almond milk",
      "1 tbsp almond butter",
      "1 tsp honey or maple syrup",
    ],
    instructions: [
      "Add all ingredients to blender",
      "Blend on high for 60 seconds until smooth",
      "Adjust sweetness to taste",
      "Serve immediately for best nutrition",
    ],
    benefits: ["High in iron", "Natural energy", "Vitamin A & C", "Antioxidants"],
    productLink: "moringa",
  },
  {
    id: "5",
    name: "Moringa Morning Tea",
    category: "Moringa",
    time: 10,
    servings: 1,
    calories: 5,
    image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400",
    ingredients: [
      "1 tsp moringa powder",
      "1 cup hot water (not boiling)",
      "1/2 tsp honey",
      "Squeeze of lemon",
      "Fresh mint leaves (optional)",
    ],
    instructions: [
      "Heat water to about 80C (175F) - not boiling to preserve nutrients",
      "Add moringa powder to cup",
      "Pour hot water and whisk vigorously until dissolved",
      "Add honey and lemon to taste",
      "Garnish with mint leaves if desired",
    ],
    benefits: ["Detoxifying", "Energy without caffeine", "Nutrient-dense start"],
    productLink: "moringa",
  },
  {
    id: "6",
    name: "Moringa Energy Balls",
    category: "Moringa",
    time: 15,
    servings: 12,
    calories: 95,
    image: "https://images.unsplash.com/photo-1604329756574-f1fba9fbabcf?w=400",
    ingredients: [
      "1 cup dates (pitted)",
      "1 cup almonds",
      "2 tbsp moringa powder",
      "2 tbsp cacao powder",
      "1 tbsp coconut oil",
      "Shredded coconut for rolling",
    ],
    instructions: [
      "Blend dates and almonds in food processor until sticky",
      "Add moringa, cacao, and coconut oil",
      "Process until well combined",
      "Roll into 12 balls and coat in coconut",
      "Refrigerate for 30 minutes before serving",
    ],
    benefits: ["Natural energy", "High in iron", "Antioxidant rich"],
    productLink: "moringa",
  },
  {
    id: "7",
    name: "Shilajit Morning Tea",
    category: "Shilajit",
    time: 5,
    servings: 1,
    calories: 10,
    image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400",
    ingredients: [
      "Pea-sized amount of shilajit resin",
      "1 cup warm water or herbal tea",
      "1 tsp raw honey (optional)",
      "Pinch of cinnamon",
    ],
    instructions: [
      "Heat water until warm but not boiling (about 70C/160F)",
      "Take a small pea-sized amount of shilajit resin",
      "Place resin directly into warm water",
      "Stir continuously for 1-2 minutes until fully dissolved",
      "Add honey and cinnamon if desired",
      "Drink first thing in the morning on empty stomach",
    ],
    benefits: ["Fulvic acid", "Energy & stamina", "Mental clarity", "Mineral absorption"],
    productLink: "shilajit",
  },
  {
    id: "8",
    name: "Shilajit Golden Milk",
    category: "Shilajit",
    time: 10,
    servings: 1,
    calories: 150,
    image: "https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=400",
    ingredients: [
      "Pea-sized amount of shilajit resin",
      "1 cup warm coconut or oat milk",
      "1/2 tsp turmeric powder",
      "1/4 tsp black pepper",
      "1 tsp honey",
      "Pinch of cinnamon",
    ],
    instructions: [
      "Warm milk gently in a small pot (do not boil)",
      "Dissolve shilajit resin in a small amount of warm water first",
      "Add dissolved shilajit to the warm milk",
      "Whisk in turmeric, black pepper, and cinnamon",
      "Add honey to taste",
      "Enjoy before bed for recovery and sleep",
    ],
    benefits: ["Deep recovery", "Anti-inflammatory", "Sleep support", "Stress relief"],
    productLink: "shilajit",
  },
  {
    id: "9",
    name: "Soursop Leaf Tea",
    category: "Soursop",
    time: 15,
    servings: 2,
    calories: 5,
    image: "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=400",
    ingredients: [
      "6-8 dried soursop leaves",
      "4 cups filtered water",
      "1 tbsp raw honey",
      "Fresh ginger slice (optional)",
      "Lemon wedge for serving",
    ],
    instructions: [
      "Rinse dried soursop leaves gently",
      "Bring water to a boil in a pot",
      "Add soursop leaves and optional ginger",
      "Reduce heat and simmer for 10-15 minutes",
      "The longer you steep, the stronger the tea",
      "Strain into cups and add honey to taste",
      "Serve with a squeeze of fresh lemon",
    ],
    benefits: ["Immune support", "Antioxidants", "Relaxation", "Cellular health"],
    productLink: "soursop",
  },
  {
    id: "10",
    name: "Soursop Sleep Tonic",
    category: "Soursop",
    time: 20,
    servings: 1,
    calories: 30,
    image: "https://images.unsplash.com/photo-1563911892437-1feda0179e1b?w=400",
    ingredients: [
      "4-5 dried soursop leaves",
      "2 cups water",
      "1/2 tsp chamomile (optional)",
      "1 tbsp honey",
      "1/4 tsp vanilla extract",
    ],
    instructions: [
      "Boil water in a small pot",
      "Add soursop leaves and chamomile",
      "Simmer on low heat for 15 minutes",
      "Strain into a mug",
      "Stir in honey and vanilla extract",
      "Drink 30 minutes before bed for best results",
    ],
    benefits: ["Sleep quality", "Calming", "Stress reduction"],
    productLink: "soursop",
  },
  {
    id: "11",
    name: "Alkaline Green Juice",
    category: "Drinks",
    time: 5,
    servings: 1,
    calories: 120,
    image: "https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=400",
    ingredients: [
      "2 cups spinach",
      "1 cucumber",
      "2 celery stalks",
      "1 green apple",
      "1/2 lemon (juiced)",
      "1 inch ginger",
    ],
    instructions: [
      "Wash all produce thoroughly",
      "Cut into pieces that fit your juicer",
      "Juice all ingredients starting with leafy greens",
      "Stir and serve immediately",
    ],
    benefits: ["Detoxifying", "High in antioxidants", "Alkalizing"],
  },
  {
    id: "12",
    name: "Detox Salad Bowl",
    category: "Meals",
    time: 15,
    servings: 2,
    calories: 280,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400",
    ingredients: [
      "4 cups mixed greens",
      "1 avocado (sliced)",
      "1 cup chickpeas",
      "1/2 cup red cabbage (shredded)",
      "1/4 cup pumpkin seeds",
      "2 tbsp tahini dressing",
    ],
    instructions: [
      "Arrange mixed greens in bowls",
      "Top with avocado, chickpeas, and cabbage",
      "Sprinkle pumpkin seeds on top",
      "Drizzle with tahini dressing",
    ],
    benefits: ["Fiber rich", "Plant protein", "Healthy fats"],
  },
  {
    id: "13",
    name: "Key Lime Morning Elixir",
    category: "Drinks",
    time: 3,
    servings: 1,
    calories: 15,
    image: "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?w=400",
    ingredients: [
      "Juice of 1 key lime (or 2 small limes)",
      "8 oz room temperature spring water",
      "1/4 tsp sea salt (optional)",
      "Pinch of cayenne (optional)",
    ],
    instructions: [
      "Squeeze fresh key lime juice into a glass",
      "Add room temperature spring water",
      "Stir in sea salt if using for electrolytes",
      "Add pinch of cayenne for metabolism boost",
      "Drink first thing in morning, 20 min before food",
    ],
    benefits: ["Alkalizing", "Digestive kickstart", "Vitamin C", "Hydration"],
  },
];

const CATEGORIES = ["All", "Sea Moss", "Moringa", "Shilajit", "Soursop", "Drinks", "Meals"];

export default function RecipesScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [expandedRecipe, setExpandedRecipe] = useState<string | null>(null);

  const filteredRecipes = selectedCategory === "All" 
    ? RECIPES 
    : RECIPES.filter(r => r.category === selectedCategory);

  const toggleRecipe = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedRecipe(prev => prev === id ? null : id);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Sea Moss": return "#4A7C59";
      case "Moringa": return "#2E7D32";
      case "Shilajit": return "#5D4037";
      case "Soursop": return "#7B1FA2";
      case "Drinks": return "#1976D2";
      case "Meals": return "#D4A574";
      default: return theme.primary;
    }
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
      <ThemedText type="h2">L.Y.L.O Recipes</ThemedText>
      <ThemedText type="body" secondary style={{ marginTop: Spacing.xs }}>
        Product-specific recipes for your wellness journey
      </ThemedText>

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
                backgroundColor: selectedCategory === category ? getCategoryColor(category) : theme.backgroundDefault,
                borderColor: selectedCategory === category ? getCategoryColor(category) : theme.border,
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

      {selectedCategory === "All" ? (
        <View style={[styles.tipCard, { backgroundColor: theme.primary + "10", borderColor: theme.primary }]}>
          <Feather name="info" size={18} color={theme.primary} />
          <ThemedText type="body" style={{ flex: 1, marginLeft: Spacing.md }}>
            Select a product category above to see recipes made with L.Y.L.O products
          </ThemedText>
        </View>
      ) : null}

      {filteredRecipes.map((recipe) => (
        <Pressable 
          key={recipe.id}
          style={[styles.recipeCard, { backgroundColor: theme.backgroundDefault }]}
          onPress={() => toggleRecipe(recipe.id)}
        >
          <View style={styles.recipeImageContainer}>
            <Image
              source={{ uri: recipe.image }}
              style={styles.recipeImage}
              contentFit="cover"
              transition={200}
            />
            <View style={[styles.recipeImageOverlay, { backgroundColor: "rgba(0,0,0,0.3)" }]}>
              <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(recipe.category) }]}>
                <ThemedText type="caption" style={{ color: "#FFFFFF" }}>{recipe.category}</ThemedText>
              </View>
            </View>
          </View>
          
          <View style={styles.recipeContent}>
            <View style={styles.recipeHeader}>
              <ThemedText type="h4" style={{ flex: 1 }}>{recipe.name}</ThemedText>
              <Feather 
                name={expandedRecipe === recipe.id ? "chevron-up" : "chevron-down"} 
                size={20} 
                color={theme.textSecondary} 
              />
            </View>
          
          <View style={styles.recipeStats}>
            <View style={styles.stat}>
              <Feather name="clock" size={14} color={theme.textSecondary} />
              <ThemedText type="caption" secondary style={{ marginLeft: 4 }}>{recipe.time} min</ThemedText>
            </View>
            <View style={styles.stat}>
              <Feather name="users" size={14} color={theme.textSecondary} />
              <ThemedText type="caption" secondary style={{ marginLeft: 4 }}>{recipe.servings} {recipe.servings === 1 ? "serving" : "servings"}</ThemedText>
            </View>
            {recipe.calories > 0 ? (
              <View style={styles.stat}>
                <Feather name="zap" size={14} color={theme.textSecondary} />
                <ThemedText type="caption" secondary style={{ marginLeft: 4 }}>{recipe.calories} cal</ThemedText>
              </View>
            ) : null}
          </View>

          <View style={styles.benefitsRow}>
            {recipe.benefits.map((benefit, index) => (
              <View 
                key={index}
                style={[styles.benefitTag, { backgroundColor: theme.success + "20" }]}
              >
                <ThemedText type="caption" style={{ color: theme.success }}>{benefit}</ThemedText>
              </View>
            ))}
          </View>

          {expandedRecipe === recipe.id ? (
            <View style={styles.expandedContent}>
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              
              <ThemedText type="h4" style={styles.subheading}>Ingredients</ThemedText>
              {recipe.ingredients.map((ingredient, index) => (
                <View key={index} style={styles.listItem}>
                  <View style={[styles.bullet, { backgroundColor: getCategoryColor(recipe.category) }]} />
                  <ThemedText type="body" secondary>{ingredient}</ThemedText>
                </View>
              ))}

              <ThemedText type="h4" style={styles.subheading}>Instructions</ThemedText>
              {recipe.instructions.map((instruction, index) => (
                <View key={index} style={styles.instructionItem}>
                  <View style={[styles.stepNumber, { backgroundColor: getCategoryColor(recipe.category) + "20" }]}>
                    <ThemedText type="small" style={{ color: getCategoryColor(recipe.category), fontWeight: "600" }}>
                      {index + 1}
                    </ThemedText>
                  </View>
                  <ThemedText type="body" secondary style={{ flex: 1 }}>{instruction}</ThemedText>
                </View>
              ))}

              {recipe.productLink ? (
                <View style={[styles.productTip, { backgroundColor: getCategoryColor(recipe.category) + "10" }]}>
                  <Feather name="shopping-bag" size={16} color={getCategoryColor(recipe.category)} />
                  <ThemedText type="caption" style={{ flex: 1, marginLeft: Spacing.sm, color: getCategoryColor(recipe.category) }}>
                    Made with L.Y.L.O {recipe.category} - shop in our Products tab
                  </ThemedText>
                </View>
              ) : null}
            </View>
          ) : null}
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  categoriesContainer: {
    gap: Spacing.sm,
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  categoryPill: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  tipCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  recipeCard: {
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
    overflow: "hidden",
  },
  recipeImageContainer: {
    width: "100%",
    height: 140,
    position: "relative",
  },
  recipeImage: {
    width: "100%",
    height: "100%",
  },
  recipeImageOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "flex-end",
    alignItems: "flex-start",
    padding: Spacing.md,
  },
  recipeContent: {
    padding: Spacing.lg,
  },
  recipeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  recipeStats: {
    flexDirection: "row",
    gap: Spacing.lg,
    marginTop: Spacing.md,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
  },
  benefitsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  benefitTag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  expandedContent: {
    marginTop: Spacing.md,
  },
  divider: {
    height: 1,
    marginBottom: Spacing.lg,
  },
  subheading: {
    marginBottom: Spacing.md,
    marginTop: Spacing.lg,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
    marginRight: Spacing.md,
  },
  instructionItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.md,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  productTip: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.md,
  },
});
