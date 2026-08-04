/* ==========================================================================
   SAVIAA BOUTIQUE - CENTRAL STORE & STATE MANAGEMENT
   ========================================================================== */

const SaviaaStore = {
  cart: JSON.parse(localStorage.getItem('saviaa_cart')) || [],
  wishlist: JSON.parse(localStorage.getItem('saviaa_wishlist')) || [],
  appointments: JSON.parse(localStorage.getItem('saviaa_appointments')) || [],
  
  // Cart Actions
  addToCart(product, customOptions = null) {
    const item = {
      id: product.id + (customOptions ? '-' + Date.now() : ''),
      productId: product.id,
      name: product.name,
      price: product.price,
      formattedPrice: product.formattedPrice,
      image: product.images ? product.images[0] : 'assets/saviaa_blouse_collection.png',
      customOptions: customOptions,
      quantity: 1
    };
    
    this.cart.push(item);
    this.saveCart();
    this.showToast(`Added "${product.name}" to your Atelier Bag.`);
    this.updateUI();
  },

  removeFromCart(itemId) {
    this.cart = this.cart.filter(item => item.id !== itemId);
    this.saveCart();
    this.updateUI();
  },

  getCartTotal() {
    return this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  },

  saveCart() {
    localStorage.setItem('saviaa_cart', JSON.stringify(this.cart));
  },

  // Wishlist Actions
  toggleWishlist(product) {
    const index = this.wishlist.findIndex(item => item.id === product.id);
    if (index > -1) {
      this.wishlist.splice(index, 1);
      this.showToast(`Removed "${product.name}" from your Wishlist.`);
    } else {
      this.wishlist.push(product);
      this.showToast(`Saved "${product.name}" to your Wishlist.`);
    }
    this.saveWishlist();
    this.updateUI();
  },

  isInWishlist(productId) {
    return this.wishlist.some(item => item.id === productId);
  },

  saveWishlist() {
    localStorage.setItem('saviaa_wishlist', JSON.stringify(this.wishlist));
  },

  // Appointments
  bookAppointment(data) {
    const appointment = {
      id: 'APT-' + Date.now(),
      ...data,
      createdAt: new Date().toISOString()
    };
    this.appointments.push(appointment);
    localStorage.setItem('saviaa_appointments', JSON.stringify(this.appointments));
    this.showToast(`Private consultation requested for ${data.date}. Our atelier concierge will confirm shortly.`);
  },

  // Toast Notifications
  showToast(message) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.style.cssText = `
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        z-index: 1000;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      `;
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.style.cssText = `
      background: #1C1B1A;
      color: #FDFBF7;
      padding: 1rem 1.5rem;
      border-left: 3px solid #C5A059;
      font-size: 0.85rem;
      letter-spacing: 0.05em;
      box-shadow: 0 10px 30px rgba(0,0,0,0.15);
      opacity: 0;
      transform: translateY(20px);
      transition: opacity 0.3s ease, transform 0.3s ease;
    `;
    toast.innerText = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    }, 10);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(20px)';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },

  // Global UI Counters Update
  updateUI() {
    const cartCountEls = document.querySelectorAll('.cart-count');
    const wishlistCountEls = document.querySelectorAll('.wishlist-count');
    
    cartCountEls.forEach(el => el.innerText = this.cart.length);
    wishlistCountEls.forEach(el => el.innerText = this.wishlist.length);
    
    // Custom Event for Drawers
    window.dispatchEvent(new CustomEvent('saviaaStateChanged'));
  }
};

window.SaviaaStore = SaviaaStore;
