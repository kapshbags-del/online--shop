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

type ProductsResponse = {
  products: ApiProduct[];
  total: number;
  skip: number;
  limit: number;
};

const API_URL = 'https://dummyjson.com/products';
const GROCERIES_CATEGORY = 'groceries';

export async function getProducts(): Promise<ApiProduct[]> {
  return getProductsByCategory(GROCERIES_CATEGORY);
}

export async function getAllProducts(): Promise<ApiProduct[]> {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error('Тауарларды жүктеу мүмкін болмады');
  }

  const data: ProductsResponse = await response.json();

  return data.products;
}

export async function getProductsByCategory(
  category: string
): Promise<ApiProduct[]> {
  const response = await fetch(
    `${API_URL}/category/${encodeURIComponent(category)}`
  );

  if (!response.ok) {
    throw new Error('Санатты жүктеу мүмкін болмады');
  }

  const data: ProductsResponse = await response.json();

  return data.products;
}

export async function searchProducts(
  query: string
): Promise<ApiProduct[]> {
  const response = await fetch(
    `${API_URL}/search?q=${encodeURIComponent(query)}`
  );

  if (!response.ok) {
    throw new Error('Іздеу кезінде қате пайда болды');
  }

  const data: ProductsResponse = await response.json();

  return data.products;
}
