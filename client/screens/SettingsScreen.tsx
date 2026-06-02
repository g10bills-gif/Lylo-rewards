import React, { useState } from "react";
import { View, ScrollView, StyleSheet, Pressable, Switch, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface SettingRowProps {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  destructive?: boolean;
}

function SettingRow({ icon, title, subtitle, onPress, rightElement, destructive }: SettingRowProps) {
  const { theme } = useTheme();

  return (
    <Pressable
      style={[styles.settingRow, { borderBottomColor: theme.border }]}
      onPress={() => {
        if (onPress) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }
      }}
      disabled={!onPress}
    >
      <View style={[styles.settingIcon, { backgroundColor: destructive ? theme.error + "20" : theme.primary + "15" }]}>
        <Feather name={icon} size={18} color={destructive ? theme.error : theme.primary} />
      </View>
      <View style={styles.settingContent}>
        <ThemedText type="body" style={destructive ? { color: theme.error } : undefined}>{title}</ThemedText>
        {subtitle ? <ThemedText type="caption" secondary>{subtitle}</ThemedText> : null}
      </View>
      {rightElement ? rightElement : onPress ? (
        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      ) : null}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation();
  const { theme, isDark } = useTheme();

  const [pushNotifications, setPushNotifications] = useState(true);
  const [ritualReminders, setRitualReminders] = useState(true);

  const handleLogout = () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Log Out", 
          style: "destructive",
          onPress: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "Are you sure you want to delete your account? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: () => {
            Alert.alert(
              "Confirm Deletion",
              "This will permanently delete all your data, points, and purchase history.",
              [
                { text: "Cancel", style: "cancel" },
                { text: "Delete Forever", style: "destructive" },
              ]
            );
          }
        },
      ]
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      showsVerticalScrollIndicator={false}
    >
      <ThemedText type="caption" secondary style={styles.sectionHeader}>PROFILE</ThemedText>
      <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
        <SettingRow
          icon="user"
          title="Edit Name"
          subtitle="Alex Johnson"
          onPress={() => {}}
        />
        <SettingRow
          icon="image"
          title="Change Avatar"
          subtitle="Nature Leaf"
          onPress={() => {}}
        />
      </View>

      <ThemedText type="caption" secondary style={styles.sectionHeader}>NOTIFICATIONS</ThemedText>
      <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
        <SettingRow
          icon="bell"
          title="Push Notifications"
          rightElement={
            <Switch
              value={pushNotifications}
              onValueChange={(value) => {
                Haptics.selectionAsync();
                setPushNotifications(value);
              }}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          }
        />
        <SettingRow
          icon="clock"
          title="Ritual Reminders"
          subtitle="Morning & Evening"
          rightElement={
            <Switch
              value={ritualReminders}
              onValueChange={(value) => {
                Haptics.selectionAsync();
                setRitualReminders(value);
              }}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          }
        />
      </View>

      <ThemedText type="caption" secondary style={styles.sectionHeader}>PREFERENCES</ThemedText>
      <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
        <SettingRow
          icon="moon"
          title="Appearance"
          subtitle={isDark ? "Dark" : "Light"}
          onPress={() => {}}
        />
        <SettingRow
          icon="activity"
          title="Measurement Units"
          subtitle="Metric"
          onPress={() => {}}
        />
      </View>

      <ThemedText type="caption" secondary style={styles.sectionHeader}>ACCOUNT</ThemedText>
      <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
        <SettingRow
          icon="log-out"
          title="Log Out"
          onPress={handleLogout}
        />
        <SettingRow
          icon="trash-2"
          title="Delete Account"
          destructive
          onPress={handleDeleteAccount}
        />
      </View>

      <ThemedText type="caption" secondary style={styles.sectionHeader}>SUPPORT</ThemedText>
      <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
        <SettingRow
          icon="help-circle"
          title="Help Center"
          onPress={() => {}}
        />
        <SettingRow
          icon="mail"
          title="Contact Us"
          onPress={() => {}}
        />
        <SettingRow
          icon="shield"
          title="Privacy Policy"
          onPress={() => {}}
        />
        <SettingRow
          icon="file-text"
          title="Terms of Service"
          onPress={() => {}}
        />
      </View>

      <ThemedText type="caption" secondary style={styles.versionText}>
        L.Y.L.O - Live Your Life Organic v1.0.0
      </ThemedText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionHeader: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.sm,
    letterSpacing: 1,
  },
  section: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderBottomWidth: 1,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  settingContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  versionText: {
    textAlign: "center",
    marginTop: Spacing["2xl"],
  },
});
