import { useState } from 'react';
import { StyleSheet, TouchableOpacity, View, Modal, FlatList } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { CustomCard } from '@/types/settings';

interface CardSelectorProps {
  cards: CustomCard[];
  selectedCardId: string | null;
  onSelectCard: (cardId: string | null) => void;
}

export function CardSelector({
  cards,
  selectedCardId,
  onSelectCard,
}: CardSelectorProps) {
  const [modalVisible, setModalVisible] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({ light: '#E5E5E5', dark: '#2A2A2A' }, 'background');
  const placeholderColor = useThemeColor({ light: '#999', dark: '#666' }, 'text');

  const selectedCard = cards.find(c => c.id === selectedCardId);

  return (
    <>
      <TouchableOpacity
        style={[styles.selector, { borderColor, backgroundColor }]}
        onPress={() => setModalVisible(true)}
      >
        <View style={styles.selectorContent}>
          <IconSymbol name="creditcard.fill" size={20} color={textColor} />
          <ThemedText
            style={[
              styles.selectorText,
              !selectedCardId && { color: placeholderColor }
            ]}
          >
            {selectedCard?.name || 'Nenhum card'}
          </ThemedText>
        </View>
        <IconSymbol name="chevron.down" size={20} color={textColor} />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView style={[styles.modalContent, { backgroundColor }]}>
            <View style={styles.modalHeader}>
              <ThemedText type="title" style={styles.modalTitle}>
                Selecionar Card
              </ThemedText>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <IconSymbol name="xmark.circle.fill" size={28} color={textColor} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={[{ id: null, name: 'Nenhum card', value: 0, createdAt: '' } as CustomCard & { id: null }, ...cards]}
              keyExtractor={(item) => item.id || 'none'}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.cardItem,
                    selectedCardId === item.id && { backgroundColor: tintColor + '20' }
                  ]}
                  onPress={() => {
                    onSelectCard(item.id || null);
                    setModalVisible(false);
                  }}
                >
                  <IconSymbol 
                    name={item.id ? "creditcard.fill" : "creditcard"} 
                    size={20} 
                    color={tintColor} 
                  />
                  <ThemedText style={styles.cardItemText}>{item.name}</ThemedText>
                  {selectedCardId === item.id && (
                    <IconSymbol name="checkmark.circle.fill" size={20} color={tintColor} />
                  )}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <ThemedView style={styles.emptyContainer}>
                  <ThemedText style={styles.emptyText}>
                    Nenhum card cadastrado
                  </ThemedText>
                </ThemedView>
              }
            />
          </ThemedView>
        </ThemedView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  selector: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 50,
  },
  selectorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  selectorText: {
    fontSize: 16,
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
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
  modalTitle: {
    fontSize: 24,
  },
  cardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    gap: 12,
  },
  cardItemText: {
    flex: 1,
    fontSize: 16,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    opacity: 0.6,
    textAlign: 'center',
  },
});

