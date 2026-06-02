import { useEffect, useState } from "react";
import { ActivityIndicator, Button, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { fetchListById } from "../services/lists";
import type { ListView } from "../types";

const TaskListDetailScreen = () => {
  const route = useRoute<any>();
  const { listId } = route.params || {};
  const [list, setList] = useState<ListView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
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
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>{list.title}</Text>
          <Text style={styles.subtitle}>{list.description || "Sin descripción"}</Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <Button title="Editar lista" onPress={() => navigation.navigate("EditList", { listId: list.id })} />
        <Button title="Ver tareas" onPress={() => navigation.navigate("TasksByList", { listId: list.id })} />
      </View>

      <View style={styles.cardList}>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Color</Text>
          <Text style={styles.cardValue}>{list.color || "No especificado"}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Total tareas</Text>
          <Text style={styles.cardValue}>{list.totalTodos}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Tareas completadas</Text>
          <Text style={styles.cardValue}>{list.completedTodos}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Progreso</Text>
          <Text style={styles.cardValue}>{list.completionPercentage}%</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Categorías</Text>
          <Text style={styles.cardValue}>{list.categories?.join(", ") || "-"}</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerRow: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  subtitle: {
    color: "#4b5563",
    marginTop: 8,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 24,
  },
  cardList: {
    gap: 12,
  },
  card: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
  },
  cardLabel: {
    fontWeight: "700",
    marginBottom: 6,
  },
  cardValue: {
    color: "#374151",
    fontSize: 16,
  },
  error: {
    color: "#dc2626",
  },
});

export default TaskListDetailScreen;
