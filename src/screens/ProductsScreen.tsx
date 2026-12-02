import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useCart, CartProduct } from '../context/CartContext';
import {
  getProducts,
  getProductsByCategory,
  ApiProduct,
} from '../services/productApi';

import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type {
  MainTabParamList,
  RootStackParamList,
} from '../../App';

type Props = CompositeScreenProps<
  NativeStackScreenProps<MainTabParamList, 'Products'>,
  NativeStackScreenProps<RootStackParamList>
>;

type Product = CartProduct & {
  category: string;
  image: string;
  description: string;
};

const CATEGORIES = [
  'Барлығы',
  'Сүт өнімдері',
  'Нан өнімдері',
  'Жеміс-жидек',
  'Көкөністер',
  'Ет пен құс',
  'Балық',
  'Тәттілер',
  'Кофе мен шай',
  'Сусындар',
  'Жұмыртқа',
  'Ірімшік',
  'Мұздатылған өнімдер',
  'Тұрмыстық заттар',
  'Дайын тағамдар',
];

const CATEGORY_API_MAP: Record<string, string> = {
  'Барлығы': 'all',
  'Сүт өнімдері': 'dairies',
  'Нан өнімдері': 'breads',
  'Жеміс-жидек': 'fruits',
  'Көкөністер': 'vegetables',
  'Ет пен құс': 'meats',
  'Балық': 'seafood',
  'Тәттілер': 'snacks',
  'Кофе мен шай': 'coffees',
  'Сусындар': 'beverages',
  'Жұмыртқа': 'eggs',
  'Ірімшік': 'cheeses',
  'Мұздатылған өнімдер': 'frozen-foods',
  'Тұрмыстық заттар': 'groceries',
  'Дайын тағамдар': 'meals',
};

function getKazakhCategory(product: ApiProduct): string {
  const text = (
    product.title +
    ' ' +
    product.description +
    ' ' +
    product.category
  ).toLowerCase();

  if (/cheese|mozzarella|cheddar/.test(text)) {
    return 'Ірімшік';
  }
  if (/milk|yogurt|butter|cream|dair/.test(text)) {
    return 'Сүт өнімдері';
  }
  if (/bread|bakery|croissant|bagel/.test(text)) {
    return 'Нан өнімдері';
  }
  if (/apple|banana|orange|fruit|grape|mango/.test(text)) {
    return 'Жеміс-жидек';
  }
  if (/vegetable|potato|tomato|carrot|cucumber/.test(text)) {
    return 'Көкөністер';
  }
  if (/meat|chicken|beef|pork/.test(text)) {
    return 'Ет пен құс';
  }
  if (/fish|salmon|tuna|shrimp|seafood/.test(text)) {
    return 'Балық';
  }
  if (/chocolate|candy|cake|cookie|sweet|snack/.test(text)) {
    return 'Тәттілер';
  }
  if (/coffee|tea|espresso|cappuccino/.test(text)) {
    return 'Кофе мен шай';
  }
  if (/juice|water|drink|soda|lemonade|beverage/.test(text)) {
    return 'Сусындар';
  }
  if (/egg/.test(text)) {
    return 'Жұмыртқа';
  }
  if (/frozen|dumpling|pizza|ice cream/.test(text)) {
    return 'Мұздатылған өнімдер';
  }
  if (/burger|sandwich|salad|ready meal|meal/.test(text)) {
    return 'Дайын тағамдар';
  }

  return 'Тұрмыстық заттар';
}

function convertProduct(
  item: ApiProduct,
  forcedCategory?: string
): Product {
  return {
    id: item.id,
    name: item.title,
    price: item.price > 100 ? Math.round(item.price) : Math.round(item.price * 500),
    image: item.thumbnail,
    category:
      forcedCategory && forcedCategory !== 'Барлығы'
        ? forcedCategory
        : getKazakhCategory(item),
    description: item.description,
  };
}

export default function ProductsScreen({ navigation, route }: Props) {
  const { addToCart, toggleFavourite, favouriteItems } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    route.params?.selectedCategory || 'Барлығы'
  );
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProducts = async (categoryName = selectedCategory) => {
    try {
      setLoading(true);
      setError('');

      const apiSlug = CATEGORY_API_MAP[categoryName] || 'all';
      const apiProducts =
        apiSlug === 'all'
          ? await getProducts()
          : await getProductsByCategory(apiSlug);

      const convertedProducts = apiProducts.map((item) =>
        convertProduct(item, categoryName)
      );

      setProducts(convertedProducts);
    } catch (err) {
      console.log('API қатесі:', err);
      setError('Тауарларды жүктеу мүмкін болмады.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts(selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    if (route.params?.selectedCategory) {
      setSelectedCategory(route.params.selectedCategory);
    }
  }, [route.params?.selectedCategory]);

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesSearch;
  });

  const handleAddToCart = (product: Product) => {
    addToCart(product);
    Alert.alert('Себет', `${product.name} себетке қосылды`);
  };

  const handleFavourite = (product: Product) => {
    toggleFavourite(product);
  };

  const renderProduct = ({ item }: { item: Product }) => {
    const isFavourite = favouriteItems.some(
      (product) => product.id === item.id
    );

    return (
      <View style={styles.productCard}>
        <TouchableOpacity
          style={styles.heartButton}
          onPress={() => handleFavourite(item)}
        >
          <Ionicons
            name={isFavourite ? 'heart' : 'heart-outline'}
            size={22}
            color={isFavourite ? '#E74C3C' : '#777'}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.productImage}
          onPress={() =>
            navigation.navigate('ProductDetails', {
              product: item,
            })
          }
        >
          <Image
            source={{ uri: item.image }}
            style={styles.apiImage}
            resizeMode="contain"
          />
        </TouchableOpacity>

        <Text style={styles.productName} numberOfLines={2}>
          {item.name}
        </Text>

        <Text style={styles.productDescription} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.bottomRow}>
          <Text style={styles.price}>
            {item.price.toLocaleString('kk-KZ')} ₸
          </Text>

          <TouchableOpacity
            style={styles.addButton}
            onPress={() => handleAddToCart(item)}
          >
            <Ionicons name="add" size={23} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Тауарлар</Text>
        <Text style={styles.headerSubtitle}>Қажетті тауарыңды таңда</Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={21} color="#777" />
        <TextInput
          style={styles.searchInput}
          placeholder="Тауар іздеу..."
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={21} color="#777" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
      >
        {CATEGORIES.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryButton,
              selectedCategory === category && styles.selectedCategory,
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category && styles.selectedCategoryText,
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.resultHeader}>
        <Text style={styles.resultTitle}>{selectedCategory}</Text>
        <Text style={styles.resultCount}>
          {filteredProducts.length} тауар
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#53B175" />
          <Text style={styles.loadingText}>
            API-ден тауарлар жүктелуде...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Ionicons name="cloud-offline-outline" size={45} color="#999" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => loadProducts(selectedCategory)}
          >
            <Text style={styles.retryText}>Қайталап көру</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderProduct}
          numColumns={2}
          columnWrapperStyle={styles.productRow}
          contentContainerStyle={styles.productList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Бұл санатта тауар табылмады
            </Text>
          }
        />
      )}

      <Text style={styles.apiNote}>
        Тауарлар Open Food Facts API арқылы алынады. Бағалар демонстрациялық
        есеппен теңгеге ауыстырылған.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9F8',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#222',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#888',
    marginTop: 5,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    paddingHorizontal: 15,
    height: 48,
    borderRadius: 14,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  categoryScroll: {
    marginTop: 18,
    marginBottom: 15,
    paddingLeft: 20,
    maxHeight: 43,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginRight: 9,
  },
  selectedCategory: {
    backgroundColor: '#53B175',
  },
  categoryText: {
    color: '#555',
    fontSize: 12,
    fontWeight: '600',
  },
  selectedCategoryText: {
    color: '#FFFFFF',
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#222',
  },
  resultCount: {
    color: '#888',
    fontSize: 13,
  },
  productList: {
    paddingHorizontal: 12,
    paddingBottom: 25,
  },
  productRow: {
    justifyContent: 'space-between',
  },
  productCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
    position: 'relative',
  },
  heartButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 2,
    padding: 5,
  },
  productImage: {
    height: 110,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F8F3',
    borderRadius: 12,
    marginBottom: 10,
  },
  apiImage: {
    width: '90%',
    height: '90%',
  },
  productName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#222',
  },
  productDescription: {
    color: '#999',
    fontSize: 11,
    marginTop: 4,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  price: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#222',
  },
  addButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#53B175',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#888',
    fontSize: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  loadingText: {
    color: '#777',
    marginTop: 12,
    fontSize: 14,
  },
  errorText: {
    color: '#777',
    marginTop: 12,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#53B175',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 18,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  apiNote: {
    color: '#999',
    fontSize: 9,
    textAlign: 'center',
    paddingHorizontal: 15,
    paddingBottom: 5,
  },
});
