export type ApiProduct = {
  id: number;
  title: string;
  description: string;
  price: number;
  thumbnail: string;
  category: string;
  images: string[];
  rating: number;
};

export type GroceryCategory = {
  id: string;
  label: string;
};

export const GROCERY_CATEGORIES: GroceryCategory[] = [
  { id: 'all', label: 'Барлығы' },
  { id: 'dairies', label: 'Сүт өнімдері' },
  { id: 'breads', label: 'Нан өнімдері' },
  { id: 'fruits', label: 'Жеміс-жидектер' },
  { id: 'vegetables', label: 'Көкөністер' },
  { id: 'beverages', label: 'Сусындар' },
  { id: 'snacks', label: 'Тәттілер' },
  { id: 'meats', label: 'Ет өнімдері' },
];

const API_URL =
  'https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&lc=en&page_size=150';

function mapOpenFoodItem(
  item: any,
  index: number,
  fallbackCategory?: string
): ApiProduct {
  const title =
    item.product_name_en ||
    item.product_name ||
    item.generic_name_en ||
    `Grocery Item #${index + 1}`;

  const image =
    item.image_front_small_url ||
    item.image_url ||
    'https://via.placeholder.com/300x300.png?text=Food';

  const rawCategory =
    fallbackCategory ||
    item.categories_tags?.[0]?.replace(/^en:/, '').replace(/-/g, ' ') ||
    'groceries';

  return {
    id: Number(item.code) || index + 1,
    title,
    description: item.brands || item.quantity || 'Fresh grocery product',
    price: 450 + ((index * 170) % 4500),
    thumbnail: image,
    category: rawCategory,
    images: [image],
    rating: Number((4 + (index % 10) * 0.1).toFixed(1)),
  };
}

function parseProducts(data: any, fallbackCategory?: string): ApiProduct[] {
  return (data.products || [])
    .filter(
      (item: any) =>
        (item.product_name_en || item.product_name) &&
        (item.image_front_small_url || item.image_url)
    )
    .map((item: any, index: number) =>
      mapOpenFoodItem(item, index, fallbackCategory)
    );
}

export async function getProducts(): Promise<ApiProduct[]> {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error('Азық-түліктерді жүктеу мүмкін болмады');
  }

  const data = await response.json();
  return parseProducts(data, 'all');
}

export async function getProductsByCategory(
  category: string
): Promise<ApiProduct[]> {
  if (!category || category === 'all') {
    return getProducts();
  }

  const slug = category.toLowerCase().trim().replace(/\s+/g, '-');
  const response = await fetch(
    `https://world.openfoodfacts.org/category/${encodeURIComponent(
      slug
    )}.json?lc=en&page_size=100`
  );

  if (!response.ok) {
    throw new Error('Санатты жүктеу мүмкін болмады');
  }

  const data = await response.json();
  return parseProducts(data, slug);
}

export async function searchProducts(query: string): Promise<ApiProduct[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return getProducts();
  }

  const response = await fetch(
    `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
      trimmed
    )}&search_simple=1&action=process&json=1&lc=en&page_size=50`
  );

  if (!response.ok) {
    throw new Error('Іздеу кезінде қате пайда болды');
  }

  const data = await response.json();
  return parseProducts(data);
}
