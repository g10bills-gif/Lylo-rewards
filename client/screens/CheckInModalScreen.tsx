import React, { useState } from "react";
import { View, StyleSheet, Pressable, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
} from "react-native-reanimated";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

const RITUALS = [
  { id: "stretch", title: "Morning Stretching", icon: "activity" as const, points: 15 },
  { id: "nature", title: "Nature Walk", icon: "compass" as const, points: 20 },
];

const SUPPLEMENTS = [
  { id: "seamoss", name: "Seamoss Gel", icon: "droplet" as const },
  { id: "moringa", name: "Moringa Seeds", icon: "sun" as const },
  { id: "testosterone", name: "Testosterone Booster", icon: "zap" as const },
  { id: "detox", name: "Heavy Metal Detox", icon: "filter" as const },
];

const MOOD_LEVELS = [
  { id: 1, icon: "frown" as const, label: "Low" },
  { id: 2, icon: "meh" as const, label: "Okay" },
  { id: 3, icon: "smile" as const, label: "Good" },
  { id: 4, icon: "sun" as const, label: "Great" },
  { id: 5, icon: "star" as const, label: "Amazing" },
];

const WATER_GOAL = 8;

export default function CheckInModalScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation();
  const { theme, isDark } = useTheme();

  const [completedRituals, setCompletedRituals] = useState<string[]>([]);
  const [takenSupplements, setTakenSupplements] = useState<string[]>([]);
  const [waterCount, setWaterCount] = useState(4);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [journalEntry, setJournalEntry] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const celebrationScale = useSharedValue(1);

  const celebrationStyle = useAnimatedStyle(() => ({
    transform: [{ scale: celebrationScale.value }],
  }));

  const toggleRitual = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCompletedRituals(prev =>
      prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
    );
  };

  const toggleSupplement = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTakenSupplements(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const adjustWater = (delta: number) => {
    Haptics.selectionAsync();
    setWaterCount(prev => Math.max(0, Math.min(WATER_GOAL, prev + delta)));
  };

  const selectMood = (id: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedMood(id);
  };

  const calculatePoints = () => {
    let points = 0;
    points += completedRituals.length * 15;
    points += takenSupplements.length * 10;
    points += waterCount >= WATER_GOAL ? 10 : 0;
    points += selectedMood ? 5 : 0;
    points += journalEntry.length > 20 ? 10 : 0;
    return points;
  };

  const handleSubmit = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    celebrationScale.value = withSequence(
      withSpring(1.1, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );
    setSubmitted(true);
    setTimeout(() => {
      navigation.goBack();
    }, 2000);
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  if (submitted) {
    return (
      <View style={[styles.container, styles.successContainer, { backgroundColor: theme.backgroundRoot }]}>
        <Animated.View style={[styles.successContent, celebrationStyle]}>
          <View style={[styles.successIcon, { backgroundColor: theme.primary }]}>
            <Feather name="check" size={48} color="#FFFFFF" />
          </View>
          <ThemedText type="h1" style={styles.successTitle}>Great Job!</ThemedText>
          <ThemedText type="body" secondary style={styles.successSubtitle}>
            You earned {calculatePoints()} points today
          </ThemedText>
        </Animated.View>
      </View>
    );
  }

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <View style={styles.dateHeader}>
        <ThemedText type="h2">{today}</ThemedText>
        <View style={[styles.streakBadge, { backgroundColor: theme.gold + "20" }]}>
          <Feather name="zap" size={14} color={theme.gold} />
          <ThemedText type="small" style={{ color: theme.gold, marginLeft: 4 }}>7 day streak</ThemedText>
        </View>
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>Daily Rituals</ThemedText>
      <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
        {RITUALS.map((ritual, index) => (
          <Pressable
            key={ritual.id}
            style={[
              styles.ritualRow,
              index < RITUALS.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }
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
            <Feather name={ritual.icon} size={20} color={theme.textSecondary} style={{ marginLeft: Spacing.md }} />
            <ThemedText type="body" style={{ flex: 1, marginLeft: Spacing.md }}>{ritual.title}</ThemedText>
            <View style={[styles.pointsBadge, { backgroundColor: isDark ? theme.backgroundTertiary : theme.backgroundSecondary }]}>
              <ThemedText type="caption" style={{ color: theme.gold }}>+{ritual.points}</ThemedText>
            </View>
          </Pressable>
        ))}
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>Supplements Taken</ThemedText>
      <View style={styles.supplementsGrid}>
        {SUPPLEMENTS.map((supplement) => (
          <Pressable
            key={supplement.id}
            style={[
              styles.supplementItem,
              { 
                backgroundColor: theme.backgroundDefault,
                borderColor: takenSupplements.includes(supplement.id) ? theme.primary : "transparent",
                borderWidth: 2,
              }
            ]}
            onPress={() => toggleSupplement(supplement.id)}
          >
            <View style={[
              styles.supplementIcon,
              { backgroundColor: takenSupplements.includes(supplement.id) ? theme.primary + "20" : theme.backgroundSecondary }
            ]}>
              <Feather 
                name={supplement.icon} 
                size={20} 
                color={takenSupplements.includes(supplement.id) ? theme.primary : theme.textSecondary} 
              />
            </View>
            <ThemedText type="caption" style={{ textAlign: "center" }} numberOfLines={2}>
              {supplement.name}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>Hydration</ThemedText>
      <View style={[styles.section, styles.hydrationSection, { backgroundColor: theme.backgroundDefault }]}>
        <Pressable
          style={[styles.hydrationButton, { backgroundColor: theme.backgroundSecondary }]}
          onPress={() => adjustWater(-1)}
        >
          <Feather name="minus" size={20} color={theme.text} />
        </Pressable>
        <View style={styles.waterGlasses}>
          {Array.from({ length: WATER_GOAL }).map((_, index) => (
            <View 
              key={index}
              style={[
                styles.waterGlass,
                { backgroundColor: index < waterCount ? theme.tertiary : theme.backgroundSecondary }
              ]}
            >
              <Feather 
                name="droplet" 
                size={16} 
                color={index < waterCount ? "#FFFFFF" : theme.textSecondary} 
              />
            </View>
          ))}
        </View>
        <Pressable
          style={[styles.hydrationButton, { backgroundColor: theme.backgroundSecondary }]}
          onPress={() => adjustWater(1)}
        >
          <Feather name="plus" size={20} color={theme.text} />
        </Pressable>
      </View>
      <ThemedText type="caption" secondary style={styles.hydrationLabel}>
        {waterCount} / {WATER_GOAL} glasses
      </ThemedText>

      <ThemedText type="h3" style={styles.sectionTitle}>Energy Level</ThemedText>
      <View style={styles.moodRow}>
        {MOOD_LEVELS.map((mood) => (
          <Pressable
            key={mood.id}
            style={[
              styles.moodItem,
              { 
                backgroundColor: selectedMood === mood.id ? theme.primary : theme.backgroundDefault,
              }
            ]}
            onPress={() => selectMood(mood.id)}
          >
            <Feather 
              name={mood.icon} 
              size={24} 
              color={selectedMood === mood.id ? "#FFFFFF" : theme.textSecondary} 
            />
            <ThemedText 
              type="caption" 
              style={{ 
                color: selectedMood === mood.id ? "#FFFFFF" : theme.textSecondary,
                marginTop: Spacing.xs,
              }}
            >
              {mood.label}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>Journal (Optional)</ThemedText>
      <TextInput
        style={[
          styles.journalInput,
          { 
            backgroundColor: theme.backgroundDefault,
            color: theme.text,
            borderColor: theme.border,
          }
        ]}
        placeholder="How are you feeling today? Share your thoughts..."
        placeholderTextColor={theme.textSecondary}
        multiline
        numberOfLines={4}
        value={journalEntry}
        onChangeText={setJournalEntry}
        textAlignVertical="top"
      />

      <View style={[styles.pointsPreview, { backgroundColor: theme.gold + "15" }]}>
        <Feather name="award" size={20} color={theme.gold} />
        <ThemedText type="body" style={{ marginLeft: Spacing.sm, color: theme.gold }}>
          Points to earn: {calculatePoints()}
        </ThemedText>
      </View>

      <Button onPress={handleSubmit} style={styles.submitButton}>
        Complete Check-In
      </Button>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  successContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  successContent: {
    alignItems: "center",
  },
  successIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  successTitle: {
    marginBottom: Spacing.sm,
  },
  successSubtitle: {
    textAlign: "center",
  },
  dateHeader: {
    marginBottom: Spacing.xl,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    marginTop: Spacing.sm,
  },
  sectionTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  section: {
    borderRadius: BorderRadius.md,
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
  pointsBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  supplementsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  supplementItem: {
    width: "48%",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  supplementIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  hydrationSection: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
  },
  hydrationButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  waterGlasses: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.xs,
  },
  waterGlass: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  hydrationLabel: {
    textAlign: "center",
    marginTop: Spacing.sm,
  },
  moodRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  moodItem: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  journalInput: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    minHeight: 100,
    borderWidth: 1,
    fontSize: 16,
  },
  pointsPreview: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xl,
  },
  submitButton: {
    marginTop: Spacing.lg,
  },
});
