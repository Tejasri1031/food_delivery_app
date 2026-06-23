/* ============================================
   FoodFleet — JavaScript
   Cart, Animations, Interactions
   ============================================ */

// ---- Cart State ----
let cart = JSON.parse(localStorage.getItem('foodfleet_cart')) || [];

// ---- DOM References ----
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartItemsContainer = document.getElementById('cartItems');
const cartBadge = document.getElementById('cartBadge');
const cartCountLabel = document.getElementById('cartCountLabel');
const cartSubtotal = document.getElementById('cartSubtotal');
const cartDelivery = document.getElementById('cartDelivery');
const cartTotal = document.getElementById('cartTotal');
const toastContainer = document.getElementById('toastContainer');
const backToTopBtn = document.getElementById('backToTop');
const navbar = document.querySelector('.navbar');
const loadingOverlay = document.getElementById('loadingOverlay');

// ---- Loading Screen ----
window.addEventListener('load', () => {
  setTimeout(() => {
    if (loadingOverlay) {
      loadingOverlay.classList.add('hidden');
    }
  }, 1200);
});

// ---- Navbar Scroll Effect ----
window.addEventListener('scroll', () => {
  if (window.scrollY > 80) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Back to Top visibility
  if (window.scrollY > 500) {
    backToTopBtn.classList.add('visible');
  } else {
    backToTopBtn.classList.remove('visible');
  }
});

// ---- Back to Top ----
backToTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ---- Mobile Menu Toggle ----
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('active');
  // Animate hamburger
  hamburger.classList.toggle('active');
});

// Close mobile menu when a link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('active');
    hamburger.classList.remove('active');
  });
});

// ---- Cart Toggle ----
function openCart() {
  cartSidebar.classList.add('active');
  cartOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartSidebar.classList.remove('active');
  cartOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('cartClose').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// Close cart on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeCart();
    navLinks.classList.remove('active');
  }
});

// ---- Add to Cart ----
function addToCart(id, name, price, image) {
  const existingItem = cart.find(item => item.id === id);

  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({ id, name, price: parseFloat(price), image, qty: 1 });
  }

  saveCart();
  renderCart();
  updateBadge();
  showToast(`${name} added to cart!`);

  // Animate the add button
  const btn = document.querySelector(`[data-id="${id}"]`);
  if (btn) {
    btn.classList.add('added');
    btn.innerHTML = '<i class="fa-solid fa-check"></i> Added';
    setTimeout(() => {
      btn.classList.remove('added');
      btn.innerHTML = '<i class="fa-solid fa-plus"></i> Add';
    }, 1500);
  }

  // Animate cart badge
  cartBadge.classList.add('cart-pop');
  setTimeout(() => cartBadge.classList.remove('cart-pop'), 300);
}

// ---- Remove from Cart ----
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCart();
  updateBadge();
}

// ---- Update Quantity ----
function updateQty(id, delta) {
  const item = cart.find(item => item.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }

  saveCart();
  renderCart();
  updateBadge();
}

// ---- Save Cart to LocalStorage ----
function saveCart() {
  localStorage.setItem('foodfleet_cart', JSON.stringify(cart));
}

// ---- Render Cart ----
function renderCart() {
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <i class="fa-solid fa-cart-shopping"></i>
        <h3>Your cart is empty</h3>
        <p>Add some delicious items to get started!</p>
      </div>
    `;
    cartSubtotal.textContent = '₹0';
    cartDelivery.textContent = '₹0';
    cartTotal.textContent = '₹0';
    cartCountLabel.textContent = '0 items';
    return;
  }

  let html = '';
  let subtotal = 0;

  cart.forEach(item => {
    const itemTotal = item.price * item.qty;
    subtotal += itemTotal;

    html += `
      <div class="cart-item">
        <div class="cart-item-img">
          <img src="${item.image}" alt="${item.name}" />
        </div>
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <span class="cart-item-price">₹${item.price.toFixed(0)} × ${item.qty} = ₹${itemTotal.toFixed(0)}</span>
        </div>
        <div class="cart-item-controls">
          <button class="qty-btn minus" onclick="updateQty('${item.id}', -1)">
            <i class="fa-solid fa-minus"></i>
          </button>
          <span class="cart-item-qty">${item.qty}</span>
          <button class="qty-btn plus" onclick="updateQty('${item.id}', 1)">
            <i class="fa-solid fa-plus"></i>
          </button>
        </div>
        <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    `;
  });

  cartItemsContainer.innerHTML = html;

  const deliveryFee = subtotal >= 299 ? 0 : 49;
  const total = subtotal + deliveryFee;
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  cartSubtotal.textContent = `₹${subtotal.toFixed(0)}`;
  cartDelivery.textContent = deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`;
  cartTotal.textContent = `₹${total.toFixed(0)}`;
  cartCountLabel.textContent = `${totalItems} item${totalItems > 1 ? 's' : ''}`;
}

// ---- Update Badge ----
function updateBadge() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  cartBadge.textContent = totalItems;

  if (totalItems > 0) {
    cartBadge.classList.remove('hidden');
  } else {
    cartBadge.classList.add('hidden');
  }
}

// ---- Toast Notification ----
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${message}`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// ---- Scroll Animations (Intersection Observer) ----
function initScrollAnimations() {
  const animatedElements = document.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right, .scale-in');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        // Add staggered delay
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, index * 100);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  animatedElements.forEach(el => observer.observe(el));
}

// ---- Smooth Scroll for Navigation Links ----
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// ---- Wishlist Toggle ----
document.addEventListener('click', (e) => {
  if (e.target.closest('.dish-wishlist')) {
    const btn = e.target.closest('.dish-wishlist');
    btn.classList.toggle('active');
    const icon = btn.querySelector('i');
    if (btn.classList.contains('active')) {
      icon.className = 'fa-solid fa-heart';
      showToast('Added to wishlist!');
    } else {
      icon.className = 'fa-regular fa-heart';
    }
  }
});

// ---- Checkout ----
function checkout() {
  if (cart.length === 0) {
    showToast('Your cart is empty!');
    return;
  }

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  showToast(`Order placed! ${totalItems} items for ₹${subtotal.toFixed(0)} 🎉`);

  // Clear cart
  cart = [];
  saveCart();
  renderCart();
  updateBadge();

  // Close cart after a short delay
  setTimeout(() => {
    closeCart();
  }, 1500);
}

// ---- Search Functionality ----
const searchInput = document.getElementById('searchInput');
if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    const allCards = document.querySelectorAll('.dish-card, .snack-card');

    allCards.forEach(card => {
      const name = card.querySelector('h3')?.textContent.toLowerCase() || '';
      if (query === '' || name.includes(query)) {
        card.style.display = '';
        card.style.opacity = '1';
        card.style.transform = '';
      } else {
        card.style.opacity = '0';
        card.style.transform = 'scale(0.95)';
        setTimeout(() => {
          if (!name.includes(searchInput.value.toLowerCase().trim())) {
            card.style.display = 'none';
          }
        }, 300);
      }
    });
  });
}

// ---- Initialize ----
document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  updateBadge();
  initScrollAnimations();
});
