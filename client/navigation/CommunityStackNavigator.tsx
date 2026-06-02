import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";

import CommunityScreen from "@/screens/CommunityScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { useTheme } from "@/hooks/useTheme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

export type CommunityStackParamList = {
  Community: undefined;
};

const Stack = createNativeStackNavigator<CommunityStackParamList>();

function CreatePostButton() {
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <Pressable
      onPress={() => navigation.navigate("CreatePost")}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <Feather name="plus" size={24} color={theme.primary} />
    </Pressable>
  );
}

export default function CommunityStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Community"
        component={CommunityScreen}
        options={{
          headerTitle: "Community",
          headerRight: () => <CreatePostButton />,
        }}
      />
    </Stack.Navigator>
  );
}
