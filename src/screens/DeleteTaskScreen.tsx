import { useState } from "react";
import { ActivityIndicator, Button, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { deleteTask } from "../services/tasks";

const DeleteTaskScreen = () => {
  const route = useRoute<any>();
  const { taskId } = route.params || {};
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const navigation = useNavigation<any>();

  const handleDelete = async () => {
    if (!taskId) return;
    setError("");
    setIsDeleting(true);

    try {
      await deleteTask(taskId);
      navigation.navigate("TaskLists");
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "No se pudo eliminar la tarea.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Eliminar tarea</Text>
      <Text style={styles.description}>¿Estás seguro de eliminar esta tarea?</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.buttonContainer}>
        {isDeleting ? (
          <ActivityIndicator size="large" />
        ) : (
          <Button title="Confirmar eliminación" color="#dc2626" onPress={handleDelete} />
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    flexGrow: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: "#374151",
    marginBottom: 20,
  },
  buttonContainer: {
    marginTop: 24,
  },
  error: {
    color: "#dc2626",
    marginTop: 16,
  },
});

export default DeleteTaskScreen;
