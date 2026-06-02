import React, { useState } from "react";
import { View, StyleSheet, TextInput, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

type PostType = "journey" | "problem" | "solution" | "tip";

const POST_TYPES: { id: PostType; title: string; icon: keyof typeof Feather.glyphMap; points: number; color: string }[] = [
  { id: "journey", title: "Journey", icon: "compass", points: 20, color: "#7BA3C7" },
  { id: "problem", title: "Problem", icon: "help-circle", points: 10, color: "#E8A87C" },
  { id: "solution", title: "Solution", icon: "check-circle", points: 30, color: "#4A7C59" },
  { id: "tip", title: "Tip", icon: "zap", points: 25, color: "#D4A574" },
];

export default function CreatePostScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation();
  const { theme } = useTheme();

  const [selectedType, setSelectedType] = useState<PostType>("journey");
  const [content, setContent] = useState("");

  const selectedTypeConfig = POST_TYPES.find(t => t.id === selectedType);

  const handlePost = () => {
    if (content.trim().length < 10) {
      Alert.alert("Too Short", "Please write at least 10 characters to share your post.");
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      "Post Shared!",
      `You earned ${selectedTypeConfig?.points || 0} points for sharing your ${selectedType}.`,
      [{ text: "Great!", onPress: () => navigation.goBack() }]
    );
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <ThemedText type="h3" style={styles.sectionTitle}>What are you sharing?</ThemedText>
      <View style={styles.typeGrid}>
        {POST_TYPES.map((type) => (
          <Pressable
            key={type.id}
            style={[
              styles.typeCard,
              { 
                backgroundColor: theme.backgroundDefault,
                borderColor: selectedType === type.id ? type.color : "transparent",
                borderWidth: 2,
              }
            ]}
            onPress={() => {
              Haptics.selectionAsync();
              setSelectedType(type.id);
            }}
          >
            <View style={[styles.typeIcon, { backgroundColor: type.color + "20" }]}>
              <Feather name={type.icon} size={24} color={type.color} />
            </View>
            <ThemedText type="body" style={{ fontWeight: "600", marginTop: Spacing.sm }}>
              {type.title}
            </ThemedText>
            <ThemedText type="caption" style={{ color: theme.gold }}>
              +{type.points} pts
            </ThemedText>
          </Pressable>
        ))}
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>Your Message</ThemedText>
      <TextInput
        style={[
          styles.contentInput,
          { 
            backgroundColor: theme.backgroundDefault,
            color: theme.text,
            borderColor: theme.border,
          }
        ]}
        placeholder={getPlaceholder(selectedType)}
        placeholderTextColor={theme.textSecondary}
        multiline
        numberOfLines={8}
        value={content}
        onChangeText={setContent}
        textAlignVertical="top"
      />

      <View style={styles.characterCount}>
        <ThemedText type="caption" secondary>
          {content.length} characters
        </ThemedText>
      </View>

      <View style={[styles.pointsPreview, { backgroundColor: selectedTypeConfig?.color + "15" }]}>
        <Feather name="award" size={20} color={selectedTypeConfig?.color} />
        <ThemedText type="body" style={{ marginLeft: Spacing.sm, color: selectedTypeConfig?.color }}>
          You'll earn {selectedTypeConfig?.points || 0} points
        </ThemedText>
      </View>

      <Button 
        onPress={handlePost} 
        style={styles.postButton}
        disabled={content.trim().length < 10}
      >
        Share with Community
      </Button>
    </KeyboardAwareScrollViewCompat>
  );
}

function getPlaceholder(type: PostType): string {
  switch (type) {
    case "journey":
      return "Share your wellness journey... How has your routine been going? What changes have you noticed?";
    case "problem":
      return "Describe the challenge you're facing... What wellness goal are you struggling with?";
    case "solution":
      return "Share what worked for you... How did you overcome a wellness challenge?";
    case "tip":
      return "Share a quick tip... What's something that improved your wellness routine?";
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  typeCard: {
    width: "48%",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  typeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  contentInput: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    minHeight: 160,
    borderWidth: 1,
    fontSize: 16,
  },
  characterCount: {
    alignItems: "flex-end",
    marginTop: Spacing.sm,
  },
  pointsPreview: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xl,
  },
  postButton: {
    marginTop: Spacing.lg,
  },
});
