import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import "./src/notifications/notifications";
import HomeScreen from "./src/screens/HomeScreen";
import HistoryScreen from "./src/screens/HistoryScreen";
import EditTaskScreen from "./src/screens/EditTaskScreen";
import { AppStateProvider } from "./src/state/AppStateProvider";

export type RootStackParamList = {
  Home: undefined;
  EditTask: { id: string };
  History: undefined;
};


const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
    <AppStateProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Home">
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: "ONE-TAP-TODO" }} />
          <Stack.Screen name="EditTask" component={EditTaskScreen} options={{ title: "Edit task" }} />
          <Stack.Screen name="History" component={HistoryScreen} options={{ title: "History" }} />
        </Stack.Navigator>
      </NavigationContainer>
    </AppStateProvider>
    </GestureHandlerRootView>
  );
}
