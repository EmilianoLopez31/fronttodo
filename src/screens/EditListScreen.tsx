import { useEffect, useState } from "react";
import { ActivityIndicator, Button, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { fetchListById, updateList } from "../services/lists";
import type { ListView } from "../types";

const EditListScreen = () => {
  const route = useRoute<any>();
  const { listId } = route.params || {};
  const [list, setList] = useState<ListView | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const navigation = useNavigation<any>();

  useEffect(() => {
    if (!listId) {
      setError("ID de lista no válido.");
      setIsLoading(false);
      return;
    }

    const loadList = async () => {
      try {
        const response = await fetchListById(listId);
        setList(response.data);
        setTitle(response.data.title);
        setDescription(response.data.description || "");
        setColor(response.data.color || "");
      } catch (err: any) {
        setError(err.response?.data?.message || err.message || "No se pudo cargar la lista.");
      } finally {
        setIsLoading(false);
      }
    };

    loadList();
  }, [listId]);

  const handleSave = async () => {
    if (!title || !listId) {
      setError("El título es obligatorio.");
      return;
    }

    setError("");
    setIsSaving(true);

    try {
      await updateList(listId, { title, description, color });
      navigation.navigate("TaskListDetail", { listId });
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "No se pudo actualizar la lista.");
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

  if (!list) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Lista no encontrada.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Editar lista</Text>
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
          placeholder="Color"
          value={color}
          onChangeText={setColor}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {isSaving ? (
          <ActivityIndicator size="large" />
        ) : (
          <Button title="Guardar cambios" onPress={handleSave} />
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
  error: {
    color: "#dc2626",
    marginBottom: 16,
  },
});

export default EditListScreen;
