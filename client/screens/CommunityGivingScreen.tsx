import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable, Alert, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as WebBrowser from "expo-web-browser";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { apiRequest, getApiUrl } from "@/lib/query-client";

interface FreeProduct {
  id: string;
  name: string;
  description: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
}

const FREE_COMMUNITY_PRODUCTS: FreeProduct[] = [
  {
    id: "sample-seamoss",
    name: "Sea Moss Sample Pack",
    description: "Try our signature sea moss gel - free for all community members",
    icon: "droplet",
    color: "#1ABC9C",
  },
  {
    id: "wellness-guide",
    name: "Digital Wellness Guide",
    description: "Complete guide to alkaline living and holistic health",
    icon: "book-open",
    color: "#3498DB",
  },
  {
    id: "recipe-ebook",
    name: "Healthy Recipes eBook",
    description: "100+ plant-based recipes for the whole family",
    icon: "coffee",
    color: "#E67E22",
  },
  {
    id: "meditation-audio",
    name: "Meditation Audio Pack",
    description: "Guided meditations for stress relief and mental clarity",
    icon: "headphones",
    color: "#9B59B6",
  },
  {
    id: "kids-activity",
    name: "Kids Activity Book",
    description: "Fun wellness activities and coloring pages for children",
    icon: "smile",
    color: "#E74C3C",
  },
];

const DONATION_CAUSES = [
  {
    id: "permaculture",
    title: "Permaculture Projects",
    description: "Supporting sustainable farming and food forests in communities worldwide",
    icon: "sun",
    color: "#27AE60",
    impact: "Plant trees, grow food gardens, heal the earth",
  },
  {
    id: "education",
    title: "School Studies Program",
    description: "Funding education for children who need support with their learning",
    icon: "book",
    color: "#3498DB",
    impact: "Books, tutoring, and resources for young minds",
  },
  {
    id: "children",
    title: "Children in Need",
    description: "Providing nutrition, wellness, and care for children facing hardship",
    icon: "heart",
    color: "#E74C3C",
    impact: "Meals, supplements, and love for growing children",
  },
  {
    id: "community",
    title: "Community Support",
    description: "Helping families and individuals who are struggling to get by",
    icon: "users",
    color: "#9B59B6",
    impact: "Food, wellness products, and a helping hand",
  },
];

const DONATION_AMOUNTS = [5, 10, 25, 50, 100];

export default function CommunityGivingScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const [selectedAmount, setSelectedAmount] = useState<number | null>(25);
  const [claimedProducts, setClaimedProducts] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const claimProduct = (id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setClaimedProducts(prev => [...prev, id]);
  };

  const handleDonate = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    if (!selectedAmount) {
      Alert.alert("Select Amount", "Please select a donation amount");
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/donate", {
        amount: selectedAmount,
        cause: "Community Support",
      });
      const data = await response.json();
      
      if (data.url) {
        await WebBrowser.openBrowserAsync(data.url);
      }
    } catch (error: any) {
      Alert.alert("Error", "Unable to process donation. Please try again.");
      console.error("Donation error:", error);
    } finally {
      setIsLoading(false);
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
      <View style={[styles.heroCard, { backgroundColor: theme.primary }]}>
        <Feather name="globe" size={32} color="#FFFFFF" />
        <ThemedText type="h2" style={{ color: "#FFFFFF", marginTop: Spacing.md }}>
          Together We Heal
        </ThemedText>
        <ThemedText type="body" style={{ color: "rgba(255,255,255,0.9)", textAlign: "center", marginTop: Spacing.sm }}>
          We believe if the world were to unite and look after everyone, we would have no problems anymore.
        </ThemedText>
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>
        Free for Our Community
      </ThemedText>
      <ThemedText type="caption" secondary style={{ marginBottom: Spacing.md }}>
        Being part of L.Y.L.O means you get these gifts - no purchase needed
      </ThemedText>

      {FREE_COMMUNITY_PRODUCTS.map((product) => (
        <View
          key={product.id}
          style={[styles.productCard, { backgroundColor: theme.backgroundDefault }]}
        >
          <View style={[styles.productIcon, { backgroundColor: product.color + "20" }]}>
            <Feather name={product.icon} size={24} color={product.color} />
          </View>
          <View style={styles.productContent}>
            <ThemedText type="body" style={{ fontWeight: "600" }}>{product.name}</ThemedText>
            <ThemedText type="caption" secondary>{product.description}</ThemedText>
          </View>
          {claimedProducts.includes(product.id) ? (
            <View style={[styles.claimedBadge, { backgroundColor: theme.success + "20" }]}>
              <Feather name="check" size={16} color={theme.success} />
              <ThemedText type="caption" style={{ color: theme.success, marginLeft: 4 }}>
                Claimed
              </ThemedText>
            </View>
          ) : (
            <Pressable
              style={[styles.claimButton, { backgroundColor: product.color }]}
              onPress={() => claimProduct(product.id)}
            >
              <ThemedText type="caption" style={{ color: "#FFFFFF", fontWeight: "600" }}>
                Claim Free
              </ThemedText>
            </Pressable>
          )}
        </View>
      ))}

      <View style={[styles.divider, { backgroundColor: theme.border }]} />

      <View style={[styles.missionCard, { backgroundColor: theme.backgroundDefault }]}>
        <Feather name="heart" size={28} color={theme.primary} />
        <ThemedText type="h3" style={{ marginTop: Spacing.md, textAlign: "center" }}>
          Give Back, Change Lives
        </ThemedText>
        <ThemedText type="body" secondary style={{ textAlign: "center", marginTop: Spacing.sm }}>
          Every donation goes directly to funding permaculture, supporting children's education, and helping those in need. When we lift each other up, we all rise together.
        </ThemedText>
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>
        Where Your Donation Goes
      </ThemedText>

      {DONATION_CAUSES.map((cause) => (
        <View
          key={cause.id}
          style={[styles.causeCard, { backgroundColor: theme.backgroundDefault }]}
        >
          <View style={[styles.causeIcon, { backgroundColor: cause.color + "20" }]}>
            <Feather name={cause.icon as any} size={24} color={cause.color} />
          </View>
          <View style={styles.causeContent}>
            <ThemedText type="body" style={{ fontWeight: "600" }}>{cause.title}</ThemedText>
            <ThemedText type="caption" secondary style={{ marginTop: 2 }}>
              {cause.description}
            </ThemedText>
            <View style={[styles.impactBadge, { backgroundColor: cause.color + "15" }]}>
              <Feather name="zap" size={10} color={cause.color} />
              <ThemedText type="caption" style={{ color: cause.color, marginLeft: 4 }}>
                {cause.impact}
              </ThemedText>
            </View>
          </View>
        </View>
      ))}

      <ThemedText type="h3" style={styles.sectionTitle}>
        Make a Difference Today
      </ThemedText>

      <View style={styles.amountGrid}>
        {DONATION_AMOUNTS.map((amount) => (
          <Pressable
            key={amount}
            style={[
              styles.amountButton,
              { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
              selectedAmount === amount && { backgroundColor: theme.primary, borderColor: theme.primary },
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setSelectedAmount(amount);
            }}
          >
            <ThemedText
              type="h4"
              style={selectedAmount === amount ? { color: "#FFFFFF" } : undefined}
            >
              ${amount}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      <Pressable
        style={[styles.donateButton, { backgroundColor: "#E74C3C", opacity: isLoading ? 0.7 : 1 }]}
        onPress={handleDonate}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Feather name="heart" size={20} color="#FFFFFF" />
        )}
        <ThemedText type="h4" style={{ color: "#FFFFFF", marginLeft: Spacing.sm }}>
          {isLoading ? "Processing..." : `Donate $${selectedAmount || 25} Now`}
        </ThemedText>
      </Pressable>

      <ThemedText type="caption" secondary style={{ textAlign: "center", marginTop: Spacing.md }}>
        100% of donations go directly to our causes. Together, we can create a world where everyone is cared for.
      </ThemedText>

      <View style={[styles.unityCard, { backgroundColor: theme.gold + "15" }]}>
        <Feather name="sun" size={24} color={theme.gold} />
        <ThemedText type="body" style={{ flex: 1, marginLeft: Spacing.md, color: theme.gold }}>
          "When we come together as one global family, caring for each other without barriers, that's when true healing begins."
        </ThemedText>
      </View>

      <View style={[styles.statsCard, { backgroundColor: theme.backgroundDefault }]}>
        <View style={styles.statItem}>
          <ThemedText type="h2" style={{ color: theme.primary }}>2,500+</ThemedText>
          <ThemedText type="caption" secondary>Families Helped</ThemedText>
        </View>
        <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
        <View style={styles.statItem}>
          <ThemedText type="h2" style={{ color: theme.primary }}>150+</ThemedText>
          <ThemedText type="caption" secondary>Trees Planted</ThemedText>
        </View>
        <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
        <View style={styles.statItem}>
          <ThemedText type="h2" style={{ color: theme.primary }}>500+</ThemedText>
          <ThemedText type="caption" secondary>Students Supported</ThemedText>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  sectionTitle: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.sm,
  },
  productCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  productIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  productContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  claimButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  claimedBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.xl,
  },
  missionCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  causeCard: {
    flexDirection: "row",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  causeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  causeContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  impactBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
    marginTop: Spacing.xs,
  },
  amountGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  amountButton: {
    flex: 1,
    minWidth: 60,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    borderWidth: 1,
  },
  donateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.lg,
  },
  unityCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xl,
  },
  statsCard: {
    flexDirection: "row",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.lg,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    alignSelf: "stretch",
  },
});
