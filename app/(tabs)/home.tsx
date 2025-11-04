import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { CreateCardModal } from "@/components/ui/CreateCardModal";
import { BudgetCard } from "@/components/dashboard/BudgetCard";
import { useTransactions } from "@/hooks/use-transactions";
import { useSettings } from "@/hooks/use-settings";
import { useThemeColor } from "@/hooks/use-theme-color";
import { formatCurrency } from "@/services/transactions";

export default function HomeScreen() {
  const router = useRouter();
  const { transactions, loading: transactionsLoading, loadTransactions } = useTransactions();
  const { settings, loading: settingsLoading, createCustomCard, loadSettings } = useSettings();
  const [createCardModalVisible, setCreateCardModalVisible] = useState(false);

  const tintColor = useThemeColor({}, "tint");
  const cardBackground = useThemeColor({ light: "#F8F8F8", dark: "#1E1E1E" }, "background");

  // Recarrega os settings e transações quando a tela recebe foco (para atualizar cards automaticamente)
  useFocusEffect(
    useCallback(() => {
      loadSettings();
      loadTransactions();
    }, [loadSettings, loadTransactions])
  );

  const currentMonth = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }, []);

  const monthStats = useMemo(() => {
    const monthTransactions = transactions.filter((t) => {
      const transactionDate = t.date.substring(0, 7);
      return transactionDate === currentMonth;
    });

    const entradas = monthTransactions
      .filter((t) => t.type === "entrada")
      .reduce((sum, t) => sum + t.value, 0);

    const saidas = monthTransactions
      .filter((t) => t.type === "saida")
      .reduce((sum, t) => sum + t.value, 0);

    const saldo = entradas - saidas;

    return { entradas, saidas, saldo };
  }, [transactions, currentMonth]);


  const quickActions = [
    {
      id: "entrada",
      label: "Nova Entrada",
      icon: "arrow.down.circle.fill",
      color: "#4CAF50",
      onPress: () => router.push("/(tabs)"),
    },
    {
      id: "saida",
      label: "Nova Saída",
      icon: "arrow.up.circle.fill",
      color: "#F44336",
      onPress: () => router.push("/(tabs)"),
    },
    {
      id: "explorar",
      label: "Ver Lançamentos",
      icon: "chart.bar.fill",
      color: tintColor,
      onPress: () => router.push("/(tabs)/explore"),
    },
  ];

  const loading = transactionsLoading || settingsLoading;

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.loadingContainer}>
          <ThemedText style={styles.loadingText}>Carregando...</ThemedText>
        </ThemedView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      >
        {/* Cards Customizados */}
        {settings.customCards.map((card) => {
          const monthTransactions = transactions.filter((t) => {
            const transactionDate = t.date.substring(0, 7);
            return (
              transactionDate === currentMonth &&
              t.type === 'saida' &&
              t.cardId === card.id
            );
          });
          const usado = monthTransactions.reduce((sum, t) => sum + t.value, 0);
          const limite = card.value;
          const percentual = limite > 0 ? (usado / limite) * 100 : 0;
          const disponivel = limite - usado;

          return (
            <BudgetCard
              key={card.id}
              title={card.name}
              value={card.value}
              used={usado}
              remaining={disponivel}
              percentage={percentual}
              onPress={() => router.push(`/(tabs)/card-edit?id=${card.id}`)}
              backgroundColor={cardBackground}
            />
          );
        })}

        {/* Estatísticas do Mês */}
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Este Mês
        </ThemedText>

        <View style={styles.statsRow}>
          <ThemedView style={[styles.statCard, { backgroundColor: cardBackground }]}>
            <View style={styles.statHeader}>
              <IconSymbol name="arrow.down.circle.fill" size={24} color="#4CAF50" />
              <ThemedText style={styles.statLabel}>Entradas</ThemedText>
            </View>
            <ThemedText style={[styles.statValue, { color: "#4CAF50" }]}>
              {formatCurrency(monthStats.entradas)}
            </ThemedText>
          </ThemedView>

          <ThemedView style={[styles.statCard, { backgroundColor: cardBackground }]}>
            <View style={styles.statHeader}>
              <IconSymbol name="arrow.up.circle.fill" size={24} color="#F44336" />
              <ThemedText style={styles.statLabel}>Saídas</ThemedText>
            </View>
            <ThemedText style={[styles.statValue, { color: "#F44336" }]}>
              {formatCurrency(monthStats.saidas)}
            </ThemedText>
          </ThemedView>
        </View>

        <ThemedView style={[styles.card, { backgroundColor: cardBackground }]}>
          <ThemedText style={styles.cardTitle}>Saldo do Mês</ThemedText>
          <ThemedText
            style={[
              styles.cardValue,
              { color: monthStats.saldo >= 0 ? "#4CAF50" : "#F44336" },
            ]}
          >
            {monthStats.saldo >= 0 ? "+" : ""}
            {formatCurrency(Math.abs(monthStats.saldo))}
          </ThemedText>
        </ThemedView>

        {/* Quick Actions */}
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Ações Rápidas
        </ThemedText>

        <View style={styles.actionsGrid}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={[
                styles.actionButton,
                { backgroundColor: cardBackground },
              ]}
              onPress={action.onPress}
            >
              <View style={[styles.actionIconContainer, { backgroundColor: action.color + "20" }]}>
                <IconSymbol name={action.icon} size={32} color={action.color} />
              </View>
              <ThemedText style={styles.actionLabel}>{action.label}</ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Botão flutuante discreto para adicionar card */}
      <TouchableOpacity
        style={[styles.floatingAddButton, { backgroundColor: tintColor }]}
        onPress={() => setCreateCardModalVisible(true)}
        activeOpacity={0.8}
        accessibilityLabel="Adicionar novo card de orçamento"
        accessibilityHint="Toque para criar um novo card de orçamento ou budget"
      >
        <IconSymbol name="plus" size={24} color="#FFFFFF" />
      </TouchableOpacity>

      <CreateCardModal
        visible={createCardModalVisible}
        onClose={() => setCreateCardModalVisible(false)}
        onCreate={async (name, value) => {
          await createCustomCard({ name, value });
        }}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
    flexGrow: 1,
  },
  card: {
    padding: 28,
    paddingVertical: 28,
    borderRadius: 20,
    marginBottom: 20,
    minHeight: 120,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '500',
    opacity: 0.6,
    letterSpacing: 0.3,
  },
  cardValue: {
    fontSize: 36,
    fontWeight: '700',
    lineHeight: 44,
    marginTop: 8,
    letterSpacing: -0.5,
  },
  sectionTitle: {
    marginTop: 24,
    marginBottom: 20,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  statsRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    padding: 20,
    paddingVertical: 22,
    borderRadius: 16,
    minHeight: 110,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  statHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    opacity: 0.6,
    letterSpacing: 0.2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 28,
    letterSpacing: -0.3,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 24,
  },
  actionButton: {
    width: "47%",
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 130,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  actionIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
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
  progressContainer: {
    marginTop: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressText: {
    fontSize: 12,
    opacity: 0.7,
  },
  floatingAddButton: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

