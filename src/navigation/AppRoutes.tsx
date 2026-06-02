import { ActivityIndicator, View } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../contexts/AuthContext";
import LoginScreen from "../screens/LoginScreen";
import DashboardScreen from "../screens/DashboardScreen";
import TaskListsScreen from "../screens/TaskListsScreen";
import TaskListDetailScreen from "../screens/TaskListDetailScreen";
import TasksByListScreen from "../screens/TasksByListScreen";
import CreateListScreen from "../screens/CreateListScreen";
import EditListScreen from "../screens/EditListScreen";
import DeleteListScreen from "../screens/DeleteListScreen";
import CreateTaskScreen from "../screens/CreateTaskScreen";
import EditTaskScreen from "../screens/EditTaskScreen";
import DeleteTaskScreen from "../screens/DeleteTaskScreen";
import SearchScreen from "../screens/SearchScreen";
import ProfileScreen from "../screens/ProfileScreen";
import NotFoundScreen from "../screens/NotFoundScreen";

export type RootStackParamList = {
  Login: undefined;
  Dashboard: undefined;
  TaskLists: undefined;
  TaskListDetail: { listId: string };
  TasksByList: { listId?: string };
  CreateList: undefined;
  EditList: { listId: string };
  DeleteList: { listId: string };
  CreateTask: undefined;
  EditTask: { taskId: string };
  DeleteTask: { taskId: string };
  Search: undefined;
  Profile: undefined;
  NotFound: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppRoutes = () => {
  const { authState } = useAuth();

  if (authState.loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!authState.token ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : (
        <>
          <Stack.Screen name="Dashboard" component={DashboardScreen} />
          <Stack.Screen name="TaskLists" component={TaskListsScreen} />
          <Stack.Screen name="TaskListDetail" component={TaskListDetailScreen} />
          <Stack.Screen name="TasksByList" component={TasksByListScreen} />
          <Stack.Screen name="CreateList" component={CreateListScreen} />
          <Stack.Screen name="EditList" component={EditListScreen} />
          <Stack.Screen name="DeleteList" component={DeleteListScreen} />
          <Stack.Screen name="CreateTask" component={CreateTaskScreen} />
          <Stack.Screen name="EditTask" component={EditTaskScreen} />
          <Stack.Screen name="DeleteTask" component={DeleteTaskScreen} />
          <Stack.Screen name="Search" component={SearchScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="NotFound" component={NotFoundScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};

export default AppRoutes;
