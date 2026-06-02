import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { fetchTaskGraph } from "../services/tasks";
import type { TodoView } from "../types";

const TasksByListScreen = () => {
  const route = useRoute<any>();
  const { listId } = route.params || {};
  const [tasks, setTasks] = useState<TodoView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const navigation = useNavigation<any>();

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const response = await fetchTaskGraph();
        const allTasks = response.data;
        if (listId) {
          setTasks(allTasks.filter((task) => task.listId === listId));
        } else {
          setTasks(allTasks);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || err.message || "No se pudieron cargar las tareas.");
      } finally {
        setIsLoading(false);
      }
    };

    loadTasks();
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

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Tareas de la lista</Text>
          <Text style={styles.subtitle}>{listId ? "Filtradas por la lista seleccionada." : "Todas las tareas."}</Text>
        </View>
        <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate("CreateTask")}> 
          <Text style={styles.primaryButtonText}>Crear tarea</Text>
        </TouchableOpacity>
      </View>

      {tasks.length === 0 ? (
        <View style={styles.messageContainer}>
          <Text style={styles.emptyText}>No se encontraron tareas para esta lista.</Text>
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardSubtitle}>Asignada a {item.userName || item.userEmail}</Text>
                </View>
                <View style={[styles.badge, item.completed ? styles.badgeSuccess : styles.badgePending]}>
                  <Text style={styles.badgeText}>{item.completed ? "Completada" : "Pendiente"}</Text>
                </View>
              </View>
              <View style={styles.actionRow}>
                <TouchableOpacity onPress={() => navigation.navigate("EditTask", { taskId: item.id })}>
                  <Text style={styles.link}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.navigate("DeleteTask", { taskId: item.id })}>
                  <Text style={[styles.link, styles.deleteLink]}>Eliminar</Text>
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
    marginTop: 4,
    color: "#4b5563",
  },
  primaryButton: {
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  primaryButtonText: {
    color: "white",
    fontWeight: "600",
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
    shadowRadius: 10,
    elevation: 3,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  cardSubtitle: {
    marginTop: 6,
    color: "#6b7280",
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeSuccess: {
    backgroundColor: "#22c55e",
  },
  badgePending: {
    backgroundColor: "#f97316",
  },
  badgeText: {
    color: "white",
    fontWeight: "700",
    fontSize: 12,
  },
  actionRow: {
    flexDirection: "row",
    gap: 24,
  },
  link: {
    color: "#2563eb",
    fontWeight: "600",
  },
  deleteLink: {
    color: "#dc2626",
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

export default TasksByListScreen;
