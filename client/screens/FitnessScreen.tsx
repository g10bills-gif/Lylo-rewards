import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface WorkoutDay {
  day: string;
  focus: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
  exercises: Exercise[];
}

interface Exercise {
  name: string;
  duration: string;
  sets?: number;
  reps?: string;
  notes?: string;
}

const WEEKLY_PROGRAM: WorkoutDay[] = [
  {
    day: "Monday",
    focus: "Power Training",
    icon: "zap",
    color: "#E74C3C",
    exercises: [
      { name: "Warm-up Stretches", duration: "5 min" },
      { name: "Squats", duration: "3 sets", sets: 3, reps: "12-15" },
      { name: "Push-ups", duration: "3 sets", sets: 3, reps: "10-15" },
      { name: "Lunges", duration: "3 sets", sets: 3, reps: "10 each leg" },
      { name: "Plank Hold", duration: "3 sets", reps: "30-60 sec" },
      { name: "Deadlifts (if equipment)", duration: "3 sets", sets: 3, reps: "8-10" },
      { name: "Cool-down Stretch", duration: "5 min" },
    ],
  },
  {
    day: "Tuesday",
    focus: "Circuit Training",
    icon: "repeat",
    color: "#F39C12",
    exercises: [
      { name: "Jump Rope / High Knees", duration: "2 min" },
      { name: "Burpees", duration: "45 sec" },
      { name: "Mountain Climbers", duration: "45 sec" },
      { name: "Box Jumps / Jump Squats", duration: "45 sec" },
      { name: "Battle Ropes / Air Punches", duration: "45 sec" },
      { name: "Rest", duration: "1 min", notes: "Repeat circuit 3-4 times" },
      { name: "Ab Circuit", duration: "10 min", notes: "Crunches, leg raises, Russian twists" },
    ],
  },
  {
    day: "Wednesday",
    focus: "Swimming & Recovery",
    icon: "droplet",
    color: "#3498DB",
    exercises: [
      { name: "Warm-up Laps", duration: "5 min", notes: "Easy freestyle" },
      { name: "Freestyle Sprints", duration: "10 min", notes: "4x50m with rest" },
      { name: "Backstroke", duration: "5 min" },
      { name: "Breaststroke", duration: "5 min" },
      { name: "Treading Water", duration: "5 min" },
      { name: "Cool-down Laps", duration: "5 min" },
      { name: "Pool Stretching", duration: "5 min", notes: "Gentle stretches in shallow end" },
    ],
  },
  {
    day: "Thursday",
    focus: "Power Training",
    icon: "zap",
    color: "#E74C3C",
    exercises: [
      { name: "Dynamic Warm-up", duration: "5 min" },
      { name: "Bench Press / Floor Press", duration: "4 sets", sets: 4, reps: "8-10" },
      { name: "Rows", duration: "3 sets", sets: 3, reps: "12" },
      { name: "Shoulder Press", duration: "3 sets", sets: 3, reps: "10" },
      { name: "Bicep Curls", duration: "3 sets", sets: 3, reps: "12" },
      { name: "Tricep Dips", duration: "3 sets", sets: 3, reps: "10-12" },
      { name: "Cool-down", duration: "5 min" },
    ],
  },
  {
    day: "Friday",
    focus: "Circuit Training",
    icon: "repeat",
    color: "#F39C12",
    exercises: [
      { name: "Warm-up", duration: "5 min" },
      { name: "Kettlebell Swings", duration: "45 sec" },
      { name: "Box Step-ups", duration: "45 sec" },
      { name: "Medicine Ball Slams", duration: "45 sec" },
      { name: "Battle Rope Waves", duration: "45 sec" },
      { name: "Sled Push / Bear Crawls", duration: "45 sec" },
      { name: "Rest & Repeat", duration: "1 min", notes: "3-4 rounds total" },
    ],
  },
  {
    day: "Saturday",
    focus: "Sauna & Steam",
    icon: "thermometer",
    color: "#9B59B6",
    exercises: [
      { name: "Light Cardio Warm-up", duration: "15 min", notes: "Walking or easy cycling" },
      { name: "Sauna Session", duration: "15-20 min", notes: "Dry heat for muscle recovery" },
      { name: "Cool Shower", duration: "2 min" },
      { name: "Steam Room", duration: "10-15 min", notes: "Great for lungs and skin" },
      { name: "Cold Plunge (optional)", duration: "2-3 min", notes: "Reduces inflammation" },
      { name: "Hydration Break", duration: "10 min", notes: "Electrolytes and spring water" },
      { name: "Gentle Stretching", duration: "10 min" },
    ],
  },
  {
    day: "Sunday",
    focus: "Relaxation & Recovery",
    icon: "moon",
    color: "#27AE60",
    exercises: [
      { name: "Morning Meditation", duration: "15 min" },
      { name: "Gentle Yoga Flow", duration: "30 min" },
      { name: "Nature Walk", duration: "30-45 min", notes: "Grounding in nature" },
      { name: "Foam Rolling", duration: "15 min", notes: "Full body myofascial release" },
      { name: "Epsom Salt Bath", duration: "20 min", notes: "Magnesium absorption for muscles" },
      { name: "Breathing Exercises", duration: "10 min", notes: "Wim Hof or box breathing" },
      { name: "Early Sleep Prep", duration: "-", notes: "No screens, dim lights after sunset" },
    ],
  },
];

const RECOVERY_TIPS = [
  { icon: "thermometer" as const, title: "Sauna Benefits", description: "Improves circulation, detoxifies through sweat, relieves muscle tension" },
  { icon: "cloud" as const, title: "Steam Room", description: "Opens airways, clears sinuses, hydrates skin, promotes relaxation" },
  { icon: "zap" as const, title: "Cold Therapy", description: "Reduces inflammation, speeds recovery, boosts alertness" },
  { icon: "moon" as const, title: "Sleep Priority", description: "Aim for 7-9 hours, recovery happens during deep sleep" },
];

export default function FitnessScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  const toggleDay = (day: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedDay(prev => prev === day ? null : day);
  };

  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <ThemedText type="h2">Weekly Fitness</ThemedText>
      <ThemedText type="body" secondary style={{ marginTop: Spacing.xs }}>
        Your balanced workout program for strength and recovery
      </ThemedText>

      <View style={[styles.todayCard, { backgroundColor: theme.primary + "15", borderColor: theme.primary }]}>
        <Feather name="calendar" size={20} color={theme.primary} />
        <ThemedText type="body" style={{ flex: 1, marginLeft: Spacing.md, fontWeight: "600" }}>
          Today is {today}
        </ThemedText>
        <ThemedText type="caption" style={{ color: theme.primary }}>
          {WEEKLY_PROGRAM.find(d => d.day === today)?.focus || "Rest Day"}
        </ThemedText>
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>Weekly Program</ThemedText>
      
      {WEEKLY_PROGRAM.map((workout) => (
        <Pressable
          key={workout.day}
          style={[
            styles.dayCard,
            { backgroundColor: theme.backgroundDefault },
            workout.day === today && { borderWidth: 2, borderColor: workout.color }
          ]}
          onPress={() => toggleDay(workout.day)}
        >
          <View style={styles.dayHeader}>
            <View style={[styles.dayIcon, { backgroundColor: workout.color + "20" }]}>
              <Feather name={workout.icon} size={20} color={workout.color} />
            </View>
            <View style={styles.dayInfo}>
              <ThemedText type="body" style={{ fontWeight: "600" }}>{workout.day}</ThemedText>
              <ThemedText type="caption" secondary>{workout.focus}</ThemedText>
            </View>
            {workout.day === today ? (
              <View style={[styles.todayBadge, { backgroundColor: workout.color }]}>
                <ThemedText type="caption" style={{ color: "#FFFFFF", fontWeight: "600" }}>TODAY</ThemedText>
              </View>
            ) : null}
            <Feather 
              name={expandedDay === workout.day ? "chevron-up" : "chevron-down"} 
              size={20} 
              color={theme.textSecondary} 
            />
          </View>

          {expandedDay === workout.day ? (
            <View style={styles.exerciseList}>
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              {workout.exercises.map((exercise, index) => (
                <View 
                  key={index}
                  style={[
                    styles.exerciseItem,
                    index < workout.exercises.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }
                  ]}
                >
                  <View style={[styles.exerciseNumber, { backgroundColor: workout.color + "20" }]}>
                    <ThemedText type="caption" style={{ color: workout.color, fontWeight: "600" }}>
                      {index + 1}
                    </ThemedText>
                  </View>
                  <View style={styles.exerciseInfo}>
                    <ThemedText type="body">{exercise.name}</ThemedText>
                    <View style={styles.exerciseDetails}>
                      <ThemedText type="caption" secondary>{exercise.duration}</ThemedText>
                      {exercise.sets && exercise.reps ? (
                        <ThemedText type="caption" secondary> - {exercise.reps}</ThemedText>
                      ) : null}
                    </View>
                    {exercise.notes ? (
                      <ThemedText type="caption" style={{ color: workout.color, marginTop: 2 }}>
                        {exercise.notes}
                      </ThemedText>
                    ) : null}
                  </View>
                </View>
              ))}
            </View>
          ) : null}
        </Pressable>
      ))}

      <ThemedText type="h3" style={styles.sectionTitle}>Recovery Guide</ThemedText>
      <ThemedText type="body" secondary style={{ marginBottom: Spacing.md }}>
        Sauna, steam, and relaxation for optimal recovery
      </ThemedText>
      
      {RECOVERY_TIPS.map((tip, index) => (
        <View 
          key={index}
          style={[styles.recoveryCard, { backgroundColor: theme.backgroundDefault }]}
        >
          <View style={[styles.recoveryIcon, { backgroundColor: theme.primary + "20" }]}>
            <Feather name={tip.icon} size={18} color={theme.primary} />
          </View>
          <View style={styles.recoveryContent}>
            <ThemedText type="body" style={{ fontWeight: "600" }}>{tip.title}</ThemedText>
            <ThemedText type="caption" secondary>{tip.description}</ThemedText>
          </View>
        </View>
      ))}

      <View style={[styles.tipCard, { backgroundColor: theme.success + "15", borderColor: theme.success }]}>
        <Feather name="heart" size={20} color={theme.success} />
        <ThemedText type="body" style={{ flex: 1, marginLeft: Spacing.md }}>
          Listen to your body. Rest when needed, push when you can. Consistency beats intensity.
        </ThemedText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  todayCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginTop: Spacing.xl,
  },
  sectionTitle: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  dayCard: {
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
    overflow: "hidden",
  },
  dayHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
  },
  dayIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  dayInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  todayBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    marginRight: Spacing.sm,
  },
  exerciseList: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  divider: {
    height: 1,
    marginBottom: Spacing.md,
  },
  exerciseItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: Spacing.sm,
  },
  exerciseNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseDetails: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  recoveryCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  recoveryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  recoveryContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  tipCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginTop: Spacing.xl,
  },
});
