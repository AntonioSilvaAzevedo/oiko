import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { formatCurrency } from '@/services/transactions';

interface BudgetCardProps {
  title: string;
  value: number;
  used?: number;
  remaining?: number;
  percentage?: number;
  onPress?: () => void;
  backgroundColor: string;
}

export function BudgetCard({
  title,
  value,
  used,
  remaining,
  percentage,
  onPress,
  backgroundColor,
}: BudgetCardProps) {
  const cardContent = (
    <ThemedView style={[styles.card, { backgroundColor }]}>
      <View style={styles.cardHeader}>
        <ThemedText style={styles.cardTitle}>{title}</ThemedText>
      </View>
      <ThemedText style={styles.cardValue}>
        {formatCurrency(value)}
      </ThemedText>
      {value > 0 && used !== undefined && remaining !== undefined && percentage !== undefined && (
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(percentage, 100)}%`,
                  backgroundColor: percentage > 80 ? '#F44336' : percentage > 50 ? '#FF9800' : '#4CAF50',
                },
              ]}
            />
          </View>
          <View style={styles.progressInfo}>
            <ThemedText style={styles.progressText}>
              {used >= 0 ? 'Usado' : 'Gasto'}: {formatCurrency(Math.abs(used))}
            </ThemedText>
            <ThemedText
              style={[
                styles.progressText,
                { color: remaining >= 0 ? '#4CAF50' : '#F44336' },
              ]}
            >
              {remaining >= 0 ? 'Disponível' : 'Restante'}: {formatCurrency(Math.abs(remaining))}
            </ThemedText>
          </View>
        </View>
      )}
    </ThemedView>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {cardContent}
      </TouchableOpacity>
    );
  }

  return cardContent;
}

const styles = StyleSheet.create({
  card: {
    padding: 24,
    paddingVertical: 24,
    borderRadius: 20,
    marginBottom: 16,
    minHeight: 100,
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
});

