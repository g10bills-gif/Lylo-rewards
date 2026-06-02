import React, { useState } from "react";
import { View, ScrollView, StyleSheet, Pressable } from "react-native";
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
import { PRODUCTS } from "@/data/products";

const DAILY_RITUALS = [
  { id: "1", title: "Morning Stretching", icon: "activity" as const, points: 15, image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400" },
  { id: "2", title: "Take Supplements", icon: "sun" as const, points: 10, image: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=400" },
  { id: "3", title: "Nature Walk", icon: "compass" as const, points: 20, image: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=400" },
  { id: "4", title: "Hydration Goal", icon: "droplet" as const, points: 10, image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400" },
];

const WELLNESS_TOOLS = [
  { id: "breathing", title: "Wim Hof Breathing", icon: "wind" as const, color: "#7BA3C7", image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=200" },
  { id: "fasting", title: "Fasting Timer", icon: "clock" as const, color: "#D4A574", image: "https://images.unsplash.com/photo-1495364141860-b0d03eccd065?w=200" },
  { id: "water", title: "Water Tracker", icon: "droplet" as const, color: "#4A7C59", image: "https://images.unsplash.com/photo-1560023907-5f339617ea24?w=200" },
  { id: "stretch", title: "Stretch Routine", icon: "activity" as const, color: "#C85A54", image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=200" },
  { id: "fitness", title: "Weekly Fitness", icon: "zap" as const, color: "#E74C3C", image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=200" },
  { id: "brain", title: "Brain Games", icon: "cpu" as const, color: "#8E44AD", image: "https://images.unsplash.com/photo-1606778303077-3780ea8d5420?w=200" },
];

const RECOMMENDED_PRODUCTS = PRODUCTS.slice(0, 4);

const RECENT_ACTIVITY = [
  { id: "a1", action: "Completed Morning Stretch", points: 15, time: "2h ago" },
  { id: "a2", action: "Purchased Sea Moss Gel", points: 50, time: "Yesterday" },
  { id: "a3", action: "Reviewed Black Seed Oil", points: 25, time: "2 days ago" },
];

const DAILY_QUOTES = [
  { quote: "The journey of a thousand miles begins with a single step.", author: "Confucius" },
  { quote: "One good thing about music, when it hits you, you feel no pain.", author: "Bob Marley" },
  { quote: "It always seems impossible until it is done.", author: "Nelson Mandela" },
  { quote: "The unexamined life is not worth living.", author: "Socrates" },
  { quote: "Love the life you live. Live the life you love.", author: "Bob Marley" },
  { quote: "Education is the most powerful weapon which you can use to change the world.", author: "Nelson Mandela" },
  { quote: "He who knows others is wise; he who knows himself is enlightened.", author: "Lao Tzu" },
  { quote: "The only true wisdom is in knowing you know nothing.", author: "Socrates" },
  { quote: "Emancipate yourselves from mental slavery. None but ourselves can free our minds.", author: "Bob Marley" },
  { quote: "I learned that courage was not the absence of fear, but the triumph over it.", author: "Nelson Mandela" },
  { quote: "Our greatest glory is not in never falling, but in rising every time we fall.", author: "Confucius" },
  { quote: "Be the change you wish to see in the world.", author: "Mahatma Gandhi" },
  { quote: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
  { quote: "The mind is everything. What you think you become.", author: "Buddha" },
  { quote: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { quote: "The greatest wealth is health.", author: "Virgil" },
  { quote: "Take care of your body. It is the only place you have to live.", author: "Jim Rohn" },
  { quote: "Happiness is not something ready made. It comes from your own actions.", author: "Dalai Lama" },
  { quote: "The secret of health for both mind and body is not to mourn for the past.", author: "Buddha" },
  { quote: "Get up, stand up. Stand up for your rights.", author: "Bob Marley" },
  { quote: "No one can make you feel inferior without your consent.", author: "Eleanor Roosevelt" },
  { quote: "What lies behind us and what lies before us are tiny matters compared to what lies within us.", author: "Ralph Waldo Emerson" },
  { quote: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt" },
  { quote: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
  { quote: "When you arise in the morning, think of what a precious privilege it is to be alive.", author: "Marcus Aurelius" },
  { quote: "The soul that sees beauty may sometimes walk alone.", author: "Johann Wolfgang von Goethe" },
  { quote: "Health is the greatest gift, contentment the greatest wealth, faithfulness the best relationship.", author: "Buddha" },
  { quote: "A man who conquers himself is greater than one who conquers a thousand men in battle.", author: "Buddha" },
  { quote: "Every moment is a fresh beginning.", author: "T.S. Eliot" },
  { quote: "Peace begins with a smile.", author: "Mother Teresa" },
  { quote: "One love, one heart, let us get together and feel all right.", author: "Bob Marley" },
];

function getDailyQuote() {
  const today = new Date();
  const startOfYear = new Date(today.getFullYear(), 0, 0);
  const diff = today.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  const quoteIndex = dayOfYear % DAILY_QUOTES.length;
  return DAILY_QUOTES[quoteIndex];
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  const [completedRituals, setCompletedRituals] = useState<string[]>([]);
  const userPoints = 1250;
  const streak = 7;
  const dailyQuote = getDailyQuote();

  const toggleRitual = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCompletedRituals(prev => 
      prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
    );
  };

  const handleWellnessTool = (toolId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    switch (toolId) {
      case "breathing":
        navigation.navigate("Breathing");
        break;
      case "fasting":
        navigation.navigate("Fasting");
        break;
      case "water":
        navigation.navigate("WaterTracker");
        break;
      case "stretch":
        navigation.navigate("StretchRoutine");
        break;
      case "fitness":
        navigation.navigate("Fitness");
        break;
      case "brain":
        navigation.navigate("BrainGames");
        break;
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.greetingRow}>
        <View style={styles.greetingText}>
          <ThemedText type="h2">Good Morning</ThemedText>
          <View style={styles.streakBadge}>
            <Feather name="zap" size={14} color={theme.gold} />
            <ThemedText type="small" style={{ color: theme.gold, marginLeft: 4 }}>
              {streak} day streak
            </ThemedText>
          </View>
        </View>
        <Pressable 
          style={[styles.pointsCard, { backgroundColor: theme.primary }]}
          onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
        >
          <Feather name="award" size={18} color="#FFFFFF" />
          <ThemedText type="h4" style={styles.pointsText}>{userPoints}</ThemedText>
          <ThemedText type="caption" style={styles.pointsLabel}>points</ThemedText>
        </Pressable>
      </View>

      <View style={[styles.quoteCard, { backgroundColor: theme.backgroundDefault }]}>
        <View style={[styles.quoteIconContainer, { backgroundColor: theme.secondary + "20" }]}>
          <Feather name="feather" size={20} color={theme.secondary} />
        </View>
        <ThemedText type="caption" secondary style={styles.quoteLabel}>Daily Wisdom</ThemedText>
        <ThemedText type="body" style={styles.quoteText}>"{dailyQuote.quote}"</ThemedText>
        <ThemedText type="caption" style={{ color: theme.secondary, marginTop: Spacing.sm }}>
          - {dailyQuote.author}
        </ThemedText>
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>Wellness Tools</ThemedText>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.toolsScroll}
      >
        {WELLNESS_TOOLS.map((tool) => (
          <Pressable
            key={tool.id}
            style={[styles.toolCard, { backgroundColor: theme.backgroundDefault }]}
            onPress={() => handleWellnessTool(tool.id)}
          >
            <View style={styles.toolImageContainer}>
              <Image
                source={{ uri: tool.image }}
                style={styles.toolImage}
                contentFit="cover"
                transition={200}
              />
              <View style={[styles.toolImageOverlay, { backgroundColor: tool.color + "80" }]}>
                <Feather name={tool.icon} size={20} color="#FFFFFF" />
              </View>
            </View>
            <ThemedText type="small" style={styles.toolTitle} numberOfLines={2}>{tool.title}</ThemedText>
          </Pressable>
        ))}
      </ScrollView>

      <ThemedText type="h3" style={styles.sectionTitle}>Daily Rituals</ThemedText>
      <View style={[styles.ritualsCard, { backgroundColor: theme.backgroundDefault, borderRadius: 16, overflow: "hidden" }]}>
        {DAILY_RITUALS.map((ritual, index) => (
          <Pressable
            key={ritual.id}
            style={[
              styles.ritualRow,
              index < DAILY_RITUALS.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }
            ]}
            onPress={() => toggleRitual(ritual.id)}
          >
            <View style={[
              styles.checkbox,
              { borderColor: theme.primary },
              completedRituals.includes(ritual.id) && { backgroundColor: theme.primary }
            ]}>
              {completedRituals.includes(ritual.id) ? (
                <Feather name="check" size={14} color="#FFFFFF" />
              ) : null}
            </View>
            <View style={styles.ritualImageContainer}>
              <Image
                source={{ uri: ritual.image }}
                style={styles.ritualImage}
                contentFit="cover"
                transition={200}
              />
            </View>
            <ThemedText 
              type="body" 
              style={[
                styles.ritualTitle,
                completedRituals.includes(ritual.id) && { textDecorationLine: "line-through", opacity: 0.6 }
              ]}
            >
              {ritual.title}
            </ThemedText>
            <View style={[styles.pointsBadge, { backgroundColor: isDark ? theme.backgroundTertiary : theme.backgroundSecondary }]}>
              <ThemedText type="caption" style={{ color: theme.gold }}>+{ritual.points}</ThemedText>
            </View>
          </Pressable>
        ))}
      </View>

      <Pressable 
        style={[styles.familyCard, { backgroundColor: "#27AE60" }]}
        onPress={() => navigation.navigate("FamilyWellness")}
      >
        <View style={styles.familyCardContent}>
          <Feather name="users" size={28} color="#FFFFFF" />
          <View style={styles.familyCardText}>
            <ThemedText type="h4" style={{ color: "#FFFFFF" }}>Family Wellness</ThemedText>
            <ThemedText type="caption" style={{ color: "rgba(255,255,255,0.9)" }}>
              Activities for the whole family
            </ThemedText>
          </View>
        </View>
        <Feather name="arrow-right" size={20} color="#FFFFFF" />
      </Pressable>

      <Pressable 
        style={[styles.communityCard, { backgroundColor: "#E74C3C" }]}
        onPress={() => navigation.navigate("CommunityGiving")}
      >
        <View style={styles.familyCardContent}>
          <Feather name="heart" size={28} color="#FFFFFF" />
          <View style={styles.familyCardText}>
            <ThemedText type="h4" style={{ color: "#FFFFFF" }}>Community & Giving</ThemedText>
            <ThemedText type="caption" style={{ color: "rgba(255,255,255,0.9)" }}>
              Free products & donate to make a difference
            </ThemedText>
          </View>
        </View>
        <Feather name="arrow-right" size={20} color="#FFFFFF" />
      </Pressable>

      <View style={styles.quickActionsRow}>
        <Pressable 
          style={[styles.quickAction, { backgroundColor: theme.backgroundDefault }]}
          onPress={() => navigation.navigate("WellnessPacks")}
        >
          <View style={[styles.quickActionIcon, { backgroundColor: "#9B59B6" + "20" }]}>
            <Feather name="package" size={20} color="#9B59B6" />
          </View>
          <ThemedText type="small">Wellness Packs</ThemedText>
          <ThemedText type="caption" secondary>Prevention Bundles</ThemedText>
        </Pressable>
        <Pressable 
          style={[styles.quickAction, { backgroundColor: theme.backgroundDefault }]}
          onPress={() => navigation.navigate("Recipes")}
        >
          <View style={[styles.quickActionIcon, { backgroundColor: theme.secondary + "20" }]}>
            <Feather name="book" size={20} color={theme.secondary} />
          </View>
          <ThemedText type="small">Recipes</ThemedText>
          <ThemedText type="caption" secondary>Product Recipes</ThemedText>
        </Pressable>
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>Recommended For You</ThemedText>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.productsScroll}
      >
        {RECOMMENDED_PRODUCTS.map((product) => (
          <Pressable
            key={product.id}
            style={[styles.productCard, { backgroundColor: theme.backgroundDefault }]}
            onPress={() => navigation.navigate("ProductDetail", { productId: product.id })}
          >
            <View style={[styles.productImageContainer, { backgroundColor: theme.backgroundSecondary }]}>
              <Image
                source={{ uri: product.imageUrl }}
                style={styles.productImage}
                contentFit="contain"
                transition={200}
              />
            </View>
            <View style={[styles.productPointsBadge, { backgroundColor: theme.gold }]}>
              <ThemedText type="caption" style={{ color: "#FFFFFF", fontWeight: "600" }}>+{product.points}</ThemedText>
            </View>
            <ThemedText type="caption" secondary style={styles.productCategory}>{product.category}</ThemedText>
            <ThemedText type="body" style={styles.productName} numberOfLines={1}>{product.name}</ThemedText>
            <ThemedText type="h4" style={{ color: theme.primary }}>${product.price.toFixed(2)}</ThemedText>
          </Pressable>
        ))}
      </ScrollView>

      <ThemedText type="h3" style={styles.sectionTitle}>Recent Activity</ThemedText>
      <View style={[styles.activityCard, { backgroundColor: theme.backgroundDefault, borderRadius: 16, overflow: "hidden" }]}>
        {RECENT_ACTIVITY.map((activity, index) => (
          <View
            key={activity.id}
            style={[
              styles.activityRow,
              index < RECENT_ACTIVITY.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }
            ]}
          >
            <View style={[styles.activityDot, { backgroundColor: theme.primary }]} />
            <View style={styles.activityContent}>
              <ThemedText type="body">{activity.action}</ThemedText>
              <ThemedText type="caption" secondary>{activity.time}</ThemedText>
            </View>
            <ThemedText type="body" style={{ color: theme.gold }}>+{activity.points}</ThemedText>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  greetingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.xl,
  },
  greetingText: {
    flex: 1,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.xs,
  },
  pointsCard: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    minWidth: 80,
  },
  pointsText: {
    color: "#FFFFFF",
    marginTop: Spacing.xs,
  },
  pointsLabel: {
    color: "rgba(255,255,255,0.8)",
  },
  sectionTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  toolsScroll: {
    paddingRight: Spacing.lg,
  },
  toolCard: {
    width: 100,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    marginRight: Spacing.md,
  },
  toolImageContainer: {
    width: 84,
    height: 60,
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
    marginBottom: Spacing.sm,
    position: "relative",
  },
  toolImage: {
    width: "100%",
    height: "100%",
  },
  toolImageOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  toolTitle: {
    textAlign: "center",
  },
  ritualsCard: {
    padding: 0,
    overflow: "hidden",
  },
  ritualRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  ritualImageContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
    marginLeft: Spacing.md,
  },
  ritualImage: {
    width: "100%",
    height: "100%",
  },
  ritualTitle: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  pointsBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  quickActionsRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
  quickAction: {
    flex: 1,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  productsScroll: {
    paddingRight: Spacing.lg,
  },
  productCard: {
    width: 150,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginRight: Spacing.md,
  },
  productImageContainer: {
    width: "100%",
    height: 100,
    borderRadius: BorderRadius.xs,
    overflow: "hidden",
    marginBottom: Spacing.sm,
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  productPointsBadge: {
    position: "absolute",
    top: Spacing.md + 4,
    right: Spacing.md + 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  productCategory: {
    marginBottom: 2,
  },
  productName: {
    marginBottom: Spacing.xs,
  },
  activityCard: {
    padding: 0,
    overflow: "hidden",
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  activityContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  familyCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xl,
  },
  familyCardContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  familyCardText: {
    marginLeft: Spacing.md,
  },
  communityCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.md,
  },
  quoteCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  quoteIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  quoteLabel: {
    marginBottom: Spacing.xs,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  quoteText: {
    fontStyle: "italic",
    lineHeight: 24,
  },
});
