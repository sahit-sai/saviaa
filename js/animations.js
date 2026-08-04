/* ==========================================================================
   SAVIAA BOUTIQUE - INTERACTION & ANIMATION ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Header Scroll Shrink & Solid Background Trigger
  const header = document.querySelector('.header');
  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 20) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  }

  // 2. Intersection Observer for Smooth Scroll Reveals
  const fadeUpElements = document.querySelectorAll('.fade-up');
  if ('IntersectionObserver' in window && fadeUpElements.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    fadeUpElements.forEach(el => observer.observe(el));
  } else {
    fadeUpElements.forEach(el => el.classList.add('visible'));
  }

  // 3. Drawers (Cart & Wishlist)
  const cartBtn = document.getElementById('open-cart-btn');
  const wishlistBtn = document.getElementById('open-wishlist-btn');
  const closeDrawerBtns = document.querySelectorAll('.close-drawer-btn');
  const overlay = document.getElementById('drawer-overlay');
  const cartDrawer = document.getElementById('cart-drawer');
  const wishlistDrawer = document.getElementById('wishlist-drawer');

  function closeAllDrawers() {
    if (cartDrawer) cartDrawer.classList.remove('active');
    if (wishlistDrawer) wishlistDrawer.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
  }

  if (cartBtn && cartDrawer) {
    cartBtn.addEventListener('click', (e) => {
      e.preventDefault();
      closeAllDrawers();
      cartDrawer.classList.add('active');
      if (overlay) overlay.classList.add('active');
    });
  }

  if (wishlistBtn && wishlistDrawer) {
    wishlistBtn.addEventListener('click', (e) => {
      e.preventDefault();
      closeAllDrawers();
      wishlistDrawer.classList.add('active');
      if (overlay) overlay.classList.add('active');
    });
  }

  closeDrawerBtns.forEach(btn => btn.addEventListener('click', closeAllDrawers));
  if (overlay) overlay.addEventListener('click', closeAllDrawers);

  // 4. Quick View Modal
  const modalOverlay = document.getElementById('modal-overlay');
  const quickViewModal = document.getElementById('quickview-modal');
  const closeModalBtns = document.querySelectorAll('.close-modal-btn');

  function closeModal() {
    if (quickViewModal) quickViewModal.classList.remove('active');
    if (modalOverlay) modalOverlay.classList.remove('active');
  }

  closeModalBtns.forEach(btn => btn.addEventListener('click', closeModal));
  if (modalOverlay) modalOverlay.addEventListener('click', closeModal);

  // 5. Render Cart Items in Drawer dynamically
  function renderCartItems() {
    const cartItemsContainer = document.getElementById('cart-drawer-items');
    const cartSubtotal = document.getElementById('cart-drawer-subtotal');
    
    if (!cartItemsContainer) return;
    
    const cart = window.SaviaaStore.cart;
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div style="text-align: center; padding: 4rem 1rem;">
          <p style="font-family: var(--font-serif); font-size: 1.25rem; font-style: italic;">Your Atelier Bag is currently empty.</p>
          <a href="shop.html" class="btn-secondary" style="margin-top: 1.5rem; font-size: 0.65rem;">Explore Collections</a>
        </div>
      `;
      if (cartSubtotal) cartSubtotal.innerText = '₹0';
      return;
    }

    cartItemsContainer.innerHTML = cart.map(item => `
      <div style="display: flex; gap: 1rem; padding-bottom: 1.25rem; margin-bottom: 1.25rem; border-bottom: 1px solid var(--border-light); align-items: center;">
        <img src="${item.image}" alt="${item.name}" style="width: 70px; height: 90px; object-fit: cover; background: var(--bg-cream);" />
        <div style="flex: 1;">
          <h4 style="font-family: var(--font-serif); font-size: 1.1rem; margin-bottom: 0.25rem;">${item.name}</h4>
          ${item.customOptions ? `<p style="font-size: 0.75rem; color: var(--accent-gold);">${item.customOptions.fabric} | ${item.customOptions.neckline}</p>` : ''}
          <p style="font-size: 0.85rem; font-weight: 600; margin-top: 0.25rem;">${item.formattedPrice || '₹' + item.price.toLocaleString('en-IN')}</p>
        </div>
        <button onclick="window.SaviaaStore.removeFromCart('${item.id}')" style="background: none; border: none; cursor: pointer; color: var(--text-light); font-size: 1.1rem;">&times;</button>
      </div>
    `).join('');

    if (cartSubtotal) {
      cartSubtotal.innerText = '₹' + window.SaviaaStore.getCartTotal().toLocaleString('en-IN');
    }
  }

  // Listen to State Change
  window.addEventListener('saviaaStateChanged', renderCartItems);
  renderCartItems();
});
