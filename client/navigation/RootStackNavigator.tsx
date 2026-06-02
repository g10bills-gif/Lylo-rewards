import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import CheckInModalScreen from "@/screens/CheckInModalScreen";
import ProductDetailScreen from "@/screens/ProductDetailScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import CreatePostScreen from "@/screens/CreatePostScreen";
import BreathingScreen from "@/screens/BreathingScreen";
import FastingScreen from "@/screens/FastingScreen";
import WaterTrackerScreen from "@/screens/WaterTrackerScreen";
import StretchRoutineScreen from "@/screens/StretchRoutineScreen";
import AlkalineScreen from "@/screens/AlkalineScreen";
import RecipesScreen from "@/screens/RecipesScreen";
import FAQScreen from "@/screens/FAQScreen";
import EventsScreen from "@/screens/EventsScreen";
import FitnessScreen from "@/screens/FitnessScreen";
import WellnessPacksScreen from "@/screens/WellnessPacksScreen";
import BrainGamesScreen from "@/screens/BrainGamesScreen";
import FamilyWellnessScreen from "@/screens/FamilyWellnessScreen";
import CommunityGivingScreen from "@/screens/CommunityGivingScreen";
import EditProfileScreen from "@/screens/EditProfileScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type RootStackParamList = {
  Main: undefined;
  CheckInModal: undefined;
  ProductDetail: { productId: string };
  Settings: undefined;
  CreatePost: undefined;
  Breathing: undefined;
  Fasting: undefined;
  WaterTracker: undefined;
  StretchRoutine: undefined;
  Alkaline: undefined;
  Recipes: undefined;
  FAQ: undefined;
  Events: undefined;
  Fitness: undefined;
  WellnessPacks: undefined;
  BrainGames: undefined;
  FamilyWellness: undefined;
  CommunityGiving: undefined;
  EditProfile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CheckInModal"
        component={CheckInModalScreen}
        options={{
          presentation: "modal",
          headerTitle: "Daily Check-In",
        }}
      />
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{
          presentation: "modal",
          headerTitle: "",
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          headerTitle: "Settings",
        }}
      />
      <Stack.Screen
        name="CreatePost"
        component={CreatePostScreen}
        options={{
          presentation: "modal",
          headerTitle: "Create Post",
        }}
      />
      <Stack.Screen
        name="Breathing"
        component={BreathingScreen}
        options={{
          headerTitle: "Wim Hof Breathing",
        }}
      />
      <Stack.Screen
        name="Fasting"
        component={FastingScreen}
        options={{
          headerTitle: "Fasting Timer",
        }}
      />
      <Stack.Screen
        name="WaterTracker"
        component={WaterTrackerScreen}
        options={{
          headerTitle: "Water Tracker",
        }}
      />
      <Stack.Screen
        name="StretchRoutine"
        component={StretchRoutineScreen}
        options={{
          headerTitle: "Stretch Routine",
        }}
      />
      <Stack.Screen
        name="Alkaline"
        component={AlkalineScreen}
        options={{
          headerTitle: "Alkaline Guide",
        }}
      />
      <Stack.Screen
        name="Recipes"
        component={RecipesScreen}
        options={{
          headerTitle: "Recipes",
        }}
      />
      <Stack.Screen
        name="FAQ"
        component={FAQScreen}
        options={{
          headerTitle: "FAQ",
        }}
      />
      <Stack.Screen
        name="Events"
        component={EventsScreen}
        options={{
          headerTitle: "Events",
        }}
      />
      <Stack.Screen
        name="Fitness"
        component={FitnessScreen}
        options={{
          headerTitle: "Weekly Fitness",
        }}
      />
      <Stack.Screen
        name="WellnessPacks"
        component={WellnessPacksScreen}
        options={{
          headerTitle: "Wellness Packs",
        }}
      />
      <Stack.Screen
        name="BrainGames"
        component={BrainGamesScreen}
        options={{
          headerTitle: "Brain Games",
        }}
      />
      <Stack.Screen
        name="FamilyWellness"
        component={FamilyWellnessScreen}
        options={{
          headerTitle: "Family Wellness",
        }}
      />
      <Stack.Screen
        name="CommunityGiving"
        component={CommunityGivingScreen}
        options={{
          headerTitle: "Community & Giving",
        }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{
          headerTitle: "Edit Profile",
        }}
      />
    </Stack.Navigator>
  );
}
