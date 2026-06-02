import { useState } from "react";
import { ActivityIndicator, Button, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { createTask } from "../services/tasks";

const CreateTaskScreen = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("LOW");
  const [dueDate, setDueDate] = useState("");
  const [listId, setListId] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation<any>();

  const handleCreate = async () => {
    if (!title || !listId) {
      setError("El título y la lista son obligatorios.");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      await createTask({ title, description, priority, dueDate: dueDate || null, listId });
      navigation.navigate("TaskLists");
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "No se pudo crear la tarea.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Crear tarea</Text>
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
        <TextInput
          style={styles.input}
          placeholder="ID de lista"
          value={listId}
          onChangeText={setListId}
        />
        <TextInput
          style={styles.input}
          placeholder="Prioridad: LOW, MEDIUM, HIGH"
          value={priority}
          onChangeText={setPriority}
        />
        <TextInput
          style={styles.input}
          placeholder="Fecha límite (YYYY-MM-DD)"
          value={dueDate}
          onChangeText={setDueDate}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {isLoading ? (
          <ActivityIndicator size="large" />
        ) : (
          <Button title="Crear tarea" onPress={handleCreate} />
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
  error: {
    color: "#dc2626",
    marginBottom: 16,
  },
});

export default CreateTaskScreen;
