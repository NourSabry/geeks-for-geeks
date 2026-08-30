import './style.css';
import { getCart, getCartTotal, clearCart } from './store.js';

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const step1 = document.getElementById('step-1');
  const step2 = document.getElementById('step-2');
  const step3 = document.getElementById('step-3');
  const step4 = document.getElementById('step-4');

  const btnNextStep1 = document.getElementById('btn-next-step1');
  const btnNextStep2 = document.getElementById('btn-next-step2');
  const btnBackStep2 = document.getElementById('btn-back-step2');
  const btnPay = document.getElementById('btn-pay');
  const btnBackStep3 = document.getElementById('btn-back-step3');

  const shippingForm = document.getElementById('shipping-form');

  // Load Cart Data
  const cart = getCart();
  const total = getCartTotal();

  if (cart.length === 0) {
    document.getElementById('checkout-cart-items').innerHTML = '<p>Your cart is empty.</p>';
    btnNextStep1.disabled = true;
    btnNextStep1.style.opacity = '0.5';
  } else {
    let html = '';
    cart.forEach(item => {
      html += `
        <div style="display: flex; gap: 1rem; margin-bottom: 1rem; border-bottom: 1px solid var(--color-neutral); padding-bottom: 1rem;">
          <img src="${item.image}" alt="${item.name}" style="width: 60px; height: 80px; object-fit: cover;">
          <div style="flex: 1;">
            <h4 style="font-family: var(--font-heading); margin-bottom: 0.5rem;">${item.name}</h4>
            <p style="color: var(--color-gray); font-size: 0.9rem;">Qty: ${item.quantity}</p>
          </div>
          <div style="font-weight: 700;">$${item.price * item.quantity}</div>
        </div>
      `;
    });
    document.getElementById('checkout-cart-items').innerHTML = html;
  }

  const formattedTotal = '$' + total.toLocaleString();
  document.getElementById('checkout-total').textContent = formattedTotal;
  document.getElementById('payment-total').textContent = formattedTotal;

  // Navigation Logic
  function showStep(stepEl) {
    [step1, step2, step3, step4].forEach(el => {
      if(el) el.classList.remove('active');
    });
    stepEl.classList.add('active');
  }

  if(btnNextStep1) {
    btnNextStep1.addEventListener('click', () => {
      showStep(step2);
    });
  }

  if(btnBackStep2) {
    btnBackStep2.addEventListener('click', () => {
      showStep(step1);
    });
  }

  if(shippingForm) {
    shippingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Validation
      const name = document.getElementById('shipping-name');
      const email = document.getElementById('shipping-email');
      const address = document.getElementById('shipping-address');
      
      let isValid = true;

      if (!name.value.trim()) {
        document.getElementById('error-name').style.display = 'block';
        isValid = false;
      } else {
        document.getElementById('error-name').style.display = 'none';
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email.value.trim())) {
        document.getElementById('error-email').style.display = 'block';
        isValid = false;
      } else {
        document.getElementById('error-email').style.display = 'none';
      }

      if (!address.value.trim()) {
        document.getElementById('error-address').style.display = 'block';
        isValid = false;
      } else {
        document.getElementById('error-address').style.display = 'none';
      }

      if (isValid) {
        showStep(step3);
      }
    });
  }

  if(btnBackStep3) {
    btnBackStep3.addEventListener('click', () => {
      showStep(step2);
    });
  }

  if(btnPay) {
    btnPay.addEventListener('click', () => {
      btnPay.textContent = 'Processing...';
      btnPay.disabled = true;
      btnPay.style.opacity = '0.7';

      setTimeout(() => {
        // Success
        clearCart();
        showStep(step4);
      }, 1500);
    });
  }

  // Footer Year
  const yearSpan = document.getElementById('year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
});
