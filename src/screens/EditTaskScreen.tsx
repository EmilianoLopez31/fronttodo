import { useEffect, useState } from "react";
import { ActivityIndicator, Button, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { fetchTaskById, updateTask } from "../services/tasks";
import type { TodoView } from "../types";

const EditTaskScreen = () => {
  const route = useRoute<any>();
  const { taskId } = route.params || {};
  const [task, setTask] = useState<TodoView | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [completed, setCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const navigation = useNavigation<any>();

  useEffect(() => {
    if (!taskId) {
      setError("ID de tarea no válido.");
      setIsLoading(false);
      return;
    }

    const loadTask = async () => {
      try {
        const response = await fetchTaskById(taskId);
        setTask(response.data);
        setTitle(response.data.title);
        setDescription(response.data.description || "");
        setCompleted(response.data.completed);
      } catch (err: any) {
        setError(err.response?.data?.message || err.message || "No se pudo cargar la tarea.");
      } finally {
        setIsLoading(false);
      }
    };

    loadTask();
  }, [taskId]);

  const handleSave = async () => {
    if (!taskId) return;
    setError("");
    setIsSaving(true);

    try {
      await updateTask(taskId, { title, description, completed });
      navigation.navigate("TaskLists");
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "No se pudo actualizar la tarea.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  if (!task) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Tarea no encontrada.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Editar tarea</Text>
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Título"
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Descripción"
          value={description}
          onChangeText={setDescription}
          multiline
        />
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Marca como completada</Text>
          <Switch value={completed} onValueChange={setCompleted} />
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {isSaving ? (
          <ActivityIndicator size="large" />
        ) : (
          <Button title="Guardar" onPress={handleSave} />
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
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 24,
  },
  form: {
    gap: 16,
  },
  input: {
    width: "100%",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
    marginBottom: 16,
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: "top",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  switchLabel: {
    color: "#374151",
  },
  error: {
    color: "#dc2626",
    marginBottom: 16,
  },
});

export default EditTaskScreen;
