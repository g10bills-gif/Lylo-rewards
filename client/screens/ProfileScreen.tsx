import React from "react";
import { View, ScrollView, StyleSheet, Pressable, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { useQuery } from "@tanstack/react-query";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import type { UserProfile } from "@shared/schema";

const ACHIEVEMENTS = [
  { id: "1", title: "First Purchase", icon: "shopping-bag" as const, earned: true },
  { id: "2", title: "7-Day Streak", icon: "zap" as const, earned: true },
  { id: "3", title: "30-Day Streak", icon: "award" as const, earned: false },
  { id: "4", title: "100 Reviews", icon: "star" as const, earned: false },
  { id: "5", title: "Community Helper", icon: "heart" as const, earned: true },
  { id: "6", title: "Wellness Warrior", icon: "shield" as const, earned: false },
];

const ACTIVITY_HISTORY = [
  { id: "1", action: "Completed Morning Stretch", points: 15, date: "Today" },
  { id: "2", action: "Purchased Seamoss Gel", points: 50, date: "Today" },
  { id: "3", action: "Reviewed Moringa Seeds", points: 25, date: "Yesterday" },
  { id: "4", action: "Shared wellness journey", points: 30, date: "Yesterday" },
  { id: "5", action: "7-Day Streak achieved", points: 100, date: "2 days ago" },
];

const QUICK_LINKS = [
  { id: "1", title: "My Orders", icon: "package" as const, count: 5 },
  { id: "2", title: "Saved Products", icon: "bookmark" as const, count: 12 },
  { id: "3", title: "My Reviews", icon: "star" as const, count: 8 },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  const userName = profile?.name || "Alex Johnson";
  const userPoints = profile?.points || 0;
  const streak = profile?.streak || 0;
  const profileImage = profile?.profileImage;
  const joinDate = "Oct 2024";

  const handleEditProfile = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("EditProfile");
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer, { backgroundColor: theme.backgroundRoot }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profileHeader}>
        <Pressable 
          style={[styles.avatar, { backgroundColor: theme.primary }]}
          onPress={handleEditProfile}
        >
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.avatarImage} contentFit="cover" />
          ) : (
            <Feather name="user" size={32} color="#FFFFFF" />
          )}
          <View style={[styles.editBadge, { backgroundColor: theme.secondary }]}>
            <Feather name="edit-2" size={12} color="#FFFFFF" />
          </View>
        </Pressable>
        <Pressable onPress={handleEditProfile}>
          <ThemedText type="h2" style={styles.userName}>{userName}</ThemedText>
        </Pressable>
        <Pressable onPress={handleEditProfile} style={styles.editProfileButton}>
          <Feather name="edit" size={14} color={theme.primary} />
          <ThemedText type="caption" style={{ color: theme.primary, marginLeft: 4 }}>Edit Profile</ThemedText>
        </Pressable>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Feather name="zap" size={16} color={theme.gold} />
            <ThemedText type="body" style={{ marginLeft: 4 }}>{streak} day streak</ThemedText>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.stat}>
            <Feather name="calendar" size={16} color={theme.textSecondary} />
            <ThemedText type="body" secondary style={{ marginLeft: 4 }}>Joined {joinDate}</ThemedText>
          </View>
        </View>
      </View>

      <Pressable 
        style={[styles.pointsCard, { backgroundColor: theme.primary }]}
        onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
      >
        <View style={styles.pointsContent}>
          <View>
            <ThemedText type="caption" style={{ color: "rgba(255,255,255,0.8)" }}>Total Points</ThemedText>
            <ThemedText type="display" style={{ color: "#FFFFFF" }}>{userPoints.toLocaleString()}</ThemedText>
          </View>
          <View style={[styles.pointsIcon, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <Feather name="award" size={28} color="#FFFFFF" />
          </View>
        </View>
        <View style={styles.pointsProgress}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: "65%", backgroundColor: "rgba(255,255,255,0.9)" }]} />
          </View>
          <ThemedText type="caption" style={{ color: "rgba(255,255,255,0.8)", marginTop: Spacing.xs }}>
            750 points until next reward
          </ThemedText>
        </View>
      </Pressable>

      <ThemedText type="h3" style={styles.sectionTitle}>Achievements</ThemedText>
      <View style={styles.achievementsGrid}>
        {ACHIEVEMENTS.map((achievement) => (
          <View 
            key={achievement.id}
            style={[
              styles.achievementItem,
              { backgroundColor: theme.backgroundDefault }
            ]}
          >
            <View style={[
              styles.achievementIcon,
              { 
                backgroundColor: achievement.earned ? theme.gold + "20" : theme.backgroundSecondary,
              }
            ]}>
              <Feather 
                name={achievement.icon} 
                size={20} 
                color={achievement.earned ? theme.gold : theme.textSecondary}
                style={{ opacity: achievement.earned ? 1 : 0.4 }}
              />
            </View>
            <ThemedText 
              type="caption" 
              style={[
                styles.achievementTitle,
                !achievement.earned && { opacity: 0.5 }
              ]}
              numberOfLines={2}
            >
              {achievement.title}
            </ThemedText>
          </View>
        ))}
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>Quick Links</ThemedText>
      <View style={styles.quickLinksRow}>
        {QUICK_LINKS.map((link) => (
          <Pressable
            key={link.id}
            style={[styles.quickLink, { backgroundColor: theme.backgroundDefault }]}
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          >
            <View style={[styles.quickLinkIcon, { backgroundColor: theme.primary + "15" }]}>
              <Feather name={link.icon} size={20} color={theme.primary} />
            </View>
            <ThemedText type="small" style={{ marginTop: Spacing.sm }}>{link.title}</ThemedText>
            <ThemedText type="caption" secondary>{link.count}</ThemedText>
          </Pressable>
        ))}
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>Activity History</ThemedText>
      <View style={[styles.activityCard, { backgroundColor: theme.backgroundDefault, borderRadius: 16, overflow: "hidden" }]}>
        {ACTIVITY_HISTORY.map((activity, index) => (
          <View
            key={activity.id}
            style={[
              styles.activityRow,
              index < ACTIVITY_HISTORY.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }
            ]}
          >
            <View style={[styles.activityDot, { backgroundColor: theme.primary }]} />
            <View style={styles.activityContent}>
              <ThemedText type="body">{activity.action}</ThemedText>
              <ThemedText type="caption" secondary>{activity.date}</ThemedText>
            </View>
            <ThemedText type="body" style={{ color: theme.gold }}>+{activity.points}</ThemedText>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  profileHeader: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
    position: "relative",
    overflow: "hidden",
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  editBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  editProfileButton: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  userName: {
    marginBottom: Spacing.sm,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    height: 16,
    marginHorizontal: Spacing.lg,
  },
  pointsCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  pointsContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.lg,
  },
  pointsIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  pointsProgress: {},
  progressBar: {
    height: 6,
    backgroundColor: "rgba(255,255,255,0.3)",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  sectionTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  achievementsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  achievementItem: {
    width: "31%",
    aspectRatio: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: "center",
    justifyContent: "center",
  },
  achievementIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  achievementTitle: {
    textAlign: "center",
  },
  quickLinksRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  quickLink: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  quickLinkIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  activityCard: {
    padding: 0,
    overflow: "hidden",
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  activityContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
});
