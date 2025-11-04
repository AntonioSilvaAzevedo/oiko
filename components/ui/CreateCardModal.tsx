import { useState, useEffect } from 'react';
import { Modal, StyleSheet, TextInput, TouchableOpacity, Alert, View, KeyboardAvoidingView, Platform } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';

interface CreateCardModalProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (name: string, value: number) => Promise<void>;
}

export function CreateCardModal({ visible, onClose, onCreate }: CreateCardModalProps) {
  const [name, setName] = useState('');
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
      setName('');
      setValue('');
    }
  }, [visible]);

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

  async function handleCreate() {
    if (!name.trim()) {
      Alert.alert('Erro', 'Por favor, informe o nome do card.');
      return;
    }

    if (!value || parseInt(value, 10) === 0) {
      Alert.alert('Erro', 'Por favor, informe um valor válido.');
      return;
    }

    try {
      setLoading(true);
      const numericValue = parseInt(value, 10); // Já em centavos
      await onCreate(name.trim(), numericValue);
      setName('');
      setValue('');
      onClose();
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error ? error.message : 'Erro ao criar card'
      );
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setName('');
    setValue('');
    onClose();
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <ThemedView style={styles.overlay}>
          <TouchableOpacity
            style={styles.overlayTouchable}
            activeOpacity={1}
            onPress={handleClose}
          />
          <ThemedView style={[styles.modal, { backgroundColor: cardBackground, borderColor }]}>
            <View style={styles.modalHeader}>
              <ThemedText type="title" style={styles.title}>
                Novo Card
              </ThemedText>
              <TouchableOpacity onPress={handleClose}>
                <IconSymbol name="xmark.circle.fill" size={28} color={textColor} />
              </TouchableOpacity>
            </View>

            <ThemedText style={styles.label}>Nome</ThemedText>
            <TextInput
              style={[
                styles.input,
                {
                  color: textColor,
                  borderColor,
                  backgroundColor,
                }
              ]}
              placeholder="Nome do card"
              placeholderTextColor={placeholderColor}
              value={name}
              onChangeText={setName}
              autoFocus
            />

            <ThemedText style={styles.label}>Valor Limite</ThemedText>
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
            />

            <View style={styles.buttons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton, { borderColor }]}
                onPress={handleClose}
                disabled={loading}
              >
                <ThemedText style={styles.cancelButtonText}>Cancelar</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.createButton, { backgroundColor: tintColor }]}
                onPress={handleCreate}
                disabled={loading}
              >
                <ThemedText style={styles.createButtonText}>
                  {loading ? 'Criando...' : 'Criar'}
                </ThemedText>
              </TouchableOpacity>
            </View>
          </ThemedView>
        </ThemedView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  overlayTouchable: {
    flex: 1,
  },
  modal: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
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
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  button: {
    flex: 1,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 2,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    opacity: 0.7,
  },
  createButton: {
    // backgroundColor handled by inline style
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

