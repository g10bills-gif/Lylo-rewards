import React, { useState } from "react";
import { View, StyleSheet, Pressable, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

const WATER_GOAL = 8;
const GLASS_SIZE = 250;

interface WaterEntry {
  id: string;
  time: Date;
  amount: number;
}

export default function WaterTrackerScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme, isDark } = useTheme();

  const [glasses, setGlasses] = useState<WaterEntry[]>([]);
  const waterLevel = useSharedValue(0);

  const totalMl = glasses.reduce((sum, g) => sum + g.amount, 0);
  const progress = Math.min(glasses.length / WATER_GOAL, 1);

  const waterAnimatedStyle = useAnimatedStyle(() => ({
    height: `${waterLevel.value * 100}%`,
  }));

  const addGlass = (amount: number = GLASS_SIZE) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const newEntry: WaterEntry = {
      id: Date.now().toString(),
      time: new Date(),
      amount,
    };
    setGlasses(prev => [...prev, newEntry]);
    waterLevel.value = withSpring(Math.min((glasses.length + 1) / WATER_GOAL, 1), {
      damping: 15,
      stiffness: 100,
    });
  };

  const removeLastGlass = () => {
    if (glasses.length === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setGlasses(prev => prev.slice(0, -1));
    waterLevel.value = withSpring(Math.max((glasses.length - 1) / WATER_GOAL, 0), {
      damping: 15,
      stiffness: 100,
    });
  };

  const resetDay = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setGlasses([]);
    waterLevel.value = withSpring(0, { damping: 15, stiffness: 100 });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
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
      <View style={styles.header}>
        <ThemedText type="h2">Daily Water Intake</ThemedText>
        <ThemedText type="body" secondary>Goal: {WATER_GOAL} glasses ({WATER_GOAL * GLASS_SIZE}ml)</ThemedText>
      </View>

      <View style={[styles.glassContainer, { backgroundColor: theme.backgroundDefault }]}>
        <View style={styles.glassOutline}>
          <Animated.View 
            style={[
              styles.waterFill,
              { backgroundColor: theme.tertiary + "60" },
              waterAnimatedStyle,
            ]} 
          />
          <View style={styles.glassContent}>
            <ThemedText type="display" style={{ color: theme.primary }}>
              {glasses.length}
            </ThemedText>
            <ThemedText type="h4" secondary>of {WATER_GOAL}</ThemedText>
            <ThemedText type="body" secondary style={{ marginTop: Spacing.sm }}>
              {totalMl}ml / {WATER_GOAL * GLASS_SIZE}ml
            </ThemedText>
          </View>
        </View>
        
        <View style={styles.glassIcons}>
          {Array.from({ length: WATER_GOAL }).map((_, i) => (
            <View 
              key={i} 
              style={[
                styles.glassIcon,
                { 
                  backgroundColor: i < glasses.length ? theme.tertiary : theme.backgroundSecondary,
                }
              ]}
            >
              <Feather 
                name="droplet" 
                size={16} 
                color={i < glasses.length ? "#FFFFFF" : theme.textSecondary} 
              />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.buttonRow}>
        <Pressable 
          style={[styles.minusButton, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}
          onPress={removeLastGlass}
        >
          <Feather name="minus" size={24} color={theme.text} />
        </Pressable>
        <Button onPress={() => addGlass()} style={styles.addButton}>
          <View style={styles.addButtonContent}>
            <Feather name="plus" size={24} color="#FFFFFF" />
            <ThemedText type="h4" style={{ color: "#FFFFFF", marginLeft: Spacing.sm }}>
              Add Glass
            </ThemedText>
          </View>
        </Button>
      </View>

      <View style={styles.quickAdd}>
        <ThemedText type="h4" style={styles.sectionTitle}>Quick Add</ThemedText>
        <View style={styles.quickAddRow}>
          {[100, 250, 500, 750].map(ml => (
            <Pressable
              key={ml}
              style={[styles.quickAddButton, { backgroundColor: theme.backgroundDefault }]}
              onPress={() => addGlass(ml)}
            >
              <ThemedText type="small">{ml}ml</ThemedText>
            </Pressable>
          ))}
        </View>
      </View>

      {glasses.length > 0 ? (
        <View style={[styles.historyCard, { backgroundColor: theme.backgroundDefault }]}>
          <View style={styles.historyHeader}>
            <ThemedText type="h4">Today's Log</ThemedText>
            <Pressable onPress={resetDay}>
              <ThemedText type="small" style={{ color: theme.error }}>Reset</ThemedText>
            </Pressable>
          </View>
          {glasses.slice().reverse().map((entry, index) => (
            <View 
              key={entry.id} 
              style={[
                styles.historyRow,
                index < glasses.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }
              ]}
            >
              <View style={[styles.historyDot, { backgroundColor: theme.tertiary }]} />
              <ThemedText type="body" style={{ flex: 1 }}>{entry.amount}ml</ThemedText>
              <ThemedText type="caption" secondary>{formatTime(entry.time)}</ThemedText>
            </View>
          ))}
        </View>
      ) : null}

      <View style={[styles.tipsCard, { backgroundColor: theme.backgroundDefault }]}>
        <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>Hydration Benefits</ThemedText>
        <View style={styles.benefitRow}>
          <Feather name="zap" size={16} color={theme.primary} />
          <ThemedText type="body" secondary style={{ marginLeft: Spacing.sm, flex: 1 }}>
            Boosts energy and fights fatigue
          </ThemedText>
        </View>
        <View style={styles.benefitRow}>
          <Feather name="heart" size={16} color={theme.primary} />
          <ThemedText type="body" secondary style={{ marginLeft: Spacing.sm, flex: 1 }}>
            Supports healthy skin and digestion
          </ThemedText>
        </View>
        <View style={styles.benefitRow}>
          <Feather name="cpu" size={16} color={theme.primary} />
          <ThemedText type="body" secondary style={{ marginLeft: Spacing.sm, flex: 1 }}>
            Improves focus and concentration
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
  header: {
    marginBottom: Spacing.xl,
  },
  glassContainer: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  glassOutline: {
    width: 160,
    height: 200,
    borderWidth: 3,
    borderColor: "#7BA3C7",
    borderRadius: BorderRadius.lg,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    overflow: "hidden",
    position: "relative",
    marginBottom: Spacing.lg,
  },
  waterFill: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  glassContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  glassIcons: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  glassIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  minusButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  addButton: {
    flex: 1,
  },
  addButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  quickAdd: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  quickAddRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  quickAddButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  historyCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  historyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.md,
  },
  tipsCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
});
