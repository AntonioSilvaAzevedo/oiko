export interface CustomCard {
  id: string;
  name: string;
  value: number; // Valor limite em centavos
  createdAt: string; // ISO timestamp
}

export interface Settings {
  budget: number; // Orçamento em centavos
  creditLimit: number; // Limite do cartão de crédito em centavos
  customCards: CustomCard[]; // Cards customizados
}

