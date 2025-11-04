import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { CardSelector } from "@/components/transactions/CardSelector";
import { CategorySelector } from "@/components/transactions/CategorySelector";
import { DatePicker } from "@/components/ui/DatePicker";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useCategories } from "@/hooks/use-categories";
import { useSettings } from "@/hooks/use-settings";
import { useThemeColor } from "@/hooks/use-theme-color";
import { useTransactions } from "@/hooks/use-transactions";
import { TransactionType } from "@/types/transaction";

export default function TransactionScreen() {
  const [type, setType] = useState<TransactionType>("saida");
  const [category, setCategory] = useState("");
  const [cardId, setCardId] = useState<string | null>(null);
  const [value, setValue] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const { createTransaction } = useTransactions();
  const { categories, createCategory } = useCategories();
  const { settings, loadSettings } = useSettings();

  // Recarrega os settings quando a tela recebe foco (para garantir que os cards estejam disponíveis)
  useFocusEffect(
    useCallback(() => {
      loadSettings();
    }, [loadSettings])
  );

  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const tintColor = useThemeColor({}, "tint");
  const cardBackground = useThemeColor(
    { light: "#F8F8F8", dark: "#1E1E1E" },
    "background"
  );
  const placeholderColor = useThemeColor(
    { light: "#999", dark: "#666" },
    "text"
  );

  function formatCurrency(value: string): string {
    const numericValue = value.replace(/[^\d]/g, "");
    if (!numericValue) return "";

    const number = parseInt(numericValue, 10) / 100;
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(number);
  }

  function handleValueChange(text: string) {
    const numericValue = text.replace(/[^\d]/g, "");
    if (numericValue.length <= 12) {
      setValue(numericValue);
    }
  }

  async function handleSave() {
    if (!category.trim()) {
      Alert.alert("Erro", "Por favor, selecione uma categoria.");
      return;
    }
    if (!value || parseInt(value, 10) === 0) {
      Alert.alert("Erro", "Por favor, informe um valor válido.");
      return;
    }
    if (!description.trim()) {
      Alert.alert("Erro", "Por favor, preencha a descrição.");
      return;
    }

    try {
      const numericValue = parseInt(value, 10); // Já em centavos
      await createTransaction(
        type,
        category,
        numericValue,
        description,
        date,
        cardId || undefined
      );

      Alert.alert("Sucesso", "Lançamento salvo com sucesso!", [{ text: "OK" }]);

      // Limpar formulário
      setValue("");
      setDescription("");
      setCardId(null);
      setDate(new Date().toISOString().split("T")[0]);
    } catch (error) {
      Alert.alert(
        "Erro",
        error instanceof Error ? error.message : "Erro ao salvar lançamento"
      );
    }
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={true}
        nestedScrollEnabled={true}
      >
        {/* Seletor de Tipo - Card Elevado */}
        <ThemedView style={[styles.card, { backgroundColor: cardBackground }]}>
          <ThemedText style={styles.cardLabel}>Tipo de Lançamento</ThemedText>
          <ThemedView style={styles.typeSelector}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                type === "entrada" && [
                  styles.typeButtonActive,
                  { backgroundColor: "#4CAF50" + "15" },
                ],
              ]}
              onPress={() => setType("entrada")}
              activeOpacity={0.7}
            >
              <IconSymbol
                name="arrow.down.circle.fill"
                size={28}
                color={type === "entrada" ? "#4CAF50" : textColor + "60"}
              />
              <ThemedText
                style={[
                  styles.typeButtonText,
                  type === "entrada" && { color: "#4CAF50", fontWeight: "700" },
                ]}
              >
                Entrada
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.typeButton,
                type === "saida" && [
                  styles.typeButtonActive,
                  { backgroundColor: "#F44336" + "15" },
                ],
              ]}
              onPress={() => setType("saida")}
              activeOpacity={0.7}
            >
              <IconSymbol
                name="arrow.up.circle.fill"
                size={28}
                color={type === "saida" ? "#F44336" : textColor + "60"}
              />
              <ThemedText
                style={[
                  styles.typeButtonText,
                  type === "saida" && { color: "#F44336", fontWeight: "700" },
                ]}
              >
                Saída
              </ThemedText>
            </TouchableOpacity>
          </ThemedView>
        </ThemedView>

        {/* Campo Valor - Card Destacado */}
        <ThemedView style={[styles.card, { backgroundColor: cardBackground }]}>
          <ThemedText style={styles.cardLabel}>Valor</ThemedText>
          <TextInput
            style={[
              styles.valueInput,
              {
                color: textColor,
                backgroundColor: backgroundColor,
              },
            ]}
            placeholder="R$ 0,00"
            placeholderTextColor={placeholderColor}
            value={value ? formatCurrency(value) : ""}
            onChangeText={handleValueChange}
            keyboardType="numeric"
          />
        </ThemedView>

        {/* Campo Categoria - Card */}
        <ThemedView style={[styles.card, { backgroundColor: cardBackground }]}>
          <ThemedText style={styles.cardLabel}>Categoria</ThemedText>
          <CategorySelector
            categories={categories}
            selectedCategory={category}
            onSelectCategory={setCategory}
            onCreateCategory={createCategory}
          />
        </ThemedView>

        {/* Campo Card (apenas para saídas) - Card */}
        {type === "saida" && (
          <ThemedView
            style={[styles.card, { backgroundColor: cardBackground }]}
          >
            <ThemedText style={styles.cardLabel}>Card (Opcional)</ThemedText>
            <CardSelector
              cards={settings.customCards}
              selectedCardId={cardId}
              onSelectCard={setCardId}
            />
          </ThemedView>
        )}

        {/* Campo Descrição - Card */}
        <ThemedView style={[styles.card, { backgroundColor: cardBackground }]}>
          <ThemedText style={styles.cardLabel}>Descrição</ThemedText>
          <TextInput
            style={[
              styles.descriptionInput,
              {
                color: textColor,
                backgroundColor: backgroundColor,
              },
            ]}
            placeholder="Descreva o lançamento..."
            placeholderTextColor={placeholderColor}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
          />
        </ThemedView>

        {/* Campo Data - Card */}
        <ThemedView style={[styles.card, { backgroundColor: cardBackground }]}>
          <ThemedText style={styles.cardLabel}>Data</ThemedText>
          <DatePicker
            value={date}
            onDateChange={setDate}
            placeholder="Selecione a data"
          />
        </ThemedView>

        {/* Botão Salvar - Estilo Moderno */}
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: tintColor }]}
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <ThemedText style={styles.saveButtonText}>
            Salvar Lançamento
          </ThemedText>
        </TouchableOpacity>
      </ScrollView>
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
    paddingBottom: 40,
    flexGrow: 1,
  },
  card: {
    padding: 24,
    borderRadius: 20,
    marginBottom: 20,
    shadowColor: "#000",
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
    fontWeight: "500",
    opacity: 0.6,
    marginBottom: 16,
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  typeSelector: {
    flexDirection: "row",
    gap: 16,
  },
  typeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 20,
    paddingVertical: 22,
    borderRadius: 16,
    backgroundColor: "transparent",
  },
  typeButtonActive: {
    // backgroundColor handled inline
  },
  typeButtonText: {
    fontSize: 17,
    fontWeight: "600",
    letterSpacing: -0.2,
  },
  valueInput: {
    fontSize: 36,
    fontWeight: "700",
    lineHeight: 44,
    letterSpacing: -0.5,
    padding: 0,
    minHeight: 50,
  },
  descriptionInput: {
    fontSize: 16,
    lineHeight: 24,
    minHeight: 100,
    textAlignVertical: "top",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.05)",
  },
  saveButton: {
    marginTop: 8,
    padding: 20,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
});
