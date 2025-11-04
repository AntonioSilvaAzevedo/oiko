import { StyleSheet, View } from 'react-native';
import { Transaction } from '@/types/transaction';
import { formatCurrency, formatDate } from '@/services/transactions';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';

interface TransactionItemProps {
  transaction: Transaction;
}

export function TransactionItem({ transaction }: TransactionItemProps) {
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({ light: '#E5E5E5', dark: '#2A2A2A' }, 'background');
  const isEntrada = transaction.type === 'entrada';

  return (
    <ThemedView style={[styles.container, { borderColor }]}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <IconSymbol
            name={isEntrada ? 'arrow.down.circle.fill' : 'arrow.up.circle.fill'}
            size={24}
            color={isEntrada ? '#4CAF50' : '#F44336'}
          />
        </View>
        <View style={styles.content}>
          <View style={styles.row}>
            <ThemedText style={styles.description} numberOfLines={1}>
              {transaction.description}
            </ThemedText>
            <ThemedText
              style={[
                styles.value,
                { color: isEntrada ? '#4CAF50' : '#F44336' }
              ]}
            >
              {isEntrada ? '+' : '-'}{formatCurrency(transaction.value)}
            </ThemedText>
          </View>
          <View style={styles.row}>
            <ThemedText style={styles.date}>
              {formatDate(transaction.date)}
            </ThemedText>
          </View>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    marginRight: 12,
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  description: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
    marginRight: 8,
  },
  value: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  date: {
    fontSize: 12,
    opacity: 0.6,
  },
});

