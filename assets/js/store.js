const storageKeys = {
  products: 'shop_products',
  categories: 'shop_categories',
  auth: 'shop_auth'
};

const seedCategories = [
  { id: 1, name: 'Laptops' },
  { id: 2, name: 'Phones' },
  { id: 3, name: 'Accessories' }
];

const seedProducts = [
  {
    id: 1,
    categoryId: 1,
    name: 'HP Touch Laptop',
    price: 799.0,
    image: 'assets/images/HP-15-6-Touch-Screen-Laptop-Intel-Core-i3-8GB-Memory-256GB-SSD-Silver-Notebook-PC_435571a0-a644-4f27-9e39-19e6c16f76c0.74549be46a6830f4a58dcf9502abc982.webp',
    createdAt: '2026-03-14T10:00:00Z'
  },
  {
    id: 2,
    categoryId: 3,
    name: 'Creative Poster Print',
    price: 19.99,
    image: 'assets/images/#U0627 #U062a#U062f#U0639 #U0633#U0648#U0621 #U0638#U0646#U0648#U0646 #U0627#U0644#U0622#U062e#U0631#U064a#U0646 #U064a#U063a#U064a#U0631 #U0637#U0628#U064a#U0639#U062a#U0643..jpg',
    createdAt: '2026-03-14T11:00:00Z'
  },
  {
    id: 3,
    categoryId: 2,
    name: 'Phone Mockup Sample',
    price: 499.0,
    image: 'https://via.placeholder.com/800x600?text=Phone+Sample',
    createdAt: '2026-03-14T12:00:00Z'
  }
];

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function readJson(key, fallback) {
  const value = localStorage.getItem(key);
  if (!value) return clone(fallback);

  try {
    return JSON.parse(value);
  } catch (error) {
    return clone(fallback);
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function ensureSeedData() {
  if (!localStorage.getItem(storageKeys.categories)) {
    writeJson(storageKeys.categories, seedCategories);
  }

  if (!localStorage.getItem(storageKeys.products)) {
    writeJson(storageKeys.products, seedProducts);
  }
}

function getCategories() {
  ensureSeedData();
  return readJson(storageKeys.categories, seedCategories);
}

function saveCategories(categories) {
  writeJson(storageKeys.categories, categories);
}

function getProducts() {
  ensureSeedData();
  return readJson(storageKeys.products, seedProducts);
}

function saveProducts(products) {
  writeJson(storageKeys.products, products);
}

function getCategoryName(categoryId) {
  const categories = getCategories();
  const match = categories.find((category) => category.id === Number(categoryId));
  return match ? match.name : 'Unknown';
}

function createId(items) {
  return items.length ? Math.max(...items.map((item) => item.id)) + 1 : 1;
}

function getDashboardStats() {
  const products = getProducts();
  const categories = getCategories();
  const totalValue = products.reduce((sum, product) => sum + Number(product.price || 0), 0);

  return {
    productCount: products.length,
    categoryCount: categories.length,
    totalValue
  };
}

function createProduct(productData) {
  const products = getProducts();
  const newProduct = {
    id: createId(products),
    name: productData.name,
    price: Number(productData.price),
    categoryId: Number(productData.categoryId),
    image: productData.image,
    createdAt: new Date().toISOString()
  };

  products.unshift(newProduct);
  saveProducts(products);
  return newProduct;
}

function updateProduct(productId, productData) {
  const products = getProducts();
  const updatedProducts = products.map((product) => {
    if (product.id !== Number(productId)) return product;

    return {
      ...product,
      name: productData.name,
      price: Number(productData.price),
      categoryId: Number(productData.categoryId),
      image: productData.image
    };
  });

  saveProducts(updatedProducts);
}

function deleteProduct(productId) {
  const products = getProducts().filter((product) => product.id !== Number(productId));
  saveProducts(products);
}

function findProduct(productId) {
  return getProducts().find((product) => product.id === Number(productId));
}

function createCategory(name) {
  const categories = getCategories();
  const cleanName = name.trim();

  if (!cleanName) {
    return { ok: false, message: 'Category name is required.' };
  }

  const exists = categories.some((category) => category.name.toLowerCase() === cleanName.toLowerCase());
  if (exists) {
    return { ok: false, message: 'Category already exists.' };
  }

  const newCategory = { id: createId(categories), name: cleanName };
  categories.push(newCategory);
  saveCategories(categories);
  return { ok: true, category: newCategory };
}

function updateCategory(categoryId, name) {
  const categories = getCategories();
  const cleanName = name.trim();

  if (!cleanName) {
    return { ok: false, message: 'Category name is required.' };
  }

  const exists = categories.some(
    (category) => category.id !== Number(categoryId) && category.name.toLowerCase() === cleanName.toLowerCase()
  );

  if (exists) {
    return { ok: false, message: 'Another category already uses this name.' };
  }

  const updatedCategories = categories.map((category) => {
    if (category.id !== Number(categoryId)) return category;
    return { ...category, name: cleanName };
  });

  saveCategories(updatedCategories);
  return { ok: true };
}

function deleteCategory(categoryId) {
  const products = getProducts();
  const hasProducts = products.some((product) => product.categoryId === Number(categoryId));

  if (hasProducts) {
    return { ok: false, message: 'This category still has products.' };
  }

  const categories = getCategories().filter((category) => category.id !== Number(categoryId));
  saveCategories(categories);
  return { ok: true };
}

function setFlashMessage(message, type = 'success') {
  sessionStorage.setItem('shop_flash', JSON.stringify({ message, type }));
}

function readFlashMessage() {
  const raw = sessionStorage.getItem('shop_flash');
  if (!raw) return null;

  sessionStorage.removeItem('shop_flash');
  try {
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

function login(email, password) {
  if (email === 'admin@example.com' && password === 'admin123') {
    writeJson(storageKeys.auth, { email, isLoggedIn: true });
    return true;
  }

  return false;
}

function logout() {
  localStorage.removeItem(storageKeys.auth);
}

function isLoggedIn() {
  const auth = readJson(storageKeys.auth, { isLoggedIn: false });
  return Boolean(auth.isLoggedIn);
}

function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
  }
}

function resetDemoData() {
  localStorage.removeItem(storageKeys.products);
  localStorage.removeItem(storageKeys.categories);
  sessionStorage.removeItem('shop_flash');
  ensureSeedData();
}

ensureSeedData();
