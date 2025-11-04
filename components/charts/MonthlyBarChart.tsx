import { useMemo } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Rect, Text, G } from 'react-native-svg';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Transaction } from '@/types/transaction';
import { formatCurrency } from '@/services/transactions';

interface MonthlyBarChartProps {
  transactions: Transaction[];
}

interface MonthData {
  month: string;
  monthLabel: string;
  entradas: number;
  saidas: number;
  saldo: number;
}

export function MonthlyBarChart({ transactions }: MonthlyBarChartProps) {
  const textColor = useThemeColor({}, 'text');
  const cardBackground = useThemeColor({ light: '#F8F8F8', dark: '#1E1E1E' }, 'background');
  const tintColor = useThemeColor({}, 'tint');

  const chartData = useMemo(() => {
    const monthMap = new Map<string, MonthData>();

    transactions.forEach((transaction) => {
      const monthKey = transaction.date.substring(0, 7); // YYYY-MM
      const monthLabel = new Date(transaction.date + 'T00:00:00').toLocaleDateString('pt-BR', {
        month: 'short',
        year: 'numeric',
      });

      if (!monthMap.has(monthKey)) {
        monthMap.set(monthKey, {
          month: monthKey,
          monthLabel,
          entradas: 0,
          saidas: 0,
          saldo: 0,
        });
      }

      const data = monthMap.get(monthKey)!;
      if (transaction.type === 'entrada') {
        data.entradas += transaction.value;
        data.saldo += transaction.value;
      } else {
        data.saidas += transaction.value;
        data.saldo -= transaction.value;
      }
    });

    // Ordenar por mês (mais recente primeiro) e pegar últimos 6 meses
    return Array.from(monthMap.values())
      .sort((a, b) => b.month.localeCompare(a.month))
      .slice(0, 6)
      .reverse(); // Mostrar do mais antigo ao mais recente
  }, [transactions]);

  if (chartData.length === 0) {
    return (
      <ThemedView style={[styles.card, { backgroundColor: cardBackground }]}>
        <ThemedText style={styles.cardLabel}>Distribuição Mensal</ThemedText>
        <View style={styles.emptyContainer}>
          <ThemedText style={styles.emptyText}>Nenhum dado disponível</ThemedText>
        </View>
      </ThemedView>
    );
  }

  const screenWidth = Dimensions.get('window').width;
  const chartWidth = screenWidth - 80; // padding lateral
  const chartHeight = 200;
  const barWidth = chartWidth / (chartData.length * 2 + 1); // espaço entre barras
  const maxValue = Math.max(
    ...chartData.map(d => Math.max(d.entradas, d.saidas)),
    1000 // valor mínimo para evitar divisão por zero
  );

  const getBarHeight = (value: number) => {
    return (value / maxValue) * (chartHeight - 60); // 60px para labels
  };

  return (
    <ThemedView style={[styles.card, { backgroundColor: cardBackground }]}>
      <ThemedText style={styles.cardLabel}>Distribuição Mensal</ThemedText>
      <View style={styles.chartContainer}>
        <Svg width={chartWidth} height={chartHeight} style={styles.chart}>
          {chartData.map((data, index) => {
            const x = (index * barWidth * 2) + barWidth;
            const entradaHeight = getBarHeight(data.entradas);
            const saidaHeight = getBarHeight(data.saidas);
            const entradaY = chartHeight - 40 - entradaHeight;
            const saidaY = chartHeight - 40 - saidaHeight;

            return (
              <G key={data.month}>
                {/* Barra de Entradas */}
                {data.entradas > 0 && (
                  <Rect
                    x={x}
                    y={entradaY}
                    width={barWidth * 0.8}
                    height={entradaHeight}
                    fill="#4CAF50"
                    rx={4}
                  />
                )}
                {/* Barra de Saídas */}
                {data.saidas > 0 && (
                  <Rect
                    x={x + barWidth * 0.8}
                    y={saidaY}
                    width={barWidth * 0.8}
                    height={saidaHeight}
                    fill="#F44336"
                    rx={4}
                  />
                )}
                {/* Label do mês */}
                <Text
                  x={x + barWidth * 0.8}
                  y={chartHeight - 10}
                  fontSize="11"
                  fill={textColor}
                  textAnchor="middle"
                  opacity={0.7}
                >
                  {data.monthLabel.split(' ')[0].toUpperCase()}
                </Text>
              </G>
            );
          })}
        </Svg>
        {/* Legenda */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: '#4CAF50' }]} />
            <ThemedText style={styles.legendText}>Entradas</ThemedText>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: '#F44336' }]} />
            <ThemedText style={styles.legendText}>Saídas</ThemedText>
          </View>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 24,
    borderRadius: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardLabel: {
    fontSize: 13,
    fontWeight: '500',
    opacity: 0.6,
    marginBottom: 20,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  chartContainer: {
    alignItems: 'center',
  },
  chart: {
    marginVertical: 10,
  },
  legend: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  legendText: {
    fontSize: 13,
    opacity: 0.7,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    opacity: 0.6,
    fontSize: 14,
  },
});

