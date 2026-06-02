import { useEffect, useState } from "react";
import { ActivityIndicator, Button, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { deleteList, fetchListById } from "../services/lists";
import type { ListView } from "../types";

const DeleteListScreen = () => {
  const route = useRoute<any>();
  const { listId } = route.params || {};
  const [list, setList] = useState<ListView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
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
      } catch (err: any) {
        setError(err.response?.data?.message || err.message || "No se pudo cargar la lista.");
      } finally {
        setIsLoading(false);
      }
    };

    loadList();
  }, [listId]);

  const handleDelete = async () => {
    if (!listId) return;

    setError("");
    setIsDeleting(true);

    try {
      await deleteList(listId);
      navigation.navigate("TaskLists");
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "No se pudo eliminar la lista.");
    } finally {
      setIsDeleting(false);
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
      <Text style={styles.title}>Eliminar lista</Text>
      <Text style={styles.description}>Estás a punto de eliminar la lista <Text style={styles.bold}>{list.title}</Text>.</Text>
      <View style={styles.warningBox}>
        <Text style={styles.warningText}>Esta acción no se puede deshacer.</Text>
      </View>
      <View style={styles.buttonContainer}>
        <Button title={isDeleting ? "Eliminando..." : "Eliminar lista"} color="#dc2626" onPress={handleDelete} disabled={isDeleting} />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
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
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: "#374151",
    marginBottom: 20,
  },
  bold: {
    fontWeight: "700",
  },
  warningBox: {
    backgroundColor: "#fff1f2",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#fde2e2",
    padding: 20,
    marginBottom: 24,
  },
  warningText: {
    color: "#991b1b",
  },
  buttonContainer: {
    marginBottom: 16,
  },
  error: {
    color: "#dc2626",
  },
});

export default DeleteListScreen;
