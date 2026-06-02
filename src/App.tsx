import { NavigationContainer } from "@react-navigation/native";
import AppRoutes from "./navigation/AppRoutes";
import { AuthProvider } from "./contexts/AuthContext";

function App() {
  return (
    <NavigationContainer>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </NavigationContainer>
  );
}

export default App;