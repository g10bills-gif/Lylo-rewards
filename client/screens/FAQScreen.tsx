import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface FAQ {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const FAQS: FAQ[] = [
  {
    id: "1",
    category: "Sea Moss",
    question: "What is Sea Moss and what are its benefits?",
    answer: "Sea Moss (Irish Moss) is a type of red algae that contains 92 of the 102 minerals your body needs. Benefits include thyroid support, immune system boost, digestive health, skin health, and natural energy. It's rich in iodine, potassium, calcium, and vitamins A, C, E, and K.",
  },
  {
    id: "2",
    category: "Sea Moss",
    question: "How do I take Sea Moss Gel?",
    answer: "Take 1-2 tablespoons of Sea Moss Gel daily. You can consume it directly, add it to smoothies, teas, soups, or use it as a thickener in recipes. For best results, take it in the morning on an empty stomach or add to your morning smoothie.",
  },
  {
    id: "3",
    category: "Sea Moss",
    question: "How should I store Sea Moss Gel?",
    answer: "Store Sea Moss Gel in an airtight container in the refrigerator. It will last 2-3 weeks refrigerated. For longer storage, you can freeze it in ice cube trays for up to 3 months. Always use a clean spoon to avoid contamination.",
  },
  {
    id: "4",
    category: "Shilajit",
    question: "What is Shilajit and how does it work?",
    answer: "Shilajit is a sticky, tar-like substance found in Himalayan rocks. It contains over 85 minerals in ionic form and is rich in fulvic acid. It supports energy levels, cognitive function, testosterone levels, and helps the body absorb nutrients more efficiently.",
  },
  {
    id: "5",
    category: "Shilajit",
    question: "How do I take Shilajit Resin?",
    answer: "Dissolve a pea-sized amount (about 300-500mg) of Shilajit resin in warm water, milk, or tea. Take once or twice daily. Start with a smaller dose and gradually increase. Best taken in the morning for energy or before bed for recovery.",
  },
  {
    id: "6",
    category: "Moringa",
    question: "What makes Moringa a superfood?",
    answer: "Moringa is called the 'Miracle Tree' because it contains more vitamin C than oranges, more potassium than bananas, more protein than eggs, and more iron than spinach. It has powerful antioxidant and anti-inflammatory properties.",
  },
  {
    id: "7",
    category: "Wellness",
    question: "What is an alkaline diet?",
    answer: "An alkaline diet focuses on eating foods that help maintain your body's pH balance. It emphasizes fresh fruits, vegetables, nuts, and legumes while reducing processed foods, sugar, alcohol, and excessive meat. The goal is to reduce inflammation and support overall health.",
  },
  {
    id: "8",
    category: "Wellness",
    question: "What are the benefits of intermittent fasting?",
    answer: "Intermittent fasting can help with weight management, improve insulin sensitivity, boost cellular repair processes (autophagy), reduce inflammation, enhance brain function, and may support longevity. Popular methods include 16:8 and 18:6 fasting windows.",
  },
  {
    id: "9",
    category: "Shipping",
    question: "How long does shipping take?",
    answer: "Standard shipping typically takes 3-7 business days within the US. International orders may take 7-14 business days depending on the destination. You'll receive a tracking number once your order ships.",
  },
  {
    id: "10",
    category: "Shipping",
    question: "Do you ship internationally?",
    answer: "Yes, we ship to most countries worldwide. International shipping rates and delivery times vary by location. Some products may have restrictions in certain countries. Check our shipping page for specific details about your country.",
  },
];

const CATEGORIES = ["All", "Sea Moss", "Shilajit", "Moringa", "Wellness", "Shipping"];

export default function FAQScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);

  const filteredFaqs = selectedCategory === "All" 
    ? FAQS 
    : FAQS.filter(f => f.category === selectedCategory);

  const toggleFaq = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedFaq(prev => prev === id ? null : id);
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
      <ThemedText type="h2">Frequently Asked Questions</ThemedText>
      <ThemedText type="body" secondary style={{ marginTop: Spacing.xs }}>
        Find answers to common questions about our products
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

      {filteredFaqs.map((faq) => (
        <Pressable 
          key={faq.id}
          style={[styles.faqCard, { backgroundColor: theme.backgroundDefault }]}
          onPress={() => toggleFaq(faq.id)}
        >
          <View style={styles.faqHeader}>
            <View style={[styles.categoryBadge, { backgroundColor: theme.secondary + "20" }]}>
              <ThemedText type="caption" style={{ color: theme.secondary }}>{faq.category}</ThemedText>
            </View>
          </View>
          
          <View style={styles.questionRow}>
            <ThemedText type="body" style={{ flex: 1, fontWeight: "600" }}>{faq.question}</ThemedText>
            <Feather 
              name={expandedFaq === faq.id ? "minus-circle" : "plus-circle"} 
              size={20} 
              color={theme.primary}
              style={{ marginLeft: Spacing.md }}
            />
          </View>

          {expandedFaq === faq.id ? (
            <View style={styles.answerContainer}>
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              <ThemedText type="body" secondary style={{ lineHeight: 24 }}>{faq.answer}</ThemedText>
            </View>
          ) : null}
        </Pressable>
      ))}

      <View style={[styles.contactCard, { backgroundColor: theme.primary + "10", borderColor: theme.primary }]}>
        <Feather name="message-circle" size={24} color={theme.primary} />
        <View style={styles.contactContent}>
          <ThemedText type="h4">Still have questions?</ThemedText>
          <ThemedText type="body" secondary>
            Contact our support team for personalized help
          </ThemedText>
        </View>
      </View>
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
  faqCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  faqHeader: {
    marginBottom: Spacing.sm,
  },
  categoryBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    alignSelf: "flex-start",
  },
  questionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  answerContainer: {
    marginTop: Spacing.md,
  },
  divider: {
    height: 1,
    marginBottom: Spacing.md,
  },
  contactCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginTop: Spacing.lg,
  },
  contactContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
});
