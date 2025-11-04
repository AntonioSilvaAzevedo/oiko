import { useState } from 'react';
import { Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from './icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';

interface DatePickerProps {
  value: string; // YYYY-MM-DD format
  onDateChange: (date: string) => void;
  placeholder?: string;
}

export function DatePicker({ value, onDateChange, placeholder = 'Selecione uma data' }: DatePickerProps) {
  const [modalVisible, setModalVisible] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({ light: '#E5E5E5', dark: '#2A2A2A' }, 'background');
  const placeholderColor = useThemeColor({ light: '#999', dark: '#666' }, 'text');
  const cardBackground = useThemeColor({ light: '#F8F8F8', dark: '#1E1E1E' }, 'background');

  const theme = {
    backgroundColor: backgroundColor,
    calendarBackground: backgroundColor,
    textSectionTitleColor: textColor,
    selectedDayBackgroundColor: tintColor,
    selectedDayTextColor: '#FFFFFF',
    todayTextColor: tintColor,
    dayTextColor: textColor,
    textDisabledColor: placeholderColor,
    dotColor: tintColor,
    selectedDotColor: '#FFFFFF',
    arrowColor: tintColor,
    monthTextColor: textColor,
    indicatorColor: tintColor,
    textDayFontWeight: '500',
    textMonthFontWeight: 'bold',
    textDayHeaderFontWeight: '600',
    textDayFontSize: 16,
    textMonthFontSize: 18,
    textDayHeaderFontSize: 14,
  };

  function formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('pt-BR');
  }

  function handleDayPress(day: DateData) {
    onDateChange(day.dateString);
    setModalVisible(false);
  }

  const selectedDate = value || new Date().toISOString().split('T')[0];

  return (
    <>
      <TouchableOpacity
        style={[styles.selector, { borderColor, backgroundColor }]}
        onPress={() => setModalVisible(true)}
      >
        <View style={styles.selectorContent}>
          <IconSymbol name="calendar" size={20} color={textColor} />
          <ThemedText
            style={[
              styles.selectorText,
              !value && { color: placeholderColor }
            ]}
          >
            {value ? formatDate(value) : placeholder}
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
          <ThemedView style={[styles.modalContent, { backgroundColor: cardBackground }]}>
            <View style={styles.modalHeader}>
              <ThemedText type="title" style={styles.modalTitle}>
                Selecionar Data
              </ThemedText>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <IconSymbol name="xmark.circle.fill" size={28} color={textColor} />
              </TouchableOpacity>
            </View>

            <Calendar
              current={selectedDate}
              markedDates={{
                [selectedDate]: {
                  selected: true,
                  selectedColor: tintColor,
                },
              }}
              onDayPress={handleDayPress}
              theme={theme}
              minDate="2000-01-01"
              enableSwipeMonths={true}
              locale="pt"
            />

            <TouchableOpacity
              style={[styles.todayButton, { backgroundColor: tintColor }]}
              onPress={() => {
                const today = new Date().toISOString().split('T')[0];
                onDateChange(today);
                setModalVisible(false);
              }}
            >
              <ThemedText style={styles.todayButtonText}>Hoje</ThemedText>
            </TouchableOpacity>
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
    maxHeight: '90%',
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
  todayButton: {
    marginTop: 16,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

