import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "./screens/LoginScreen";
import ChatScreen from "./screens/ChatScreen";
import { ActivityIndicator, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type RootStackParamList = {
  Login: undefined;
  Chat: { name: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [loading, setLoading] = useState(true);
  const [savedName, setSavedName] = useState<string | null>(null);

  useEffect(() => {
    const checkSavedUser = async () => {
      const stored = await AsyncStorage.getItem("savedName");
      setSavedName(stored);
      setLoading(false);
    };
    checkSavedUser();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={savedName ? "Chat" : "Login"}>
        <Stack.Screen name="Login" component={LoginScreen} />

        {/* ⬇⬇ INI yang kamu tanyakan */}
        <Stack.Screen
          name="Chat"
          component={ChatScreen}
          initialParams={savedName ? { name: savedName } : undefined}
        />
        {/* ⬆⬆ posisi tepatnya di sini */}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
