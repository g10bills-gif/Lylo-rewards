import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ShopScreen from "@/screens/ShopScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type ShopStackParamList = {
  Shop: undefined;
};

const Stack = createNativeStackNavigator<ShopStackParamList>();

export default function ShopStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Shop"
        component={ShopScreen}
        options={{
          headerTitle: "Shop",
        }}
      />
    </Stack.Navigator>
  );
}
