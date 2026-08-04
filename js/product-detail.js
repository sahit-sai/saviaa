/* ==========================================================================
   SAVIAA BOUTIQUE - DYNAMIC PRODUCT DETAIL CONTROLLER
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

  // Parse URL query parameter ?id=...
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id') || 'a-reverie-blouse';

  fetch('data/products.json')
    .then(res => res.json())
    .then(data => {
      const products = data.products;
      let currentProduct = products.find(p => p.id === productId || p.slug === productId);

      if (!currentProduct) {
        currentProduct = products[0];
      }

      renderProductDetail(currentProduct);
      renderRelatedProducts(products.filter(p => p.id !== currentProduct.id).slice(0, 3));
    })
    .catch(err => {
      console.error('Error fetching product JSON:', err);
    });

  let selectedSize = 'S';

  function renderProductDetail(product) {
    document.title = `${product.name} | SAVIAA Boutique`;

    // Elements
    const mainImg = document.getElementById('p-main-img');
    const thumbContainer = document.getElementById('p-thumbnails');
    const categoryEl = document.getElementById('p-category');
    const titleEl = document.getElementById('p-title');
    const priceEl = document.getElementById('p-price');
    const descEl = document.getElementById('p-description');
    const fabricEl = document.getElementById('p-fabric');
    const embroideryEl = document.getElementById('p-embroidery');
    const colorEl = document.getElementById('p-color');
    const sizeContainer = document.getElementById('p-sizes');
    const addToCartBtn = document.getElementById('p-add-cart-btn');
    const customizeLink = document.getElementById('p-customize-link');
    const wishlistBtn = document.getElementById('p-wishlist-btn');

    if (mainImg) mainImg.src = product.images[0];
    if (categoryEl) categoryEl.innerText = product.category.toUpperCase();
    if (titleEl) titleEl.innerText = product.name;
    if (priceEl) priceEl.innerText = product.formattedPrice;
    if (descEl) descEl.innerText = product.description;
    if (fabricEl) fabricEl.innerText = product.fabric || '100% Pure Mulberry Raw Silk';
    if (embroideryEl) embroideryEl.innerText = product.embroidery || 'Hand-stitched Gold Zardosi embroidery';
    if (colorEl) colorEl.innerText = product.color || 'Signature Gold & Silk';

    if (customizeLink) {
      customizeLink.href = `customizer.html?product=${product.id}`;
    }

    // Thumbnails
    if (thumbContainer && product.images) {
      thumbContainer.innerHTML = product.images.map((imgSrc, idx) => `
        <div class="img-wrapper" style="aspect-ratio: 1; cursor: pointer; border: 1px solid ${idx === 0 ? 'var(--accent-gold)' : 'var(--border-light)'};" onclick="switchProductImage('${imgSrc}', this)">
          <img src="${imgSrc}" alt="${product.name} View ${idx + 1}" />
        </div>
      `).join('');
    }

    // Size Selector Pills
    if (sizeContainer) {
      const sizes = product.sizes || ['S', 'M', 'L', 'XL', 'Bespoke'];
      selectedSize = sizes[0];
      sizeContainer.innerHTML = sizes.map((sz, idx) => `
        <button class="size-pill-btn ${idx === 0 ? 'active' : ''}" style="padding: 0.45rem 0.85rem; border: 1px solid var(--border-light); background: ${idx === 0 ? 'var(--bg-cream)' : 'var(--bg-ivory)'}; font-size: 0.75rem; font-weight: 600; cursor: pointer;" onclick="selectProductSize('${sz}', this)">
          ${sz}
        </button>
      `).join('');
    }

    // Add To Cart
    if (addToCartBtn) {
      addToCartBtn.onclick = () => {
        const itemToAdd = {
          ...product,
          selectedSize: selectedSize
        };
        window.SaviaaStore.addToCart(itemToAdd);
      };
    }

    // Wishlist Toggle
    if (wishlistBtn) {
      if (window.SaviaaStore.isInWishlist(product.id)) {
        wishlistBtn.classList.add('active');
      }
      wishlistBtn.onclick = () => {
        window.SaviaaStore.toggleWishlist(product);
        wishlistBtn.classList.toggle('active');
      };
    }
  }

  window.switchProductImage = function(src, element) {
    const mainImg = document.getElementById('p-main-img');
    if (mainImg) mainImg.src = src;

    const allThumbs = document.querySelectorAll('#p-thumbnails .img-wrapper');
    allThumbs.forEach(t => t.style.borderColor = 'var(--border-light)');
    element.style.borderColor = 'var(--accent-gold)';
  };

  window.selectProductSize = function(size, element) {
    selectedSize = size;
    const allPills = document.querySelectorAll('.size-pill-btn');
    allPills.forEach(p => {
      p.classList.remove('active');
      p.style.backgroundColor = 'var(--bg-ivory)';
    });
    element.classList.add('active');
    element.style.backgroundColor = 'var(--bg-cream)';
  };

  function renderRelatedProducts(relatedItems) {
    const container = document.getElementById('related-products-grid');
    if (container) {
      container.innerHTML = relatedItems.map(prod => `
        <div class="product-card fade-up visible">
          <div class="product-card-img img-wrapper">
            <img src="${prod.images[0]}" alt="${prod.name}" />
            ${prod.tag ? `<span class="product-card-badge">${prod.tag}</span>` : ''}
          </div>
          <div class="product-card-content">
            <span class="subheading" style="font-size: 0.65rem; margin-bottom: 0.25rem;">${prod.category}</span>
            <h3 class="product-card-title"><a href="product.html?id=${prod.id}">${prod.name}</a></h3>
            <div class="product-card-meta">
              <span class="product-card-price">${prod.formattedPrice}</span>
              <a href="product.html?id=${prod.id}" class="btn-primary" style="padding: 0.4rem 0.85rem; font-size: 0.65rem;">View Piece</a>
            </div>
          </div>
        </div>
      `).join('');
    }
  }
});
