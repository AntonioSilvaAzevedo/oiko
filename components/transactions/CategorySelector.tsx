import { useState } from 'react';
import { StyleSheet, TouchableOpacity, View, Modal, FlatList } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Category } from '@/types/transaction';
import { CreateCategoryModal } from './CreateCategoryModal';

interface CategorySelectorProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (categoryName: string) => void;
  onCreateCategory: (name: string) => Promise<Category>;
}

export function CategorySelector({
  categories,
  selectedCategory,
  onSelectCategory,
  onCreateCategory,
}: CategorySelectorProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({ light: '#E5E5E5', dark: '#2A2A2A' }, 'background');
  const placeholderColor = useThemeColor({ light: '#999', dark: '#666' }, 'text');

  const selectedCategoryObj = categories.find(c => c.name === selectedCategory);

  return (
    <>
      <TouchableOpacity
        style={[styles.selector, { borderColor, backgroundColor }]}
        onPress={() => setModalVisible(true)}
      >
        <View style={styles.selectorContent}>
          <IconSymbol name="tag.fill" size={20} color={textColor} />
          <ThemedText
            style={[
              styles.selectorText,
              !selectedCategory && { color: placeholderColor }
            ]}
          >
            {selectedCategoryObj?.name || 'Selecione uma categoria'}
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
                Selecionar Categoria
              </ThemedText>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <IconSymbol name="xmark.circle.fill" size={28} color={textColor} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={categories}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.categoryItem,
                    selectedCategory === item.name && { backgroundColor: tintColor + '20' }
                  ]}
                  onPress={() => {
                    onSelectCategory(item.name);
                    setModalVisible(false);
                  }}
                >
                  <IconSymbol name="tag.fill" size={20} color={tintColor} />
                  <ThemedText style={styles.categoryItemText}>{item.name}</ThemedText>
                  {selectedCategory === item.name && (
                    <IconSymbol name="checkmark.circle.fill" size={20} color={tintColor} />
                  )}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <ThemedView style={styles.emptyContainer}>
                  <ThemedText style={styles.emptyText}>
                    Nenhuma categoria cadastrada
                  </ThemedText>
                </ThemedView>
              }
            />

            <TouchableOpacity
              style={[styles.createButton, { backgroundColor: tintColor }]}
              onPress={() => setCreateModalVisible(true)}
            >
              <IconSymbol name="plus.circle.fill" size={20} color="#FFFFFF" />
              <ThemedText style={styles.createButtonText}>Nova Categoria</ThemedText>
            </TouchableOpacity>
          </ThemedView>
        </ThemedView>
      </Modal>

      <CreateCategoryModal
        visible={createModalVisible}
        onClose={() => setCreateModalVisible(false)}
        onCreate={async (name) => {
          const newCategory = await onCreateCategory(name);
          onSelectCategory(newCategory.name);
          setCreateModalVisible(false);
          setModalVisible(false);
        }}
      />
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
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    gap: 12,
  },
  categoryItemText: {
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
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 12,
    gap: 8,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

