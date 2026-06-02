import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

interface FamilyActivity {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
  ageRange: string;
  duration: string;
  points: number;
}

const FAMILY_ACTIVITIES: FamilyActivity[] = [
  {
    id: "morning-stretch",
    title: "Family Morning Stretch",
    description: "Start the day together with 5 minutes of gentle stretching. Great for all ages!",
    icon: "activity",
    color: "#E74C3C",
    ageRange: "All ages",
    duration: "5-10 min",
    points: 20,
  },
  {
    id: "nature-walk",
    title: "Family Nature Walk",
    description: "Take a walk outside together. Look for birds, flowers, and interesting plants.",
    icon: "compass",
    color: "#27AE60",
    ageRange: "All ages",
    duration: "20-30 min",
    points: 30,
  },
  {
    id: "healthy-cooking",
    title: "Cook Together",
    description: "Make a healthy meal or smoothie as a family. Kids love helping in the kitchen!",
    icon: "coffee",
    color: "#F39C12",
    ageRange: "3+ years",
    duration: "15-30 min",
    points: 25,
  },
  {
    id: "breathing-time",
    title: "Calm Breathing Time",
    description: "Practice deep breathing together. Take 5 slow breaths in through the nose, out through the mouth.",
    icon: "wind",
    color: "#3498DB",
    ageRange: "4+ years",
    duration: "3-5 min",
    points: 15,
  },
  {
    id: "brain-games",
    title: "Family Brain Games",
    description: "Play memory games, puzzles, or math challenges together. Learning is more fun as a family!",
    icon: "cpu",
    color: "#8E44AD",
    ageRange: "All ages",
    duration: "10-15 min",
    points: 20,
  },
  {
    id: "water-challenge",
    title: "Family Water Challenge",
    description: "See who can drink their daily water goal first. Stay hydrated together!",
    icon: "droplet",
    color: "#1ABC9C",
    ageRange: "All ages",
    duration: "All day",
    points: 15,
  },
  {
    id: "bedtime-routine",
    title: "Healthy Bedtime Routine",
    description: "Wind down together with calming activities. No screens, just family time.",
    icon: "moon",
    color: "#9B59B6",
    ageRange: "All ages",
    duration: "15-20 min",
    points: 20,
  },
  {
    id: "gratitude",
    title: "Gratitude Circle",
    description: "Share what you're thankful for today. Great for dinner time or before bed.",
    icon: "heart",
    color: "#E91E63",
    ageRange: "3+ years",
    duration: "5 min",
    points: 15,
  },
];

const FAMILY_TIPS = [
  "Lead by example - children learn wellness habits by watching you",
  "Make it fun, not a chore - use games and challenges",
  "Start small - even 5 minutes of activity together counts",
  "Celebrate progress together as a family",
  "Keep healthy snacks visible and accessible for kids",
  "Create a family wellness chart to track everyone's progress",
];

const KIDS_SUPPLEMENTS = [
  {
    name: "Sea Moss Smoothie",
    description: "Blend 1 tsp sea moss gel with fruits. Kids love the fruity taste!",
    benefits: "92 minerals for growing bodies",
    icon: "droplet",
  },
  {
    name: "Moringa Powder",
    description: "Add a small pinch to smoothies or pancake batter.",
    benefits: "Vitamins A, C, E for strong immune systems",
    icon: "sun",
  },
  {
    name: "Elderberry Syrup",
    description: "1 teaspoon daily during cold season.",
    benefits: "Natural immune support for little ones",
    icon: "shield",
  },
];

export default function FamilyWellnessScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [completedActivities, setCompletedActivities] = useState<string[]>([]);

  const toggleActivity = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCompletedActivities(prev =>
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const totalPoints = FAMILY_ACTIVITIES
    .filter(a => completedActivities.includes(a.id))
    .reduce((sum, a) => sum + a.points, 0);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <ThemedText type="h2">Family Wellness</ThemedText>
      <ThemedText type="body" secondary style={{ marginTop: Spacing.xs }}>
        Healthy habits are better together
      </ThemedText>

      <View style={[styles.pointsCard, { backgroundColor: theme.primary }]}>
        <Feather name="users" size={24} color="#FFFFFF" />
        <View style={styles.pointsContent}>
          <ThemedText type="h3" style={{ color: "#FFFFFF" }}>
            Family Points Today
          </ThemedText>
          <ThemedText type="h1" style={{ color: "#FFFFFF" }}>
            {totalPoints}
          </ThemedText>
        </View>
        <View style={[styles.starBadge, { backgroundColor: theme.gold }]}>
          <Feather name="star" size={16} color="#FFFFFF" />
        </View>
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>
        Family Activities
      </ThemedText>
      <ThemedText type="caption" secondary style={{ marginBottom: Spacing.md }}>
        Complete activities together to earn family points
      </ThemedText>

      {FAMILY_ACTIVITIES.map((activity) => (
        <Pressable
          key={activity.id}
          style={[
            styles.activityCard,
            { backgroundColor: theme.backgroundDefault },
            completedActivities.includes(activity.id) && { borderWidth: 2, borderColor: theme.success },
          ]}
          onPress={() => toggleActivity(activity.id)}
        >
          <View style={styles.activityHeader}>
            <View style={[styles.activityIcon, { backgroundColor: activity.color + "20" }]}>
              <Feather name={activity.icon} size={24} color={activity.color} />
            </View>
            <View style={styles.activityInfo}>
              <ThemedText type="h4">{activity.title}</ThemedText>
              <View style={styles.activityMeta}>
                <View style={styles.metaBadge}>
                  <Feather name="users" size={10} color={theme.textSecondary} />
                  <ThemedText type="caption" secondary style={{ marginLeft: 4 }}>
                    {activity.ageRange}
                  </ThemedText>
                </View>
                <View style={styles.metaBadge}>
                  <Feather name="clock" size={10} color={theme.textSecondary} />
                  <ThemedText type="caption" secondary style={{ marginLeft: 4 }}>
                    {activity.duration}
                  </ThemedText>
                </View>
              </View>
            </View>
            <View style={[
              styles.checkbox,
              { borderColor: theme.primary },
              completedActivities.includes(activity.id) && { backgroundColor: theme.success, borderColor: theme.success }
            ]}>
              {completedActivities.includes(activity.id) ? (
                <Feather name="check" size={16} color="#FFFFFF" />
              ) : null}
            </View>
          </View>
          <ThemedText type="body" secondary style={{ marginTop: Spacing.sm }}>
            {activity.description}
          </ThemedText>
          <View style={[styles.pointsBadge, { backgroundColor: theme.gold + "20" }]}>
            <Feather name="star" size={12} color={theme.gold} />
            <ThemedText type="caption" style={{ color: theme.gold, marginLeft: 4 }}>
              +{activity.points} points
            </ThemedText>
          </View>
        </Pressable>
      ))}

      <ThemedText type="h3" style={styles.sectionTitle}>
        Kid-Friendly Supplements
      </ThemedText>
      <ThemedText type="caption" secondary style={{ marginBottom: Spacing.md }}>
        Safe and tasty ways to boost your child's nutrition
      </ThemedText>

      {KIDS_SUPPLEMENTS.map((supp, index) => (
        <View
          key={index}
          style={[styles.supplementCard, { backgroundColor: theme.backgroundDefault }]}
        >
          <View style={[styles.suppIcon, { backgroundColor: theme.primary + "20" }]}>
            <Feather name={supp.icon as any} size={20} color={theme.primary} />
          </View>
          <View style={styles.suppContent}>
            <ThemedText type="body" style={{ fontWeight: "600" }}>{supp.name}</ThemedText>
            <ThemedText type="caption" secondary>{supp.description}</ThemedText>
            <View style={[styles.benefitBadge, { backgroundColor: theme.success + "15" }]}>
              <Feather name="heart" size={10} color={theme.success} />
              <ThemedText type="caption" style={{ color: theme.success, marginLeft: 4 }}>
                {supp.benefits}
              </ThemedText>
            </View>
          </View>
        </View>
      ))}

      <ThemedText type="h3" style={styles.sectionTitle}>
        Family Wellness Tips
      </ThemedText>

      <View style={[styles.tipsCard, { backgroundColor: theme.backgroundDefault }]}>
        {FAMILY_TIPS.map((tip, index) => (
          <View key={index} style={styles.tipRow}>
            <Feather name="check-circle" size={16} color={theme.success} />
            <ThemedText type="body" secondary style={{ flex: 1, marginLeft: Spacing.sm }}>
              {tip}
            </ThemedText>
          </View>
        ))}
      </View>

      <Pressable
        style={[styles.brainGamesButton, { backgroundColor: "#8E44AD" }]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          navigation.navigate("BrainGames");
        }}
      >
        <Feather name="cpu" size={24} color="#FFFFFF" />
        <View style={styles.brainGamesContent}>
          <ThemedText type="h4" style={{ color: "#FFFFFF" }}>
            Play Brain Games Together
          </ThemedText>
          <ThemedText type="caption" style={{ color: "rgba(255,255,255,0.8)" }}>
            Fun for the whole family
          </ThemedText>
        </View>
        <Feather name="arrow-right" size={20} color="#FFFFFF" />
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  pointsCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xl,
  },
  pointsContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  starBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  sectionTitle: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.sm,
  },
  activityCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  activityHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  activityInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  activityMeta: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  metaBadge: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  pointsBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    marginTop: Spacing.sm,
  },
  supplementCard: {
    flexDirection: "row",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  suppIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  suppContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  benefitBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
    marginTop: Spacing.xs,
  },
  tipsCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  tipRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  brainGamesButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xl,
  },
  brainGamesContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
});
