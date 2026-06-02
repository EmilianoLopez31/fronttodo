import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { fetchLists } from "../services/lists";
import { fetchTaskGraph } from "../services/tasks";
import type { ListView, TodoView } from "../types";

const SearchScreen = () => {
  const [query, setQuery] = useState("");
  const [lists, setLists] = useState<ListView[]>([]);
  const [tasks, setTasks] = useState<TodoView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const navigation = useNavigation<any>();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [listsResponse, tasksResponse] = await Promise.all([fetchLists(), fetchTaskGraph()]);
        setLists(listsResponse.data);
        setTasks(tasksResponse.data);
      } catch (err: any) {
        setError(err.response?.data?.message || err.message || "No se pudo cargar la información.");
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredLists = useMemo(
    () =>
      lists.filter(
        (list) =>
          list.title.toLowerCase().includes(normalizedQuery) ||
          (list.description || "").toLowerCase().includes(normalizedQuery) ||
          list.categories.some((category) => category.toLowerCase().includes(normalizedQuery))
      ),
    [lists, normalizedQuery]
  );

  const filteredTasks = useMemo(
    () =>
      tasks.filter(
        (task) =>
          task.title.toLowerCase().includes(normalizedQuery) ||
          (task.userName || "").toLowerCase().includes(normalizedQuery) ||
          (task.userEmail || "").toLowerCase().includes(normalizedQuery)
      ),
    [tasks, normalizedQuery]
  );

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
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Buscar</Text>
          <Text style={styles.subtitle}>Busca en listas y tareas por título, descripción o usuario.</Text>
        </View>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate("Dashboard")}> 
          <Text style={styles.secondaryButtonText}>Volver al menú</Text>
        </TouchableOpacity>
      </View>
      <TextInput
        style={styles.input}
        value={query}
        onChangeText={setQuery}
        placeholder="Buscar..."
      />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Nueva tarea</Text>
        <View style={styles.addTaskCard}>
          <Text style={styles.addTaskText}>Agrega una nueva tarea directamente desde aquí.</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate("CreateTask")}> 
            <Text style={styles.primaryButtonText}>Crear tarea</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Listas</Text>
        {filteredLists.length === 0 ? (
          <Text style={styles.emptyText}>No se encontraron listas que coincidan.</Text>
        ) : (
          <FlatList
            data={filteredLists}
            keyExtractor={(item) => item.id}
            style={styles.list}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardRow}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardBadge}>{item.completionPercentage}% completado</Text>
                </View>
                <Text style={styles.cardText}>{item.description || "Sin descripción"}</Text>
              </View>
            )}
          />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tareas</Text>
        {filteredTasks.length === 0 ? (
          <Text style={styles.emptyText}>No se encontraron tareas que coincidan.</Text>
        ) : (
          <FlatList
            data={filteredTasks}
            keyExtractor={(item) => item.id}
            style={styles.list}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardRow}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={[styles.taskStatus, item.completed ? styles.taskCompleted : styles.taskPending]}>
                    {item.completed ? "Completada" : "Pendiente"}
                  </Text>
                </View>
                <Text style={styles.cardText}>{item.userName || item.userEmail}</Text>
              </View>
            )}
          />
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
  },
  subtitle: {
    color: "#4b5563",
    marginTop: 8,
    marginBottom: 20,
  },
  input: {
    width: "100%",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
  },
  list: {
    gap: 12,
  },
  card: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginBottom: 12,
  },
  addTaskCard: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    marginBottom: 16,
  },
  addTaskText: {
    marginBottom: 12,
    color: "#1d4ed8",
  },
  primaryButton: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  primaryButtonText: {
    color: "white",
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: "#e0e7ff",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  secondaryButtonText: {
    color: "#1d4ed8",
    fontWeight: "700",
  },
  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  cardTitle: {
    fontWeight: "700",
    fontSize: 16,
  },
  cardBadge: {
    color: "#6b7280",
  },
  cardText: {
    color: "#4b5563",
  },
  taskStatus: {
    fontWeight: "700",
  },
  taskCompleted: {
    color: "#16a34a",
  },
  taskPending: {
    color: "#f97316",
  },
  emptyText: {
    color: "#6b7280",
  },
  error: {
    color: "#dc2626",
  },
});

export default SearchScreen;
