import { MonthlyBarChart } from "@/components/charts/MonthlyBarChart";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { CategoryList } from "@/components/transactions/CategoryList";
import { CreateCategoryModal } from "@/components/transactions/CreateCategoryModal";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useCategories } from "@/hooks/use-categories";
import { useThemeColor } from "@/hooks/use-theme-color";
import { useTransactions } from "@/hooks/use-transactions";
import { useState } from "react";
import {
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

export default function ExploreScreen() {
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const {
    transactions,
    loading: transactionsLoading,
    loadTransactions,
  } = useTransactions();
  const {
    categories,
    loading: categoriesLoading,
    createCategory,
    deleteCategory,
    loadCategories,
  } = useCategories();

  const tintColor = useThemeColor({}, "tint");
  const cardBackground = useThemeColor(
    { light: "#F8F8F8", dark: "#1E1E1E" },
    "background"
  );

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await Promise.all([loadTransactions(), loadCategories()]);
    } finally {
      setRefreshing(false);
    }
  }

  async function handleCreateCategory(name: string) {
    await createCategory(name);
    setCreateModalVisible(false);
  }

  const loading = transactionsLoading || categoriesLoading;

  const listHeaderComponent = (
    <View style={styles.header}>
      {/* Gráfico de Barras Mensal */}
      <MonthlyBarChart transactions={transactions} />

      {/* Título e Botão de Nova Categoria */}
      <View style={styles.headerContent}>
        <ThemedText type="title" style={styles.title}>
          Por Categoria
        </ThemedText>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: cardBackground }]}
          onPress={() => setCreateModalVisible(true)}
          activeOpacity={0.7}
        >
          <IconSymbol name="plus.circle.fill" size={18} color={tintColor} />
          <ThemedText style={[styles.addButtonText, { color: tintColor }]}>
            Nova Categoria
          </ThemedText>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.loadingContainer}>
          <ThemedText style={styles.loadingText}>Carregando...</ThemedText>
        </ThemedView>
        <CreateCategoryModal
          visible={createModalVisible}
          onClose={() => setCreateModalVisible(false)}
          onCreate={handleCreateCategory}
        />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <CategoryList
        categories={categories}
        transactions={transactions}
        ListHeaderComponent={listHeaderComponent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        onDeleteCategory={async (categoryId) => {
          await deleteCategory(categoryId);
        }}
      />

      <CreateCategoryModal
        visible={createModalVisible}
        onClose={() => setCreateModalVisible(false)}
        onCreate={handleCreateCategory}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 24,
    paddingBottom: 8,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: -0.2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  loadingText: {
    opacity: 0.6,
    fontSize: 16,
  },
});
