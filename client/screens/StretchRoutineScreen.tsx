import React, { useState, useEffect, useRef } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface Stretch {
  id: string;
  name: string;
  duration: number;
  instruction: string;
  benefits: string;
  icon: keyof typeof Feather.glyphMap;
}

const STRETCHES: Stretch[] = [
  {
    id: "1",
    name: "Deep Breathing",
    duration: 60,
    instruction: "Sit comfortably with spine straight. Breathe deeply through nose, expand belly, exhale slowly through mouth.",
    benefits: "Calms the mind and prepares body for stretching",
    icon: "wind",
  },
  {
    id: "2",
    name: "Neck Rolls",
    duration: 45,
    instruction: "Gently roll head in a circle, first clockwise then counter-clockwise. Keep shoulders relaxed.",
    benefits: "Releases neck tension and improves mobility",
    icon: "rotate-cw",
  },
  {
    id: "3",
    name: "Shoulder Shrugs",
    duration: 30,
    instruction: "Lift shoulders toward ears, hold briefly, then release. Repeat slowly.",
    benefits: "Relieves shoulder tension and stress",
    icon: "arrow-up",
  },
  {
    id: "4",
    name: "Cat-Cow Stretch",
    duration: 60,
    instruction: "On hands and knees, alternate between arching back up (cat) and dipping down (cow).",
    benefits: "Increases spine flexibility and relieves back tension",
    icon: "activity",
  },
  {
    id: "5",
    name: "Child's Pose",
    duration: 90,
    instruction: "Kneel, sit back on heels, extend arms forward, forehead to ground. Breathe deeply.",
    benefits: "Stretches hips, thighs, and ankles while calming the mind",
    icon: "moon",
  },
  {
    id: "6",
    name: "Seated Forward Fold",
    duration: 60,
    instruction: "Sit with legs extended, hinge at hips to reach toward toes. Keep back straight.",
    benefits: "Stretches hamstrings and lower back",
    icon: "chevrons-down",
  },
  {
    id: "7",
    name: "Spinal Twist",
    duration: 45,
    instruction: "Seated, cross one leg over the other, twist torso toward crossed knee. Hold each side.",
    benefits: "Improves spinal mobility and digestion",
    icon: "refresh-cw",
  },
  {
    id: "8",
    name: "Butterfly Stretch",
    duration: 60,
    instruction: "Sit with soles of feet together, knees out. Gently press knees toward floor.",
    benefits: "Opens hips and stretches inner thighs",
    icon: "heart",
  },
  {
    id: "9",
    name: "Meditation",
    duration: 120,
    instruction: "Sit comfortably, close eyes, focus on breath. Let thoughts pass without judgment.",
    benefits: "Centers the mind and promotes inner peace",
    icon: "sun",
  },
];

export default function StretchRoutineScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme, isDark } = useTheme();

  const [isActive, setIsActive] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [completedStretches, setCompletedStretches] = useState<string[]>([]);
  
  const progress = useSharedValue(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const currentStretch = STRETCHES[currentIndex];
  const totalDuration = STRETCHES.reduce((sum, s) => sum + s.duration, 0);
  const completedDuration = STRETCHES.slice(0, currentIndex).reduce((sum, s) => sum + s.duration, 0) + (currentStretch.duration - timeLeft);

  useEffect(() => {
    if (isActive && !isPaused && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            if (currentIndex < STRETCHES.length - 1) {
              setCurrentIndex(i => i + 1);
              setCompletedStretches(c => [...c, currentStretch.id]);
              return STRETCHES[currentIndex + 1].duration;
            } else {
              setIsActive(false);
              setCompletedStretches(c => [...c, currentStretch.id]);
              return 0;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, isPaused, timeLeft, currentIndex]);

  useEffect(() => {
    if (isActive) {
      progress.value = withTiming(completedDuration / totalDuration, { duration: 300 });
    }
  }, [completedDuration, isActive]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const startRoutine = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsActive(true);
    setCurrentIndex(0);
    setTimeLeft(STRETCHES[0].duration);
    setCompletedStretches([]);
    progress.value = 0;
  };

  const togglePause = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsPaused(prev => !prev);
  };

  const skipStretch = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentIndex < STRETCHES.length - 1) {
      setCompletedStretches(c => [...c, currentStretch.id]);
      setCurrentIndex(i => i + 1);
      setTimeLeft(STRETCHES[currentIndex + 1].duration);
    } else {
      setIsActive(false);
      setCompletedStretches(c => [...c, currentStretch.id]);
    }
  };

  const stopRoutine = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsActive(false);
    setCurrentIndex(0);
    setTimeLeft(0);
    progress.value = withTiming(0, { duration: 300 });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatTotalTime = () => {
    const mins = Math.floor(totalDuration / 60);
    return `${mins} min routine`;
  };

  if (!isActive) {
    return (
      <ScrollView 
        style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
          paddingHorizontal: Spacing.lg,
        }}
      >
        <View style={styles.header}>
          <ThemedText type="h2">Buddhist Stretch Routine</ThemedText>
          <ThemedText type="body" secondary>{formatTotalTime()} - {STRETCHES.length} poses</ThemedText>
        </View>

        <View style={[styles.overviewCard, { backgroundColor: theme.backgroundDefault }]}>
          <View style={styles.overviewRow}>
            <View style={styles.overviewItem}>
              <Feather name="clock" size={24} color={theme.primary} />
              <ThemedText type="h4" style={{ marginTop: Spacing.sm }}>{Math.floor(totalDuration / 60)} min</ThemedText>
              <ThemedText type="caption" secondary>Duration</ThemedText>
            </View>
            <View style={styles.overviewItem}>
              <Feather name="activity" size={24} color={theme.secondary} />
              <ThemedText type="h4" style={{ marginTop: Spacing.sm }}>{STRETCHES.length}</ThemedText>
              <ThemedText type="caption" secondary>Poses</ThemedText>
            </View>
            <View style={styles.overviewItem}>
              <Feather name="sun" size={24} color={theme.tertiary} />
              <ThemedText type="h4" style={{ marginTop: Spacing.sm }}>Gentle</ThemedText>
              <ThemedText type="caption" secondary>Intensity</ThemedText>
            </View>
          </View>
        </View>

        <ThemedText type="h4" style={styles.sectionTitle}>Poses Overview</ThemedText>
        {STRETCHES.map((stretch, index) => (
          <View 
            key={stretch.id}
            style={[
              styles.stretchPreview,
              { 
                backgroundColor: theme.backgroundDefault,
                borderLeftColor: theme.primary,
              }
            ]}
          >
            <View style={[styles.stretchNumber, { backgroundColor: theme.primary + "20" }]}>
              <ThemedText type="body" style={{ color: theme.primary, fontWeight: "600" }}>{index + 1}</ThemedText>
            </View>
            <View style={styles.stretchInfo}>
              <ThemedText type="body" style={{ fontWeight: "600" }}>{stretch.name}</ThemedText>
              <ThemedText type="caption" secondary>{formatTime(stretch.duration)}</ThemedText>
            </View>
            <Feather name={stretch.icon} size={20} color={theme.textSecondary} />
          </View>
        ))}

        <Button onPress={startRoutine} style={styles.startButton}>
          Start Routine
        </Button>
      </ScrollView>
    );
  }

  const isComplete = completedStretches.length === STRETCHES.length;

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot, paddingTop: headerHeight }]}>
      <View style={[styles.activeContent, { paddingBottom: insets.bottom + Spacing.xl }]}>
        <View style={[styles.progressBar, { backgroundColor: theme.backgroundSecondary }]}>
          <Animated.View style={[styles.progressFill, { backgroundColor: theme.primary }, progressStyle]} />
        </View>
        <ThemedText type="caption" secondary style={styles.progressText}>
          {currentIndex + 1} of {STRETCHES.length} poses
        </ThemedText>

        {isComplete ? (
          <View style={styles.completeContainer}>
            <View style={[styles.completeCircle, { backgroundColor: theme.success + "20" }]}>
              <Feather name="check-circle" size={64} color={theme.success} />
            </View>
            <ThemedText type="h2" style={{ marginTop: Spacing.xl }}>Great Job!</ThemedText>
            <ThemedText type="body" secondary style={{ marginTop: Spacing.sm }}>
              You completed the full routine
            </ThemedText>
            <Button onPress={stopRoutine} style={styles.doneButton}>
              Done
            </Button>
          </View>
        ) : (
          <>
            <View style={[styles.currentStretch, { backgroundColor: theme.backgroundDefault }]}>
              <View style={[styles.stretchIcon, { backgroundColor: theme.primary + "20" }]}>
                <Feather name={currentStretch.icon} size={48} color={theme.primary} />
              </View>
              <ThemedText type="h2" style={{ marginTop: Spacing.lg }}>{currentStretch.name}</ThemedText>
              <ThemedText type="display" style={{ color: theme.primary, marginVertical: Spacing.lg }}>
                {formatTime(timeLeft)}
              </ThemedText>
              <ThemedText type="body" secondary style={{ textAlign: "center" }}>
                {currentStretch.instruction}
              </ThemedText>
              <View style={[styles.benefitTag, { backgroundColor: theme.success + "20" }]}>
                <Feather name="heart" size={14} color={theme.success} />
                <ThemedText type="caption" style={{ color: theme.success, marginLeft: Spacing.xs }}>
                  {currentStretch.benefits}
                </ThemedText>
              </View>
            </View>

            <View style={styles.controls}>
              <Pressable 
                style={[styles.controlButton, { backgroundColor: theme.backgroundDefault }]}
                onPress={stopRoutine}
              >
                <Feather name="x" size={24} color={theme.error} />
              </Pressable>
              <Pressable 
                style={[styles.playButton, { backgroundColor: theme.primary }]}
                onPress={togglePause}
              >
                <Feather name={isPaused ? "play" : "pause"} size={32} color="#FFFFFF" />
              </Pressable>
              <Pressable 
                style={[styles.controlButton, { backgroundColor: theme.backgroundDefault }]}
                onPress={skipStretch}
              >
                <Feather name="skip-forward" size={24} color={theme.text} />
              </Pressable>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    marginBottom: Spacing.xl,
  },
  overviewCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
  },
  overviewRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  overviewItem: {
    alignItems: "center",
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  stretchPreview: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderLeftWidth: 3,
    marginBottom: Spacing.sm,
  },
  stretchNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  stretchInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  startButton: {
    marginTop: Spacing.xl,
  },
  activeContent: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
    marginTop: Spacing.lg,
  },
  progressFill: {
    height: "100%",
  },
  progressText: {
    textAlign: "center",
    marginTop: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  currentStretch: {
    flex: 1,
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  stretchIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  benefitTag: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.lg,
  },
  controls: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.lg,
    marginTop: Spacing.xl,
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  completeContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  completeCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  doneButton: {
    marginTop: Spacing.xl,
    minWidth: 200,
  },
});
