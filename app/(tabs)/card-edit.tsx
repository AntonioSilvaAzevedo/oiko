import { useState, useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, View, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useSettings } from '@/hooks/use-settings';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useTransactions } from '@/hooks/use-transactions';
import { formatCurrency } from '@/services/transactions';

export default function CardEditScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { settings, loading: settingsLoading, updateCustomCard, deleteCustomCard } = useSettings();
  const { transactions, loading: transactionsLoading } = useTransactions();
  const [name, setName] = useState('');
  const [value, setValue] = useState('');

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({ light: '#E5E5E5', dark: '#2A2A2A' }, 'background');
  const placeholderColor = useThemeColor({ light: '#999', dark: '#666' }, 'text');
  const cardBackground = useThemeColor({ light: '#F8F8F8', dark: '#1E1E1E' }, 'background');

  const card = useMemo(() => {
    if (!params.id) return null;
    return settings.customCards.find((c) => c.id === params.id);
  }, [params.id, settings.customCards]);

  const currentMonth = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }, []);

  const cardUsage = useMemo(() => {
    if (!card) return { usado: 0, limite: 0, percentual: 0, disponivel: 0 };

    // Calcular uso baseado nas saídas do mês atual vinculadas a este card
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

    return { usado, limite, percentual, disponivel };
  }, [card, transactions, currentMonth]);

  useEffect(() => {
    if (card) {
      setName(card.name);
      setValue(card.value > 0 ? String(card.value) : '');
    }
  }, [card]);

  function handleValueChange(text: string) {
    const numericValue = text.replace(/[^\d]/g, '');
    if (numericValue.length <= 12) {
      setValue(numericValue);
    }
  }

  async function handleSave() {
    if (!card) return;

    if (!name.trim()) {
      Alert.alert('Erro', 'Por favor, insira um nome para o card.');
      return;
    }

    const numericValue = parseInt(value, 10);
    if (isNaN(numericValue) || numericValue < 0) {
      Alert.alert('Erro', 'Por favor, insira um valor válido.');
      return;
    }

    try {
      await updateCustomCard(card.id, {
        name: name.trim(),
        value: numericValue,
      });
      Alert.alert('Sucesso', 'Card atualizado!');
      router.back();
    } catch (error) {
      Alert.alert('Erro', error instanceof Error ? error.message : 'Erro ao salvar.');
    }
  }

  async function handleDelete() {
    if (!card) return;

    Alert.alert(
      'Confirmar exclusão',
      `Tem certeza que deseja excluir o card "${card.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCustomCard(card.id);
              Alert.alert('Sucesso', 'Card excluído!');
              router.back();
            } catch (error) {
              Alert.alert('Erro', error instanceof Error ? error.message : 'Erro ao excluir.');
            }
          },
        },
      ]
    );
  }

  const loading = settingsLoading || transactionsLoading;

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.loadingContainer}>
          <ThemedText style={styles.loadingText}>Carregando...</ThemedText>
        </ThemedView>
      </ThemedView>
    );
  }

  if (!card) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.loadingContainer}>
          <ThemedText style={styles.loadingText}>Card não encontrado</ThemedText>
        </ThemedView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled={true}
        >
        {/* Visualização do Card */}
        <ThemedView style={[styles.card, { backgroundColor: cardBackground }]}>
          <ThemedText style={styles.cardTitle}>{card.name}</ThemedText>
          <ThemedText style={styles.cardValue}>
            {formatCurrency(card.value)}
          </ThemedText>
          {card.value > 0 && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(cardUsage.percentual, 100)}%`,
                      backgroundColor: cardUsage.percentual > 80 ? '#F44336' : cardUsage.percentual > 50 ? '#FF9800' : '#4CAF50',
                    },
                  ]}
                />
              </View>
              <View style={styles.progressInfo}>
                <ThemedText style={styles.progressText}>
                  Usado: {formatCurrency(cardUsage.usado)}
                </ThemedText>
                <ThemedText
                  style={[
                    styles.progressText,
                    { color: cardUsage.disponivel >= 0 ? '#4CAF50' : '#F44336' },
                  ]}
                >
                  Disponível: {formatCurrency(Math.abs(cardUsage.disponivel))}
                </ThemedText>
              </View>
            </View>
          )}
        </ThemedView>

        {/* Formulário de Edição */}
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Editar Card
        </ThemedText>

        <ThemedText style={styles.label}>Nome</ThemedText>
        <TextInput
          style={[
            styles.input,
            {
              color: textColor,
              borderColor: borderColor,
              backgroundColor: backgroundColor,
            },
          ]}
          placeholder="Nome do card"
          placeholderTextColor={placeholderColor}
          value={name}
          onChangeText={setName}
        />

        <ThemedText style={styles.label}>Valor Limite</ThemedText>
        <TextInput
          style={[
            styles.input,
            {
              color: textColor,
              borderColor: borderColor,
              backgroundColor: backgroundColor,
            },
          ]}
          placeholder="R$ 0,00"
          placeholderTextColor={placeholderColor}
          value={value ? formatCurrency(value) : ''}
          onChangeText={handleValueChange}
          keyboardType="numeric"
        />

        {/* Botões de Ação */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: tintColor }]}
            onPress={handleSave}
          >
            <ThemedText style={styles.saveButtonText}>Salvar</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.deleteButton, { borderColor: '#F44336' }]}
            onPress={handleDelete}
          >
            <IconSymbol name="trash.fill" size={20} color="#F44336" />
            <ThemedText style={[styles.deleteButtonText, { color: '#F44336' }]}>
              Excluir Card
            </ThemedText>
          </TouchableOpacity>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    opacity: 0.6,
    fontSize: 16,
  },
  card: {
    padding: 24,
    borderRadius: 16,
    marginBottom: 24,
    minHeight: 100,
  },
  cardTitle: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 40,
    marginTop: 4,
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
  sectionTitle: {
    marginTop: 8,
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
    fontSize: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 50,
    marginBottom: 20,
  },
  actionsContainer: {
    gap: 12,
    marginTop: 20,
  },
  saveButton: {
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 12,
    borderWidth: 2,
    gap: 8,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

