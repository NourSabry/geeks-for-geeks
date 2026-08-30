import { getCart, removeFromCart, updateQuantity, getCartTotal, getCartCount } from './store.js';

export function initCart() {
  // Inject Cart HTML into body
  const cartHTML = `
    <div id="cart-drawer" class="cart-drawer">
      <div class="cart-header">
        <h2>Your Cart</h2>
        <button id="close-cart-btn" class="close-cart">&times;</button>
      </div>
      <div id="cart-items" class="cart-items">
        <!-- Cart items will be rendered here -->
      </div>
      <div class="cart-footer">
        <div class="cart-total">
          <span>Total:</span>
          <span id="cart-total-price">$0</span>
        </div>
        <a href="/checkout.html" id="checkout-btn" class="btn btn-primary btn-full">Proceed to Checkout</a>
      </div>
    </div>
    <div id="cart-overlay" class="cart-overlay"></div>
  `;
  document.body.insertAdjacentHTML('beforeend', cartHTML);

  const cartDrawer = document.getElementById('cart-drawer');
  const cartOverlay = document.getElementById('cart-overlay');
  const closeBtn = document.getElementById('close-cart-btn');
  const checkoutBtn = document.getElementById('checkout-btn');

  // Open / Close Logic
  window.openCart = () => {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    renderCart();
  };

  const closeCart = () => {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
  };

  closeBtn.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  // Render logic
  function renderCart() {
    const cart = getCart();
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalPrice = document.getElementById('cart-total-price');
    const cartCountEls = document.querySelectorAll('.cart-count');

    // Update counts globally
    const count = getCartCount();
    cartCountEls.forEach(el => el.textContent = count);

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is currently empty.</p>';
      cartTotalPrice.textContent = '$0';
      checkoutBtn.style.pointerEvents = 'none';
      checkoutBtn.style.opacity = '0.5';
      return;
    }

    checkoutBtn.style.pointerEvents = 'auto';
    checkoutBtn.style.opacity = '1';

    let html = '';
    cart.forEach(item => {
      html += `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" class="cart-item-img">
          <div class="cart-item-details">
            <h4>${item.name}</h4>
            <p class="cart-item-price">$${item.price}</p>
            <div class="cart-item-actions">
              <div class="quantity-controls">
                <button class="qty-btn" onclick="window.updateCartQty('${item.id}', ${item.quantity - 1})">-</button>
                <span class="qty-display">${item.quantity}</span>
                <button class="qty-btn" onclick="window.updateCartQty('${item.id}', ${item.quantity + 1})">+</button>
              </div>
              <button class="remove-item-btn" onclick="window.removeCartItem('${item.id}')">Remove</button>
            </div>
          </div>
        </div>
      `;
    });

    cartItemsContainer.innerHTML = html;
    cartTotalPrice.textContent = '$' + getCartTotal().toLocaleString();
  }

  // Expose methods to window so inline onclick handlers work
  window.updateCartQty = (id, newQty) => {
    updateQuantity(id, newQty);
  };

  window.removeCartItem = (id) => {
    removeFromCart(id);
  };

  // Listen for storage / custom events to sync state across pages
  window.addEventListener('cartUpdated', renderCart);
  
  // Initial render to set counts
  renderCart();
}
