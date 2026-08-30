// store.js
export const products = [
  {
    id: 'p1',
    name: 'The Noir Tote',
    category: 'Luxury Bags',
    price: 3400,
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'p2',
    name: 'Ruby Stilettos',
    category: 'Designer Heels',
    price: 1250,
    image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'p3',
    name: 'Gold Trim Clutch',
    category: 'Limited Editions',
    price: 4800,
    image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'p4',
    name: 'Suede Ankle Boots',
    category: 'Designer Heels',
    price: 1400,
    image: 'https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'p5',
    name: 'Signature Satchel',
    category: 'Luxury Bags',
    price: 2900,
    image: 'https://images.unsplash.com/photo-1584916201218-f4242ceb4809?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'p6',
    name: 'Crystal Evening Pumps',
    category: 'Designer Heels',
    price: 1850,
    image: 'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'p7',
    name: 'Mini Chain Crossbody',
    category: 'Luxury Bags',
    price: 2100,
    image: 'https://images.unsplash.com/photo-1581605405669-fcdf81165afa?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'p8',
    name: 'Python Texture Mules',
    category: 'Limited Editions',
    price: 1600,
    image: 'https://images.unsplash.com/photo-1515347619362-72f3e8278c7c?auto=format&fit=crop&w=600&q=80'
  }
];

export function getCart() {
  const cart = localStorage.getItem('luxury_cart');
  return cart ? JSON.parse(cart) : [];
}

export function saveCart(cart) {
  localStorage.setItem('luxury_cart', JSON.stringify(cart));
  window.dispatchEvent(new Event('cartUpdated'));
}

export function addToCart(productId) {
  const cart = getCart();
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  saveCart(cart);
}

export function removeFromCart(productId) {
  let cart = getCart();
  cart = cart.filter(item => item.id !== productId);
  saveCart(cart);
}

export function updateQuantity(productId, quantity) {
  const cart = getCart();
  const item = cart.find(i => i.id === productId);
  if (item) {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    item.quantity = quantity;
    saveCart(cart);
  }
}

export function getCartTotal() {
  const cart = getCart();
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

export function getCartCount() {
  const cart = getCart();
  return cart.reduce((count, item) => count + item.quantity, 0);
}

export function clearCart() {
  localStorage.removeItem('luxury_cart');
  window.dispatchEvent(new Event('cartUpdated'));
}
