import React, { useState } from "react";
import { View, FlatList, StyleSheet, Pressable, RefreshControl, Modal, TextInput, Alert, Platform, Linking } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { apiRequest } from "@/lib/query-client";
import type { CommunityPost, UserProfile } from "@shared/schema";

type CategoryType = "vivid" | "natural" | "funny";

const CATEGORY_CONFIG = {
  vivid: { color: "#E8A87C", label: "Vivid Moments", icon: "sun" as const },
  natural: { color: "#4A7C59", label: "Natural", icon: "feather" as const },
  funny: { color: "#7BA3C7", label: "Funny", icon: "smile" as const },
};

const FILTERS = ["All", "Vivid", "Natural", "Funny"];

function formatTimeAgo(date: string | Date): string {
  const now = new Date();
  const postDate = new Date(date);
  const diffMs = now.getTime() - postDate.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return postDate.toLocaleDateString();
}

export default function CommunityScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const queryClient = useQueryClient();
  
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPostImage, setNewPostImage] = useState<string | null>(null);
  const [newPostCaption, setNewPostCaption] = useState("");
  const [newPostCategory, setNewPostCategory] = useState<CategoryType>("vivid");

  const [mediaPermission, requestMediaPermission] = ImagePicker.useMediaLibraryPermissions();
  const [cameraPermission, requestCameraPermission] = ImagePicker.useCameraPermissions();

  const { data: posts = [], isLoading, refetch, isRefetching } = useQuery<CommunityPost[]>({
    queryKey: ["/api/posts"],
  });

  const { data: profile } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: { authorName: string; imageUrl: string; caption?: string; category?: string }) => {
      const res = await apiRequest("POST", "/api/posts", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setShowCreateModal(false);
      setNewPostImage(null);
      setNewPostCaption("");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    onError: (error: Error) => {
      Alert.alert("Error", error.message || "Failed to create post");
    },
  });

  const likePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      const res = await apiRequest("POST", `/api/posts/${postId}/like`, {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
  });

  const filteredPosts = posts.filter(post => {
    if (selectedFilter === "All") return true;
    return post.category.toLowerCase() === selectedFilter.toLowerCase();
  });

  const openSettings = async () => {
    if (Platform.OS !== "web") {
      try {
        await Linking.openSettings();
      } catch (error) {}
    }
  };

  const pickImage = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (Platform.OS === "web") {
      Alert.alert("Feature Unavailable", "Run in Expo Go to use this feature");
      return;
    }

    if (!mediaPermission?.granted) {
      if (mediaPermission?.status === "denied" && !mediaPermission.canAskAgain) {
        Alert.alert(
          "Permission Required",
          "Please enable photo library access in Settings.",
          Platform.OS !== "web" ? [
            { text: "Open Settings", onPress: openSettings },
            { text: "Cancel", style: "cancel" }
          ] : [{ text: "OK" }]
        );
        return;
      }
      const result = await requestMediaPermission();
      if (!result.granted) return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setNewPostImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (Platform.OS === "web") {
      Alert.alert("Feature Unavailable", "Run in Expo Go to use this feature");
      return;
    }

    if (!cameraPermission?.granted) {
      if (cameraPermission?.status === "denied" && !cameraPermission.canAskAgain) {
        Alert.alert(
          "Permission Required",
          "Please enable camera access in Settings.",
          Platform.OS !== "web" ? [
            { text: "Open Settings", onPress: openSettings },
            { text: "Cancel", style: "cancel" }
          ] : [{ text: "OK" }]
        );
        return;
      }
      const result = await requestCameraPermission();
      if (!result.granted) return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setNewPostImage(result.assets[0].uri);
    }
  };

  const showImageOptions = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      "Add Photo",
      "Choose how to add your moment",
      [
        { text: "Take Photo", onPress: takePhoto },
        { text: "Choose from Library", onPress: pickImage },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };

  const handleCreatePost = () => {
    if (!newPostImage) {
      Alert.alert("Missing Photo", "Please add a photo to share your moment");
      return;
    }

    createPostMutation.mutate({
      authorName: profile?.name || "Community Member",
      imageUrl: newPostImage,
      caption: newPostCaption.trim(),
      category: newPostCategory,
    });
  };

  const handleLike = (postId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    likePostMutation.mutate(postId);
  };

  const renderPost = ({ item }: { item: CommunityPost }) => {
    const categoryConfig = CATEGORY_CONFIG[item.category as CategoryType] || CATEGORY_CONFIG.vivid;

    return (
      <Pressable 
        style={[styles.postCard, { backgroundColor: theme.backgroundDefault }]}
        onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
      >
        <View style={styles.postHeader}>
          <View style={[styles.avatar, { backgroundColor: theme.primary + "20" }]}>
            <Feather name="user" size={18} color={theme.primary} />
          </View>
          <View style={styles.authorInfo}>
            <ThemedText type="body" style={{ fontWeight: "600" }}>{item.authorName}</ThemedText>
            <ThemedText type="caption" secondary>{formatTimeAgo(item.createdAt || new Date())}</ThemedText>
          </View>
          <View style={[styles.categoryBadge, { backgroundColor: categoryConfig.color + "20" }]}>
            <Feather name={categoryConfig.icon} size={12} color={categoryConfig.color} />
            <ThemedText type="caption" style={{ color: categoryConfig.color, marginLeft: 4 }}>
              {categoryConfig.label}
            </ThemedText>
          </View>
        </View>

        <Image 
          source={{ uri: item.imageUrl }} 
          style={styles.postImage} 
          contentFit="cover"
        />

        {item.caption ? (
          <ThemedText type="body" style={styles.postCaption}>{item.caption}</ThemedText>
        ) : null}

        <View style={styles.postFooter}>
          <Pressable style={styles.actionButton} onPress={() => handleLike(item.id)}>
            <Feather name="heart" size={18} color={theme.textSecondary} style={{ opacity: 0.7 }} />
            <ThemedText type="small" secondary style={{ marginLeft: 6 }}>{item.likes}</ThemedText>
          </Pressable>
          <Pressable style={styles.actionButton}>
            <Feather name="message-circle" size={18} color={theme.textSecondary} style={{ opacity: 0.7 }} />
            <ThemedText type="small" secondary style={{ marginLeft: 6 }}>{item.comments}</ThemedText>
          </Pressable>
          <View style={{ flex: 1 }} />
          <Pressable style={styles.actionButton}>
            <Feather name="share-2" size={18} color={theme.textSecondary} style={{ opacity: 0.7 }} />
          </Pressable>
        </View>
      </Pressable>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={[styles.emptyIcon, { backgroundColor: theme.primary + "15" }]}>
        <Feather name="camera" size={40} color={theme.primary} />
      </View>
      <ThemedText type="h3" style={styles.emptyTitle}>Share Your Moments</ThemedText>
      <ThemedText type="body" secondary style={styles.emptyText}>
        Be the first to share a vivid, natural, or funny moment with the community
      </ThemedText>
      <Pressable 
        style={[styles.emptyButton, { backgroundColor: theme.primary }]}
        onPress={() => setShowCreateModal(true)}
      >
        <Feather name="plus" size={20} color="#FFFFFF" />
        <ThemedText type="body" style={{ color: "#FFFFFF", marginLeft: 8 }}>Share a Moment</ThemedText>
      </Pressable>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <View style={{ paddingTop: headerHeight }}>
        <View style={styles.filterRow}>
          {FILTERS.map((filter) => (
            <Pressable
              key={filter}
              style={[
                styles.filterButton,
                selectedFilter === filter && { borderBottomColor: theme.primary, borderBottomWidth: 2 }
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                setSelectedFilter(filter);
              }}
            >
              <ThemedText 
                type="body" 
                style={{ 
                  fontWeight: selectedFilter === filter ? "600" : "400",
                  color: selectedFilter === filter ? theme.primary : theme.textSecondary,
                }}
              >
                {filter}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={filteredPosts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingTop: Spacing.lg,
          paddingBottom: tabBarHeight + Spacing.xl + 80,
          paddingHorizontal: Spacing.lg,
          flexGrow: 1,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
        ListEmptyComponent={isLoading ? null : renderEmptyState}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={theme.primary} />
        }
      />

      <Pressable 
        style={[styles.fab, { backgroundColor: theme.primary, bottom: tabBarHeight + Spacing.lg }]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          setShowCreateModal(true);
        }}
      >
        <Feather name="plus" size={24} color="#FFFFFF" />
      </Pressable>

      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <ThemedView style={[styles.modalContainer, { paddingTop: insets.top }]}>
          <View style={styles.modalHeader}>
            <Pressable onPress={() => setShowCreateModal(false)}>
              <ThemedText type="body" style={{ color: theme.primary }}>Cancel</ThemedText>
            </Pressable>
            <ThemedText type="h4">Share a Moment</ThemedText>
            <Pressable 
              onPress={handleCreatePost}
              disabled={!newPostImage || createPostMutation.isPending}
            >
              <ThemedText 
                type="body" 
                style={{ 
                  color: newPostImage ? theme.primary : theme.textSecondary,
                  fontWeight: "600",
                }}
              >
                {createPostMutation.isPending ? "Posting..." : "Post"}
              </ThemedText>
            </Pressable>
          </View>

          <KeyboardAwareScrollViewCompat 
            style={styles.modalContent}
            contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xl }}
          >
            <Pressable 
              style={[styles.imagePickerArea, { borderColor: theme.border }]}
              onPress={showImageOptions}
            >
              {newPostImage ? (
                <Image source={{ uri: newPostImage }} style={styles.selectedImage} contentFit="cover" />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Feather name="camera" size={40} color={theme.textSecondary} />
                  <ThemedText type="body" secondary style={{ marginTop: Spacing.md }}>
                    Tap to add a photo
                  </ThemedText>
                </View>
              )}
            </Pressable>

            <ThemedText type="h4" style={styles.fieldLabel}>Caption (optional)</ThemedText>
            <TextInput
              style={[styles.captionInput, { backgroundColor: theme.backgroundDefault, color: theme.text, borderColor: theme.border }]}
              value={newPostCaption}
              onChangeText={setNewPostCaption}
              placeholder="Describe your moment..."
              placeholderTextColor={theme.textSecondary}
              multiline
              numberOfLines={3}
            />

            <ThemedText type="h4" style={styles.fieldLabel}>Category</ThemedText>
            <View style={styles.categoryRow}>
              {(Object.keys(CATEGORY_CONFIG) as CategoryType[]).map((cat) => {
                const config = CATEGORY_CONFIG[cat];
                const isSelected = newPostCategory === cat;
                return (
                  <Pressable
                    key={cat}
                    style={[
                      styles.categoryOption,
                      { 
                        backgroundColor: isSelected ? config.color + "20" : theme.backgroundDefault,
                        borderColor: isSelected ? config.color : theme.border,
                      }
                    ]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setNewPostCategory(cat);
                    }}
                  >
                    <Feather name={config.icon} size={16} color={isSelected ? config.color : theme.textSecondary} />
                    <ThemedText 
                      type="small" 
                      style={{ 
                        color: isSelected ? config.color : theme.textSecondary,
                        marginLeft: 6,
                      }}
                    >
                      {config.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </KeyboardAwareScrollViewCompat>
        </ThemedView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: "transparent",
  },
  filterButton: {
    paddingVertical: Spacing.md,
    marginRight: Spacing.xl,
  },
  postCard: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  postHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  authorInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  postImage: {
    width: "100%",
    aspectRatio: 4 / 3,
  },
  postCaption: {
    padding: Spacing.md,
    paddingTop: Spacing.sm,
  },
  postFooter: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    paddingTop: 0,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: Spacing.lg,
    paddingVertical: Spacing.xs,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    marginBottom: Spacing.sm,
    textAlign: "center",
  },
  emptyText: {
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.md,
  },
  fab: {
    position: "absolute",
    right: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "transparent",
  },
  modalContent: {
    flex: 1,
    padding: Spacing.lg,
  },
  imagePickerArea: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderStyle: "dashed",
    overflow: "hidden",
    marginBottom: Spacing.lg,
  },
  selectedImage: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  fieldLabel: {
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  captionInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: "top",
  },
  categoryRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    flexWrap: "wrap",
  },
  categoryOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
});
