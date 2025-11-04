import { Category } from '@/types/transaction';
import { getStoredCategories, saveStoredCategories } from './storage';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export async function getAllCategories(): Promise<Category[]> {
  const categories = await getStoredCategories();
  return categories.sort((a, b) => {
    return a.name.localeCompare(b.name, 'pt-BR');
  });
}

export async function createCategory(name: string): Promise<Category> {
  const trimmedName = name.trim();
  
  if (!trimmedName) {
    throw new Error('Nome da categoria não pode estar vazio');
  }

  const categories = await getStoredCategories();
  
  // Verificar se já existe categoria com o mesmo nome
  const exists = categories.some(c => c.name.toLowerCase() === trimmedName.toLowerCase());
  if (exists) {
    throw new Error('Já existe uma categoria com este nome');
  }

  const category: Category = {
    id: generateId(),
    name: trimmedName,
    createdAt: new Date().toISOString(),
  };

  categories.push(category);
  await saveStoredCategories(categories);

  return category;
}

export async function deleteCategory(id: string): Promise<void> {
  const categories = await getStoredCategories();
  const filtered = categories.filter(c => c.id !== id);
  await saveStoredCategories(filtered);
}

export async function updateCategory(id: string, name: string): Promise<Category> {
  const trimmedName = name.trim();
  
  if (!trimmedName) {
    throw new Error('Nome da categoria não pode estar vazio');
  }

  const categories = await getStoredCategories();
  
  // Verificar se já existe outra categoria com o mesmo nome
  const exists = categories.some(c => c.id !== id && c.name.toLowerCase() === trimmedName.toLowerCase());
  if (exists) {
    throw new Error('Já existe uma categoria com este nome');
  }

  const index = categories.findIndex(c => c.id === id);
  
  if (index === -1) {
    throw new Error('Categoria não encontrada');
  }

  const updated = { ...categories[index], name: trimmedName };
  categories[index] = updated;
  await saveStoredCategories(categories);

  return updated;
}

