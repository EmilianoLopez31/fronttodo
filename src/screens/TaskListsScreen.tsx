import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { fetchLists } from "../services/lists";
import type { ListView } from "../types";

const TaskListsScreen = () => {
  const [lists, setLists] = useState<ListView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const navigation = useNavigation<any>();

  useEffect(() => {
    const loadLists = async () => {
      try {
        const response = await fetchLists();
        setLists(response.data);
      } catch (err: any) {
        setError(err.response?.data?.message || err.message || "No se pudieron cargar las listas.");
      } finally {
        setIsLoading(false);
      }
    };

    loadLists();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.messageContainer}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Listas de tareas</Text>
          <Text style={styles.subtitle}>Listas obtenidas del backend para tu usuario.</Text>
        </View>
        <View style={styles.buttonGroup}>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate("Dashboard")}> 
            <Text style={styles.secondaryButtonText}>Volver al menú</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate("CreateList")}> 
            <Text style={styles.primaryButtonText}>Crear lista</Text>
          </TouchableOpacity>
        </View>
      </View>

      {lists.length === 0 ? (
        <View style={styles.messageContainer}>
          <Text style={styles.emptyText}>No se encontraron listas.</Text>
        </View>
      ) : (
        <FlatList
          data={lists}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleRow}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={[styles.badge, item.completionPercentage >= 100 ? styles.badgeSuccess : styles.badgeWarning]}>
                    {item.completionPercentage}%
                  </Text>
                </View>
                <Text style={styles.cardDescription}>{item.description || "Sin descripción"}</Text>
              </View>
              <View style={styles.cardDetailRow}>
                <Text>Total: {item.totalTodos}</Text>
                <Text>Completadas: {item.completedTodos}</Text>
              </View>
              <View style={styles.cardDetailRow}>
                <Text>Categorías: {item.categories?.join(", ") || "-"}</Text>
              </View>
              <View style={styles.actionRow}>
                <TouchableOpacity onPress={() => navigation.navigate("TaskListDetail", { listId: item.id })}>
                  <Text style={styles.link}>Ver lista</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.navigate("EditList", { listId: item.id })}>
                  <Text style={styles.link}>Editar lista</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  subtitle: {
    color: "#4b5563",
    marginTop: 4,
  },
  primaryButton: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryButtonText: {
    color: "white",
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: "#eef2ff",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    marginRight: 8,
  },
  secondaryButtonText: {
    color: "#3730a3",
    fontWeight: "700",
  },
  buttonGroup: {
    flexDirection: "row",
    alignItems: "center",
  },
  messageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    color: "#6b7280",
  },
  list: {
    gap: 16,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    marginBottom: 16,
  },
  cardHeader: {
    marginBottom: 12,
  },
  cardTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    flex: 1,
  },
  cardDescription: {
    marginTop: 6,
    color: "#6b7280",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    color: "white",
    fontWeight: "700",
    fontSize: 12,
  },
  badgeSuccess: {
    backgroundColor: "#22c55e",
  },
  badgeWarning: {
    backgroundColor: "#f97316",
  },
  cardDetailRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    marginTop: 10,
  },
  actionRow: {
    flexDirection: "row",
    gap: 24,
    marginTop: 16,
  },
  link: {
    color: "#2563eb",
    fontWeight: "600",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  error: {
    color: "#dc2626",
  },
});

export default TaskListsScreen;
