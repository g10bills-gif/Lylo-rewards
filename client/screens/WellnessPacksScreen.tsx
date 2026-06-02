import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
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

interface WellnessPack {
  id: string;
  name: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
  tagline: string;
  description: string;
  dailyRoutine: string[];
  productIds: string[];
  preventionTips: string[];
}

const WELLNESS_PACKS: WellnessPack[] = [
  {
    id: "kidney-pack",
    name: "Kidney Pack",
    icon: "droplet",
    color: "#3498DB",
    tagline: "Cleanse & Support",
    description: "Support your kidney health with natural detoxification. The kidneys filter blood and remove toxins - keep them healthy with daily prevention.",
    dailyRoutine: [
      "Morning: Sea Moss gel (1 tbsp) in water - mineral support",
      "Midday: Dandelion or soursop tea - gentle detox",
      "Evening: Black seed oil (1 tsp) - anti-inflammatory support",
      "Daily: Drink 2-3 liters of spring water from copper cup",
    ],
    productIds: ["irish-sea-moss-gel", "soursop-leaves", "black-seed-oil", "bromide-plus"],
    preventionTips: [
      "Stay hydrated with alkaline water",
      "Reduce sodium and processed foods",
      "Avoid excessive protein intake",
      "Exercise regularly to maintain blood flow",
    ],
  },
  {
    id: "lungs-pack",
    name: "Lungs Pack",
    icon: "wind",
    color: "#1ABC9C",
    tagline: "Breathe Deep & Clear",
    description: "Clear your respiratory system and strengthen lung capacity. Healthy lungs mean better oxygen delivery to every cell in your body.",
    dailyRoutine: [
      "Morning: Moringa tea - rich in antioxidants for lung tissue",
      "Midday: Sea moss smoothie - mucus-clearing properties",
      "Evening: Soursop leaf tea - calming respiratory support",
      "Weekly: Steam room sessions for deep lung cleanse",
    ],
    productIds: ["moringa-powder", "irish-sea-moss-gel", "soursop-leaves", "black-seed-oil"],
    preventionTips: [
      "Practice Wim Hof breathing daily",
      "Avoid smoking and polluted air",
      "Use steam rooms for lung cleansing",
      "Do cardiovascular exercise 3-4 times weekly",
    ],
  },
  {
    id: "energy-pack",
    name: "Energy Pack",
    icon: "zap",
    color: "#F39C12",
    tagline: "Natural Vitality",
    description: "Fuel your body with natural energy sources. No crashes, no jitters - just sustained energy from mineral-rich superfoods.",
    dailyRoutine: [
      "Morning: Shilajit in warm water - 85+ minerals for ATP production",
      "Pre-workout: Moringa smoothie - natural caffeine-free energy",
      "Afternoon: Tongkat Ali tea - sustained vitality",
      "Evening: Ashwagandha - recovery and stress adaptation",
    ],
    productIds: ["shilajit-resin", "moringa-powder", "tongkat-ali", "ashwaganda-powder", "turkesterone"],
    preventionTips: [
      "Sleep 7-9 hours for natural energy restoration",
      "Avoid refined sugars that cause energy crashes",
      "Stay hydrated - dehydration causes fatigue",
      "Exercise regularly to boost mitochondrial function",
    ],
  },
  {
    id: "rejuvenation-pack",
    name: "Rejuvenation Pack",
    icon: "refresh-cw",
    color: "#9B59B6",
    tagline: "Renew & Restore",
    description: "Full-body cellular renewal from the inside out. Support your body's natural healing and regeneration processes.",
    dailyRoutine: [
      "Morning: Sea moss + shilajit combo - complete mineral restoration",
      "Midday: Purple sea moss smoothie - enhanced antioxidants",
      "Afternoon: Lion's mane extract - cognitive renewal",
      "Evening: Soursop tea - cellular repair during sleep",
    ],
    productIds: ["purple-seamoss", "shilajit-resin", "lions-mane", "soursop-powder", "bromide-plus"],
    preventionTips: [
      "Fast intermittently to trigger autophagy",
      "Get sunlight exposure for vitamin D",
      "Cold therapy for cellular regeneration",
      "Prioritize quality sleep for recovery",
    ],
  },
  {
    id: "anti-aging-pack",
    name: "Anti-Aging Pack",
    icon: "star",
    color: "#E74C3C",
    tagline: "Age Gracefully",
    description: "Support healthy aging from within. Collagen support, antioxidant protection, and cellular health for timeless vitality.",
    dailyRoutine: [
      "Morning: Sea moss gel (collagen precursors) + key lime water",
      "Midday: Moringa + Lion's Mane - brain and body protection",
      "Evening: Ashwagandha - cortisol management for less aging stress",
      "Nightly: Anti-aging serum topically + shilajit internally",
    ],
    productIds: ["irish-sea-moss-gel", "lions-mane", "ashwaganda-powder", "anti-aging-serum", "shilajit-resin", "moringa-powder"],
    preventionTips: [
      "Protect skin from excessive sun exposure",
      "Reduce sugar to prevent glycation",
      "Manage stress - it accelerates aging",
      "Stay socially connected for mental health",
    ],
  },
  {
    id: "brain-power-pack",
    name: "Brain Power Pack",
    icon: "cpu",
    color: "#8E44AD",
    tagline: "Sharpen Your Mind",
    description: "Protect and enhance your cognitive function naturally. This powerful combination supports memory, focus, and long-term brain health to help prevent cognitive decline.",
    dailyRoutine: [
      "Morning: Lion's Mane extract (1 dropper) - nerve growth support",
      "Midday: Brahmi capsules or powder in warm milk - memory enhancement",
      "Evening: Ashwagandha - stress reduction and neuroprotection",
      "Daily: Play brain games for 10-15 minutes to keep sharp",
    ],
    productIds: ["lions-mane", "brahmi-liquid-extract", "brahmi-capsules", "brahmi-powder", "ashwaganda-powder"],
    preventionTips: [
      "Challenge your brain daily with puzzles and games",
      "Get quality sleep - the brain clears toxins while you rest",
      "Exercise regularly to increase blood flow to the brain",
      "Stay socially active and learn new skills",
      "Reduce sugar intake - it damages brain cells",
      "Manage stress - chronic stress shrinks the hippocampus",
    ],
  },
];

export default function WellnessPacksScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [expandedPack, setExpandedPack] = useState<string | null>(null);

  const togglePack = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedPack(prev => prev === id ? null : id);
  };

  const getPackProducts = (productIds: string[]) => {
    return productIds.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
  };

  const calculatePackPrice = (productIds: string[]) => {
    const products = getPackProducts(productIds);
    const total = products.reduce((sum, p) => sum + (p?.price || 0), 0);
    const discounted = Number((total * 0.85).toFixed(2));
    return { total, discounted };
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
      <ThemedText type="h2">Wellness Packs</ThemedText>
      <ThemedText type="body" secondary style={{ marginTop: Spacing.xs }}>
        Prevention over cure - daily supplements for lasting health
      </ThemedText>

      <View style={[styles.philosophyCard, { backgroundColor: theme.primary + "15", borderColor: theme.primary }]}>
        <Feather name="shield" size={24} color={theme.primary} />
        <View style={styles.philosophyContent}>
          <ThemedText type="body" style={{ fontWeight: "600" }}>Prevention Philosophy</ThemedText>
          <ThemedText type="caption" secondary style={{ marginTop: Spacing.xs }}>
            Take the right supplements daily as part of a healthy lifestyle. This stops your body from getting sick rather than waiting until you're unwell and trying everything to recover.
          </ThemedText>
        </View>
      </View>

      {WELLNESS_PACKS.map((pack) => {
        const { total, discounted } = calculatePackPrice(pack.productIds);
        const products = getPackProducts(pack.productIds);
        
        return (
          <Pressable
            key={pack.id}
            style={[
              styles.packCard,
              { backgroundColor: theme.backgroundDefault },
              expandedPack === pack.id && { borderWidth: 2, borderColor: pack.color }
            ]}
            onPress={() => togglePack(pack.id)}
          >
            <View style={styles.packHeader}>
              <View style={[styles.packIcon, { backgroundColor: pack.color + "20" }]}>
                <Feather name={pack.icon} size={24} color={pack.color} />
              </View>
              <View style={styles.packInfo}>
                <ThemedText type="h4">{pack.name}</ThemedText>
                <ThemedText type="caption" style={{ color: pack.color }}>{pack.tagline}</ThemedText>
              </View>
              <View style={styles.packPricing}>
                <ThemedText type="caption" secondary style={{ textDecorationLine: "line-through" }}>
                  ${total.toFixed(2)}
                </ThemedText>
                <ThemedText type="h4" style={{ color: theme.success }}>${discounted.toFixed(2)}</ThemedText>
              </View>
              <Feather 
                name={expandedPack === pack.id ? "chevron-up" : "chevron-down"} 
                size={20} 
                color={theme.textSecondary} 
              />
            </View>

            <ThemedText type="body" secondary style={{ marginTop: Spacing.sm }}>
              {pack.description}
            </ThemedText>

            {expandedPack === pack.id ? (
              <View style={styles.expandedContent}>
                <View style={[styles.divider, { backgroundColor: theme.border }]} />

                <ThemedText type="h4" style={styles.sectionTitle}>Daily Routine</ThemedText>
                {pack.dailyRoutine.map((step, index) => (
                  <View key={index} style={styles.routineItem}>
                    <View style={[styles.routineNumber, { backgroundColor: pack.color + "20" }]}>
                      <ThemedText type="caption" style={{ color: pack.color, fontWeight: "600" }}>
                        {index + 1}
                      </ThemedText>
                    </View>
                    <ThemedText type="body" secondary style={{ flex: 1 }}>{step}</ThemedText>
                  </View>
                ))}

                <ThemedText type="h4" style={styles.sectionTitle}>Products Included</ThemedText>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.productsScroll}
                >
                  {products.map((product) => product ? (
                    <Pressable
                      key={product.id}
                      style={[styles.productCard, { backgroundColor: theme.backgroundSecondary }]}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        navigation.navigate("ProductDetail", { productId: product.id });
                      }}
                    >
                      <View style={styles.productImageContainer}>
                        <Image
                          source={{ uri: product.imageUrl }}
                          style={styles.productImage}
                          contentFit="contain"
                          transition={200}
                        />
                      </View>
                      <ThemedText type="caption" numberOfLines={2} style={{ textAlign: "center" }}>
                        {product.name}
                      </ThemedText>
                      <ThemedText type="small" style={{ color: theme.primary, marginTop: 2 }}>
                        ${product.price}
                      </ThemedText>
                    </Pressable>
                  ) : null)}
                </ScrollView>

                <ThemedText type="h4" style={styles.sectionTitle}>Prevention Tips</ThemedText>
                {pack.preventionTips.map((tip, index) => (
                  <View key={index} style={styles.tipItem}>
                    <Feather name="check-circle" size={16} color={theme.success} />
                    <ThemedText type="body" secondary style={{ flex: 1, marginLeft: Spacing.sm }}>
                      {tip}
                    </ThemedText>
                  </View>
                ))}

                <View style={[styles.savingsCard, { backgroundColor: theme.success + "15" }]}>
                  <Feather name="percent" size={18} color={theme.success} />
                  <ThemedText type="body" style={{ flex: 1, marginLeft: Spacing.md, color: theme.success, fontWeight: "600" }}>
                    Save 15% when you buy the complete pack
                  </ThemedText>
                </View>
              </View>
            ) : null}
          </Pressable>
        );
      })}

      <View style={[styles.bottomCard, { backgroundColor: theme.backgroundDefault }]}>
        <Feather name="heart" size={20} color={theme.primary} />
        <ThemedText type="body" style={{ flex: 1, marginLeft: Spacing.md }}>
          Consistency is key. Small daily actions lead to big health transformations over time.
        </ThemedText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  philosophyCard: {
    flexDirection: "row",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  philosophyContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  packCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  packHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  packIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  packInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  packPricing: {
    alignItems: "flex-end",
    marginRight: Spacing.sm,
  },
  expandedContent: {
    marginTop: Spacing.md,
  },
  divider: {
    height: 1,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
    marginTop: Spacing.lg,
  },
  routineItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  routineNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  productsScroll: {
    gap: Spacing.md,
  },
  productCard: {
    width: 100,
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
  },
  productImageContainer: {
    width: 70,
    height: 70,
    borderRadius: BorderRadius.xs,
    overflow: "hidden",
    marginBottom: Spacing.xs,
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  tipItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  savingsCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.lg,
  },
  bottomCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.lg,
  },
});
