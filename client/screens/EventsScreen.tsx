import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface Event {
  id: string;
  title: string;
  type: "workshop" | "running" | "wellness" | "community";
  date: string;
  time: string;
  location: string;
  description: string;
  spots: number;
  spotsLeft: number;
  price: number | null;
}

const EVENTS: Event[] = [
  {
    id: "1",
    title: "Morning Run Club",
    type: "running",
    date: "Every Saturday",
    time: "7:00 AM",
    location: "Central Park, NYC",
    description: "Join our weekly community run! All fitness levels welcome. We meet at the main entrance and run 3-5 miles together.",
    spots: 30,
    spotsLeft: 12,
    price: null,
  },
  {
    id: "2",
    title: "Sea Moss Preparation Workshop",
    type: "workshop",
    date: "Dec 21, 2025",
    time: "2:00 PM",
    location: "Online (Zoom)",
    description: "Learn how to prepare sea moss gel at home, the right way. Includes tips on storage, recipes, and Q&A session.",
    spots: 50,
    spotsLeft: 23,
    price: 15,
  },
  {
    id: "3",
    title: "Wim Hof Breathing Circle",
    type: "wellness",
    date: "Dec 18, 2025",
    time: "6:30 PM",
    location: "Wellness Center, Brooklyn",
    description: "Guided Wim Hof breathing session with cold exposure introduction. Experience the power of the breath together.",
    spots: 20,
    spotsLeft: 5,
    price: 25,
  },
  {
    id: "4",
    title: "Alkaline Cooking Class",
    type: "workshop",
    date: "Dec 28, 2025",
    time: "11:00 AM",
    location: "Online (Zoom)",
    description: "Hands-on virtual cooking class featuring 5 alkaline recipes. Ingredient list provided in advance.",
    spots: 40,
    spotsLeft: 18,
    price: 20,
  },
  {
    id: "5",
    title: "Sunset Beach Run",
    type: "running",
    date: "Dec 22, 2025",
    time: "4:30 PM",
    location: "Venice Beach, LA",
    description: "Special holiday run along the beach at sunset. 4 miles with optional post-run stretch session.",
    spots: 25,
    spotsLeft: 8,
    price: null,
  },
  {
    id: "6",
    title: "New Year Wellness Retreat",
    type: "community",
    date: "Jan 4-5, 2026",
    time: "All Day",
    location: "Catskills, NY",
    description: "2-day retreat featuring yoga, meditation, breathwork, cold plunges, and plant-based meals. Start your year right!",
    spots: 30,
    spotsLeft: 4,
    price: 299,
  },
];

const EVENT_TYPES = ["All", "Running", "Workshop", "Wellness", "Community"];

export default function EventsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const [selectedType, setSelectedType] = useState("All");
  const [registeredEvents, setRegisteredEvents] = useState<string[]>([]);

  const filteredEvents = selectedType === "All" 
    ? EVENTS 
    : EVENTS.filter(e => e.type.toLowerCase() === selectedType.toLowerCase());

  const getTypeIcon = (type: Event["type"]): keyof typeof Feather.glyphMap => {
    switch (type) {
      case "running": return "activity";
      case "workshop": return "book";
      case "wellness": return "heart";
      case "community": return "users";
    }
  };

  const getTypeColor = (type: Event["type"]) => {
    switch (type) {
      case "running": return theme.success;
      case "workshop": return theme.secondary;
      case "wellness": return theme.tertiary;
      case "community": return theme.primary;
    }
  };

  const handleRegister = (eventId: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setRegisteredEvents(prev => [...prev, eventId]);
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
      <ThemedText type="h2">Events & Meetups</ThemedText>
      <ThemedText type="body" secondary style={{ marginTop: Spacing.xs }}>
        Join our community events and level up together
      </ThemedText>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContainer}
      >
        {EVENT_TYPES.map((type) => (
          <Pressable
            key={type}
            style={[
              styles.categoryPill,
              { 
                backgroundColor: selectedType === type ? theme.primary : theme.backgroundDefault,
                borderColor: selectedType === type ? theme.primary : theme.border,
              }
            ]}
            onPress={() => {
              Haptics.selectionAsync();
              setSelectedType(type);
            }}
          >
            <ThemedText 
              type="small" 
              style={{ 
                color: selectedType === type ? "#FFFFFF" : theme.text,
                fontWeight: selectedType === type ? "600" : "400",
              }}
            >
              {type}
            </ThemedText>
          </Pressable>
        ))}
      </ScrollView>

      {filteredEvents.map((event) => {
        const isRegistered = registeredEvents.includes(event.id);
        const isFull = event.spotsLeft === 0;
        const typeColor = getTypeColor(event.type);

        return (
          <View 
            key={event.id}
            style={[styles.eventCard, { backgroundColor: theme.backgroundDefault }]}
          >
            <View style={styles.eventHeader}>
              <View style={[styles.typeBadge, { backgroundColor: typeColor + "20" }]}>
                <Feather name={getTypeIcon(event.type)} size={14} color={typeColor} />
                <ThemedText type="caption" style={{ color: typeColor, marginLeft: 4, textTransform: "capitalize" }}>
                  {event.type}
                </ThemedText>
              </View>
              {event.price === null ? (
                <View style={[styles.freeBadge, { backgroundColor: theme.success + "20" }]}>
                  <ThemedText type="caption" style={{ color: theme.success, fontWeight: "600" }}>FREE</ThemedText>
                </View>
              ) : (
                <ThemedText type="h4" style={{ color: theme.primary }}>${event.price}</ThemedText>
              )}
            </View>

            <ThemedText type="h4" style={{ marginTop: Spacing.sm }}>{event.title}</ThemedText>

            <View style={styles.eventDetails}>
              <View style={styles.detailRow}>
                <Feather name="calendar" size={14} color={theme.textSecondary} />
                <ThemedText type="caption" secondary style={{ marginLeft: Spacing.xs }}>{event.date}</ThemedText>
              </View>
              <View style={styles.detailRow}>
                <Feather name="clock" size={14} color={theme.textSecondary} />
                <ThemedText type="caption" secondary style={{ marginLeft: Spacing.xs }}>{event.time}</ThemedText>
              </View>
              <View style={styles.detailRow}>
                <Feather name="map-pin" size={14} color={theme.textSecondary} />
                <ThemedText type="caption" secondary style={{ marginLeft: Spacing.xs }}>{event.location}</ThemedText>
              </View>
            </View>

            <ThemedText type="body" secondary style={{ marginTop: Spacing.md }}>
              {event.description}
            </ThemedText>

            <View style={styles.spotsRow}>
              <View style={[styles.spotsBar, { backgroundColor: theme.backgroundSecondary }]}>
                <View 
                  style={[
                    styles.spotsFill, 
                    { 
                      backgroundColor: event.spotsLeft < 10 ? theme.warning : theme.primary,
                      width: `${((event.spots - event.spotsLeft) / event.spots) * 100}%`,
                    }
                  ]} 
                />
              </View>
              <ThemedText type="caption" secondary>
                {event.spotsLeft} spots left
              </ThemedText>
            </View>

            <Button 
              onPress={() => handleRegister(event.id)}
              disabled={isRegistered || isFull}
              style={[
                styles.registerButton,
                isRegistered && { backgroundColor: theme.success },
              ]}
            >
              {isRegistered ? "Registered" : isFull ? "Sold Out" : "Register"}
            </Button>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  categoriesContainer: {
    gap: Spacing.sm,
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  categoryPill: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  eventCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  eventHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  freeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  eventDetails: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  spotsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  spotsBar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  spotsFill: {
    height: "100%",
    borderRadius: 3,
  },
  registerButton: {
    marginTop: Spacing.md,
  },
});
