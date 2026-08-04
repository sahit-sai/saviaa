/* ==========================================================================
   SAVIAA BOUTIQUE - MAIN APPLICATION CONTROLLER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Nav Toggle
  const mobileNavToggle = document.getElementById('mobile-nav-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (mobileNavToggle && navMenu) {
    mobileNavToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      if (navMenu.classList.contains('active')) {
        navMenu.style.display = 'flex';
        navMenu.style.flexDirection = 'column';
        navMenu.style.position = 'absolute';
        navMenu.style.top = '100%';
        navMenu.style.left = '0';
        navMenu.style.width = '100%';
        navMenu.style.background = '#FDFBF7';
        navMenu.style.padding = '2rem';
        navMenu.style.borderBottom = '1px solid var(--border-light)';
        navMenu.style.boxShadow = '0 10px 30px rgba(0,0,0,0.1)';
      } else {
        navMenu.style.display = '';
      }
    });
  }

  // Interactive Hero Fabric Swatch Switcher
  const swatchPills = document.querySelectorAll('.swatch-pill');
  const heroMainImg = document.getElementById('hero-main-img');
  const heroBadgeTitle = document.getElementById('hero-badge-title');

  if (swatchPills.length > 0 && heroMainImg && heroBadgeTitle) {
    swatchPills.forEach(pill => {
      pill.addEventListener('click', () => {
        swatchPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');

        const newImg = pill.getAttribute('data-img');
        const newBadge = pill.getAttribute('data-badge');

        heroMainImg.style.opacity = '0';
        setTimeout(() => {
          if (newImg) heroMainImg.src = newImg;
          if (newBadge) heroBadgeTitle.innerHTML = newBadge;
          heroMainImg.style.opacity = '1';
        }, 200);
      });
    });
  }

  // Load products data if product container exists
  const featuredContainer = document.getElementById('featured-products-grid');
  const shopContainer = document.getElementById('shop-products-grid');

  if (featuredContainer || shopContainer) {
    fetch('data/products.json')
      .then(res => res.json())
      .then(data => {
        const products = data.products;
        
        if (featuredContainer) {
          renderProducts(products.slice(0, 8), featuredContainer);
        }
        
        if (shopContainer) {
          renderProducts(products, shopContainer);
          setupFilters(products, shopContainer);
        }
      })
      .catch(err => {
        console.error('Error loading products JSON:', err);
      });
  }

  function renderProducts(items, container) {
    container.innerHTML = items.map(prod => `
      <div class="product-card fade-up visible">
        <div class="product-card-img img-wrapper">
          <img src="${prod.images[0]}" alt="${prod.name}" />
          ${prod.tag ? `<span class="product-card-badge">${prod.tag}</span>` : ''}
          <button class="product-card-wishlist ${window.SaviaaStore.isInWishlist(prod.id) ? 'active' : ''}" onclick="window.SaviaaStore.toggleWishlist(${JSON.stringify(prod).replace(/"/g, '&quot;')})">
            &hearts;
          </button>
        </div>
        <div class="product-card-content">
          <span class="subheading" style="font-size: 0.65rem; margin-bottom: 0.25rem;">${prod.category}</span>
          <h3 class="product-card-title"><a href="product.html?id=${prod.id}">${prod.name}</a></h3>
          
          <!-- Size Selector Pills -->
          <div style="display: flex; gap: 0.35rem; margin: 0.5rem 0 0.75rem; flex-wrap: wrap;">
            ${(prod.sizes || ['S', 'M', 'L', 'Bespoke']).map((sz, idx) => `
              <span style="font-size: 0.6rem; padding: 0.15rem 0.45rem; border: 1px solid var(--border-light); text-transform: uppercase; background: ${idx === 0 ? 'var(--bg-cream)' : 'transparent'}; font-weight: 500;">${sz}</span>
            `).join('')}
          </div>

          <div class="product-card-meta">
            <span class="product-card-price">${prod.formattedPrice}</span>
            <button class="btn-primary" style="padding: 0.4rem 0.85rem; font-size: 0.65rem;" onclick="window.SaviaaStore.addToCart(${JSON.stringify(prod).replace(/"/g, '&quot;')})">Add To Bag</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  function setupFilters(allProducts, container) {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const cat = btn.dataset.category;
        if (cat === 'all') {
          renderProducts(allProducts, container);
        } else {
          const filtered = allProducts.filter(p => p.category.toLowerCase().includes(cat.toLowerCase()) || p.type.toLowerCase().includes(cat.toLowerCase()));
          renderProducts(filtered, container);
        }
      });
    });
  }

  // Quick View Modal Opener
  window.openQuickView = function(product) {
    const modal = document.getElementById('quickview-modal');
    const overlay = document.getElementById('modal-overlay');
    
    if (modal && overlay) {
      document.getElementById('qv-title').innerText = product.name;
      document.getElementById('qv-price').innerText = product.formattedPrice;
      document.getElementById('qv-category').innerText = product.category;
      document.getElementById('qv-fabric').innerText = product.fabric;
      document.getElementById('qv-embroidery').innerText = product.embroidery;
      document.getElementById('qv-description').innerText = product.description;
      document.getElementById('qv-img').src = product.images[0];
      
      const addBtn = document.getElementById('qv-add-btn');
      if (addBtn) {
        addBtn.onclick = () => {
          window.SaviaaStore.addToCart(product);
          modal.classList.remove('active');
          overlay.classList.remove('active');
        };
      }
      
      modal.classList.add('active');
      overlay.classList.add('active');
    }
  };

  // Appointment Modal Submission Handler
  const appointmentForm = document.getElementById('appointment-form');
  if (appointmentForm) {
    appointmentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(appointmentForm);
      const data = {
        name: formData.get('name'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        boutique: formData.get('boutique'),
        service: formData.get('service'),
        date: formData.get('date'),
        notes: formData.get('notes')
      };
      
      window.SaviaaStore.bookAppointment(data);
      appointmentForm.reset();
    });
  }
});
