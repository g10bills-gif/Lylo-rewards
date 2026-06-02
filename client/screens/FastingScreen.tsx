import React, { useState, useEffect, useRef } from "react";
import { View, StyleSheet, Pressable, ScrollView } from "react-native";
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

interface FastingPlan {
  id: string;
  name: string;
  fastHours: number;
  eatHours: number;
  description: string;
}

const FASTING_PLANS: FastingPlan[] = [
  { id: "16-8", name: "16:8", fastHours: 16, eatHours: 8, description: "Most popular. Fast 16 hours, eat in 8-hour window." },
  { id: "18-6", name: "18:6", fastHours: 18, eatHours: 6, description: "Intermediate. Fast 18 hours, eat in 6-hour window." },
  { id: "20-4", name: "20:4", fastHours: 20, eatHours: 4, description: "Advanced. Fast 20 hours, eat in 4-hour window." },
  { id: "24", name: "24h", fastHours: 24, eatHours: 0, description: "One meal a day (OMAD). Full day fast." },
];

export default function FastingScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme, isDark } = useTheme();

  const [selectedPlan, setSelectedPlan] = useState<FastingPlan>(FASTING_PLANS[0]);
  const [isFasting, setIsFasting] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  
  const progress = useSharedValue(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const targetSeconds = selectedPlan.fastHours * 3600;

  useEffect(() => {
    if (isFasting && startTime) {
      intervalRef.current = setInterval(() => {
        const now = new Date();
        const elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        setElapsedSeconds(elapsed);
        progress.value = withTiming(Math.min(elapsed / targetSeconds, 1), { duration: 500 });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isFasting, startTime, targetSeconds]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const startFast = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setStartTime(new Date());
    setIsFasting(true);
    setElapsedSeconds(0);
    progress.value = 0;
  };

  const endFast = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsFasting(false);
    setStartTime(null);
    progress.value = withTiming(0, { duration: 300 });
  };

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  const formatTimeRemaining = () => {
    const remaining = Math.max(targetSeconds - elapsedSeconds, 0);
    return formatTime(remaining);
  };

  const getPercentComplete = () => {
    return Math.min(Math.round((elapsedSeconds / targetSeconds) * 100), 100);
  };

  const getPhase = () => {
    const hours = elapsedSeconds / 3600;
    if (hours < 4) return { name: "Blood Sugar Drop", color: theme.warning };
    if (hours < 12) return { name: "Fat Burning", color: theme.secondary };
    if (hours < 18) return { name: "Ketosis", color: theme.primary };
    return { name: "Deep Ketosis", color: theme.success };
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
      {!isFasting ? (
        <>
          <ThemedText type="h3" style={styles.sectionTitle}>Select Fasting Plan</ThemedText>
          {FASTING_PLANS.map((plan) => (
            <Pressable
              key={plan.id}
              style={[
                styles.planCard,
                { 
                  backgroundColor: theme.backgroundDefault,
                  borderColor: selectedPlan.id === plan.id ? theme.primary : "transparent",
                  borderWidth: 2,
                }
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                setSelectedPlan(plan);
              }}
            >
              <View style={styles.planHeader}>
                <View style={[styles.planBadge, { backgroundColor: theme.primary + "20" }]}>
                  <ThemedText type="h3" style={{ color: theme.primary }}>{plan.name}</ThemedText>
                </View>
                {selectedPlan.id === plan.id ? (
                  <Feather name="check-circle" size={24} color={theme.primary} />
                ) : null}
              </View>
              <ThemedText type="body" secondary style={{ marginTop: Spacing.sm }}>{plan.description}</ThemedText>
              <View style={styles.planDetails}>
                <View style={styles.planDetail}>
                  <Feather name="moon" size={16} color={theme.textSecondary} />
                  <ThemedText type="small" secondary style={{ marginLeft: Spacing.xs }}>
                    {plan.fastHours}h fasting
                  </ThemedText>
                </View>
                {plan.eatHours > 0 ? (
                  <View style={styles.planDetail}>
                    <Feather name="sun" size={16} color={theme.textSecondary} />
                    <ThemedText type="small" secondary style={{ marginLeft: Spacing.xs }}>
                      {plan.eatHours}h eating
                    </ThemedText>
                  </View>
                ) : null}
              </View>
            </Pressable>
          ))}

          <Button onPress={startFast} style={styles.startButton}>
            Start {selectedPlan.name} Fast
          </Button>
        </>
      ) : (
        <>
          <View style={[styles.timerCard, { backgroundColor: theme.backgroundDefault }]}>
            <ThemedText type="caption" secondary>Time Elapsed</ThemedText>
            <ThemedText type="display" style={{ color: theme.primary, marginVertical: Spacing.md }}>
              {formatTime(elapsedSeconds)}
            </ThemedText>
            
            <View style={[styles.progressBar, { backgroundColor: theme.backgroundSecondary }]}>
              <Animated.View 
                style={[
                  styles.progressFill, 
                  { backgroundColor: theme.primary },
                  progressStyle
                ]} 
              />
            </View>
            
            <View style={styles.progressLabels}>
              <ThemedText type="caption" secondary>0h</ThemedText>
              <ThemedText type="caption" style={{ color: theme.primary, fontWeight: "600" }}>
                {getPercentComplete()}%
              </ThemedText>
              <ThemedText type="caption" secondary>{selectedPlan.fastHours}h</ThemedText>
            </View>

            <View style={[styles.phaseIndicator, { backgroundColor: getPhase().color + "20" }]}>
              <Feather name="zap" size={16} color={getPhase().color} />
              <ThemedText type="body" style={{ color: getPhase().color, marginLeft: Spacing.sm, fontWeight: "600" }}>
                {getPhase().name}
              </ThemedText>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}>
              <Feather name="clock" size={20} color={theme.secondary} />
              <ThemedText type="h4" style={{ marginTop: Spacing.sm }}>{formatTimeRemaining()}</ThemedText>
              <ThemedText type="caption" secondary>Remaining</ThemedText>
            </View>
            <View style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}>
              <Feather name="target" size={20} color={theme.primary} />
              <ThemedText type="h4" style={{ marginTop: Spacing.sm }}>{selectedPlan.fastHours}h</ThemedText>
              <ThemedText type="caption" secondary>Goal</ThemedText>
            </View>
          </View>

          <View style={[styles.tipsCard, { backgroundColor: theme.backgroundDefault }]}>
            <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>Tips During Fast</ThemedText>
            <View style={styles.tipRow}>
              <Feather name="droplet" size={16} color={theme.tertiary} />
              <ThemedText type="body" secondary style={{ marginLeft: Spacing.sm, flex: 1 }}>
                Stay hydrated - drink water, black coffee, or tea
              </ThemedText>
            </View>
            <View style={styles.tipRow}>
              <Feather name="activity" size={16} color={theme.tertiary} />
              <ThemedText type="body" secondary style={{ marginLeft: Spacing.sm, flex: 1 }}>
                Light exercise can help suppress hunger
              </ThemedText>
            </View>
            <View style={styles.tipRow}>
              <Feather name="moon" size={16} color={theme.tertiary} />
              <ThemedText type="body" secondary style={{ marginLeft: Spacing.sm, flex: 1 }}>
                Get enough sleep for best results
              </ThemedText>
            </View>
          </View>

          <Button onPress={endFast} variant="secondary" style={styles.endButton}>
            End Fast Early
          </Button>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  planCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  planHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  planBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  planDetails: {
    flexDirection: "row",
    gap: Spacing.lg,
    marginTop: Spacing.md,
  },
  planDetail: {
    flexDirection: "row",
    alignItems: "center",
  },
  startButton: {
    marginTop: Spacing.lg,
  },
  timerCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  progressBar: {
    width: "100%",
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginTop: Spacing.md,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: Spacing.xs,
  },
  phaseIndicator: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.lg,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  tipsCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  tipRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  endButton: {
    marginTop: Spacing.md,
  },
});
