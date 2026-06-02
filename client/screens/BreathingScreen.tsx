import React, { useState, useEffect, useRef } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

type Phase = "idle" | "breathing" | "hold" | "recovery" | "complete";

const BREATH_COUNT = 30;
const RECOVERY_SECONDS = 15;

export default function BreathingScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const [phase, setPhase] = useState<Phase>("idle");
  const [round, setRound] = useState(1);
  const [breathCount, setBreathCount] = useState(0);
  const [holdTime, setHoldTime] = useState(0);
  const [recoveryTime, setRecoveryTime] = useState(RECOVERY_SECONDS);
  const [bestHold, setBestHold] = useState(0);
  
  const breathScale = useSharedValue(1);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const breathAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: breathScale.value }],
  }));

  useEffect(() => {
    if (phase === "breathing") {
      breathScale.value = withRepeat(
        withSequence(
          withTiming(1.3, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );

      intervalRef.current = setInterval(() => {
        setBreathCount(prev => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          if (prev >= BREATH_COUNT - 1) {
            setPhase("hold");
            return prev + 1;
          }
          return prev + 1;
        });
      }, 2000);
    } else if (phase === "hold") {
      breathScale.value = withTiming(0.8, { duration: 500 });
      intervalRef.current = setInterval(() => {
        setHoldTime(prev => prev + 1);
      }, 1000);
    } else if (phase === "recovery") {
      breathScale.value = withTiming(1.1, { duration: 500 });
      intervalRef.current = setInterval(() => {
        setRecoveryTime(prev => {
          if (prev <= 1) {
            if (round < 3) {
              setRound(r => r + 1);
              setBreathCount(0);
              setHoldTime(0);
              setRecoveryTime(RECOVERY_SECONDS);
              setPhase("breathing");
            } else {
              setPhase("complete");
            }
            return RECOVERY_SECONDS;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      breathScale.value = withTiming(1, { duration: 300 });
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [phase, round]);

  const startSession = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setPhase("breathing");
    setRound(1);
    setBreathCount(0);
    setHoldTime(0);
    setRecoveryTime(RECOVERY_SECONDS);
    setBestHold(0);
  };

  const endHold = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (holdTime > bestHold) {
      setBestHold(holdTime);
    }
    setPhase("recovery");
  };

  const reset = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setPhase("idle");
    setRound(1);
    setBreathCount(0);
    setHoldTime(0);
    setRecoveryTime(RECOVERY_SECONDS);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot, paddingTop: headerHeight }]}>
      <View style={[styles.content, { paddingBottom: insets.bottom + Spacing.xl }]}>
        <View style={styles.roundIndicator}>
          {[1, 2, 3].map(r => (
            <View 
              key={r} 
              style={[
                styles.roundDot,
                { 
                  backgroundColor: r <= round ? theme.primary : theme.border,
                  opacity: r === round ? 1 : 0.5,
                }
              ]}
            />
          ))}
        </View>
        <ThemedText type="caption" secondary style={styles.roundText}>Round {round} of 3</ThemedText>

        <Animated.View 
          style={[
            styles.breathCircle,
            { 
              backgroundColor: theme.primary + "20",
              borderColor: theme.primary,
            },
            breathAnimatedStyle,
          ]}
        >
          {phase === "idle" ? (
            <>
              <Feather name="wind" size={48} color={theme.primary} />
              <ThemedText type="h3" style={{ color: theme.primary, marginTop: Spacing.md }}>
                Wim Hof Method
              </ThemedText>
            </>
          ) : phase === "breathing" ? (
            <>
              <ThemedText type="display" style={{ color: theme.primary }}>{breathCount}</ThemedText>
              <ThemedText type="body" secondary>of {BREATH_COUNT} breaths</ThemedText>
              <ThemedText type="h4" style={{ color: theme.primary, marginTop: Spacing.md }}>
                BREATHE
              </ThemedText>
            </>
          ) : phase === "hold" ? (
            <>
              <ThemedText type="display" style={{ color: theme.primary }}>{formatTime(holdTime)}</ThemedText>
              <ThemedText type="h4" style={{ color: theme.primary, marginTop: Spacing.md }}>
                HOLD
              </ThemedText>
            </>
          ) : phase === "recovery" ? (
            <>
              <ThemedText type="display" style={{ color: theme.primary }}>{recoveryTime}</ThemedText>
              <ThemedText type="h4" style={{ color: theme.primary, marginTop: Spacing.md }}>
                RECOVERY BREATH
              </ThemedText>
            </>
          ) : (
            <>
              <Feather name="check-circle" size={48} color={theme.success} />
              <ThemedText type="h3" style={{ color: theme.success, marginTop: Spacing.md }}>
                Complete!
              </ThemedText>
            </>
          )}
        </Animated.View>

        {bestHold > 0 ? (
          <View style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}>
            <Feather name="award" size={20} color={theme.gold} />
            <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>
              Best Hold: {formatTime(bestHold)}
            </ThemedText>
          </View>
        ) : null}

        <View style={styles.instructions}>
          <ThemedText type="h4" style={styles.instructionTitle}>Instructions</ThemedText>
          <ThemedText type="body" secondary>
            1. Take 30 deep breaths (in through nose, out through mouth)
          </ThemedText>
          <ThemedText type="body" secondary style={{ marginTop: Spacing.xs }}>
            2. After 30 breaths, exhale and hold as long as comfortable
          </ThemedText>
          <ThemedText type="body" secondary style={{ marginTop: Spacing.xs }}>
            3. Take a deep recovery breath and hold for 15 seconds
          </ThemedText>
          <ThemedText type="body" secondary style={{ marginTop: Spacing.xs }}>
            4. Repeat for 3 rounds
          </ThemedText>
        </View>

        <View style={styles.buttonRow}>
          {phase === "idle" ? (
            <Button onPress={startSession} style={styles.button}>
              Start Session
            </Button>
          ) : phase === "hold" ? (
            <Button onPress={endHold} style={styles.button}>
              End Hold
            </Button>
          ) : phase === "complete" ? (
            <Button onPress={reset} style={styles.button}>
              Start Again
            </Button>
          ) : (
            <Button onPress={reset} variant="secondary" style={styles.button}>
              Reset
            </Button>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  roundIndicator: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  roundDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  roundText: {
    marginBottom: Spacing.xl,
  },
  breathCircle: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 3,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  statCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
  },
  instructions: {
    width: "100%",
    marginBottom: Spacing.xl,
  },
  instructionTitle: {
    marginBottom: Spacing.md,
  },
  buttonRow: {
    width: "100%",
  },
  button: {
    width: "100%",
  },
});
