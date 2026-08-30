import './style.css';
import { initCart } from './cart.js';
import { products, addToCart } from './store.js';

document.addEventListener('DOMContentLoaded', () => {
  // --- Initialize Cart ---
  initCart();

  // Make addToCart globally accessible for inline handlers
  window.handleAddToCart = (productId) => {
    addToCart(productId);
    window.openCart();
  };

  // --- Mobile Menu Toggle ---
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      mobileBtn.classList.toggle('open');
      mobileMenu.classList.toggle('open');
      document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });

    const mobileLinks = mobileMenu.querySelectorAll('a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileBtn.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // --- Sticky Navigation ---
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  }

  // --- Scroll Animations (Intersection Observer) ---
  const fadeElements = document.querySelectorAll('.fade-in');
  const fadeObserverOptions = { root: null, threshold: 0.15, rootMargin: "0px 0px -50px 0px" };
  const fadeObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, fadeObserverOptions);
  fadeElements.forEach(el => fadeObserver.observe(el));

  // --- Collections Page Logic ---
  const productsGrid = document.getElementById('products-grid');
  const filterBtns = document.querySelectorAll('.filter-btn');

  if (productsGrid) {
    const renderProducts = (category = 'All') => {
      productsGrid.innerHTML = '';
      const filtered = category.toUpperCase() === 'ALL' 
        ? products 
        : products.filter(p => p.category.toUpperCase() === category.toUpperCase());

      if (filtered.length === 0) {
        productsGrid.innerHTML = '<p>No products found.</p>';
        return;
      }

      let html = '';
      filtered.forEach((product, index) => {
        const delay = index % 4; // for animation
        html += `
          <div class="product-card fade-in delay-${delay} visible">
            <div class="product-img-wrapper">
              <img src="${product.image}" alt="${product.name}" class="product-img" />
            </div>
            <p class="product-category">${product.category}</p>
            <h3 class="product-name">${product.name}</h3>
            <p class="product-price">$${product.price}</p>
            <button class="btn btn-primary btn-add-cart" onclick="window.handleAddToCart('${product.id}')">Add to Cart</button>
          </div>
        `;
      });
      productsGrid.innerHTML = html;
    };

    // Initial render
    renderProducts('All');

    // Filter clicks
    filterBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        // Update active class
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        
        // Render
        const category = e.target.textContent.trim();
        renderProducts(category);
      });
    });
  }

  // --- Set Current Year in Footer ---
  const yearSpan = document.getElementById('year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
});
