import { useState, useEffect } from 'react';
import { Modal, StyleSheet, TextInput, TouchableOpacity, Alert, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Settings } from '@/types/settings';
import { formatCurrency } from '@/services/transactions';

interface EditSettingsModalProps {
  visible: boolean;
  onClose: () => void;
  settings: Settings;
  onSave: (settings: Partial<Settings>) => Promise<void>;
  field: 'budget' | 'creditLimit';
}

export function EditSettingsModal({ visible, onClose, settings, onSave, field }: EditSettingsModalProps) {
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({ light: '#E5E5E5', dark: '#2A2A2A' }, 'background');
  const placeholderColor = useThemeColor({ light: '#999', dark: '#666' }, 'text');
  const cardBackground = useThemeColor({ light: '#F8F8F8', dark: '#1E1E1E' }, 'background');

  useEffect(() => {
    if (visible) {
      const currentValue = settings[field] || 0;
      setValue(formatCurrency(currentValue).replace(/[^\d]/g, ''));
    }
  }, [visible, settings, field]);

  function formatCurrencyInput(value: string): string {
    const numericValue = value.replace(/[^\d]/g, '');
    if (!numericValue) return '';
    
    const number = parseInt(numericValue, 10) / 100;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(number);
  }

  function handleValueChange(text: string) {
    const numericValue = text.replace(/[^\d]/g, '');
    if (numericValue.length <= 12) {
      setValue(numericValue);
    }
  }

  async function handleSave() {
    if (!value || parseInt(value, 10) === 0) {
      Alert.alert('Erro', 'Por favor, informe um valor válido.');
      return;
    }

    try {
      setLoading(true);
      const numericValue = parseInt(value, 10); // Já em centavos
      await onSave({ [field]: numericValue });
      onClose();
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error ? error.message : 'Erro ao salvar configuração'
      );
    } finally {
      setLoading(false);
    }
  }

  const fieldLabels = {
    budget: 'Orçamento Atual',
    creditLimit: 'Limite Cartão de Crédito',
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <ThemedView style={styles.overlay}>
        <ThemedView style={[styles.modal, { backgroundColor: cardBackground, borderColor }]}>
          <ThemedText type="title" style={styles.title}>
            {fieldLabels[field]}
          </ThemedText>

          <TextInput
            style={[
              styles.input,
              {
                color: textColor,
                borderColor,
                backgroundColor,
              }
            ]}
            placeholder="R$ 0,00"
            placeholderTextColor={placeholderColor}
            value={value ? formatCurrencyInput(value) : ''}
            onChangeText={handleValueChange}
            keyboardType="numeric"
            autoFocus
          />

          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton, { borderColor }]}
              onPress={onClose}
              disabled={loading}
            >
              <ThemedText style={styles.cancelButtonText}>Cancelar</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.saveButton, { backgroundColor: tintColor }]}
              onPress={handleSave}
              disabled={loading}
            >
              <ThemedText style={styles.saveButtonText}>
                {loading ? 'Salvando...' : 'Salvar'}
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
  },
  title: {
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    minHeight: 50,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    // backgroundColor is set dynamically
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

