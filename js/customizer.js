/* ==========================================================================
   SAVIAA BOUTIQUE - INTERACTIVE MADE-TO-MEASURE STUDIO ENGINE
   ========================================================================== */

class SaviaaCustomizer {
  constructor() {
    this.currentStep = 1;
    this.unit = 'in'; // 'in' or 'cm'
    this.config = {
      fabric: { name: 'Pure Raw Silk', price: 8500, color: 'Emerald Green' },
      neckline: { name: 'Deep U-Neck Zardozi', price: 4500 },
      sleeve: { name: 'Elbow-Length Heavy Border', price: 3000 },
      measurements: {
        bust: '',
        underbust: '',
        waist: '',
        shoulder: '',
        armhole: '',
        blouseLength: ''
      },
      notes: ''
    };
    
    this.basePrice = 12000;
  }

  init() {
    this.bindEvents();
    this.updatePrice();
    this.updateStepUI();
  }

  bindEvents() {
    // Step Navigation
    document.querySelectorAll('.btn-next-step').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.currentStep < 3) {
          this.currentStep++;
          this.updateStepUI();
        }
      });
    });

    document.querySelectorAll('.btn-prev-step').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.currentStep > 1) {
          this.currentStep--;
          this.updateStepUI();
        }
      });
    });

    // Option Cards Selection
    document.querySelectorAll('.custom-option').forEach(card => {
      card.addEventListener('click', (e) => {
        const group = card.dataset.group;
        const name = card.dataset.name;
        const price = parseInt(card.dataset.price || 0, 10);
        
        document.querySelectorAll(`.custom-option[data-group="${group}"]`).forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');

        if (group === 'fabric') {
          this.config.fabric = { name, price };
        } else if (group === 'neckline') {
          this.config.neckline = { name, price };
        } else if (group === 'sleeve') {
          this.config.sleeve = { name, price };
        }

        this.updatePrice();
      });
    });

    // Unit Toggle
    const unitToggleBtn = document.getElementById('unit-toggle');
    if (unitToggleBtn) {
      unitToggleBtn.addEventListener('click', () => {
        this.unit = this.unit === 'in' ? 'cm' : 'in';
        unitToggleBtn.innerText = `Unit: ${this.unit.toUpperCase()}`;
        document.querySelectorAll('.unit-label').forEach(el => el.innerText = `(${this.unit})`);
      });
    }

    // Input Measurement Sync
    document.querySelectorAll('.measurement-input').forEach(input => {
      input.addEventListener('input', (e) => {
        const field = e.target.name;
        this.config.measurements[field] = e.target.value;
        this.updateSummaryText();
      });
    });

    // Submit Custom Stitching Order
    const submitBtn = document.getElementById('submit-custom-order');
    if (submitBtn) {
      submitBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const customProduct = {
          id: 'custom-blouse-' + Date.now(),
          name: `Custom Made-to-Measure Blouse (${this.config.fabric.name})`,
          price: this.calculateTotal(),
          formattedPrice: '₹' + this.calculateTotal().toLocaleString('en-IN'),
          images: ['assets/saviaa_blouse_collection.png']
        };

        window.SaviaaStore.addToCart(customProduct, {
          fabric: this.config.fabric.name,
          neckline: this.config.neckline.name,
          sleeve: this.config.sleeve.name,
          measurements: { ...this.config.measurements },
          unit: this.unit
        });

        // Open Cart Drawer
        const cartDrawer = document.getElementById('cart-drawer');
        const overlay = document.getElementById('drawer-overlay');
        if (cartDrawer && overlay) {
          cartDrawer.classList.add('active');
          overlay.classList.add('active');
        }
      });
    }
  }

  calculateTotal() {
    return this.basePrice + (this.config.fabric.price || 0) + (this.config.neckline.price || 0) + (this.config.sleeve.price || 0);
  }

  updatePrice() {
    const total = this.calculateTotal();
    const priceEl = document.getElementById('custom-total-price');
    if (priceEl) {
      priceEl.innerText = '₹' + total.toLocaleString('en-IN');
    }
  }

  updateStepUI() {
    document.querySelectorAll('.step-pane').forEach((pane, idx) => {
      pane.style.display = (idx + 1 === this.currentStep) ? 'block' : 'none';
    });

    document.querySelectorAll('.step-indicator').forEach((ind, idx) => {
      if (idx + 1 === this.currentStep) {
        ind.classList.add('active');
      } else {
        ind.classList.remove('active');
      }
    });

    this.updateSummaryText();
  }

  updateSummaryText() {
    const summaryFabric = document.getElementById('summary-fabric');
    const summaryStyle = document.getElementById('summary-style');
    const summaryMeas = document.getElementById('summary-measurements');

    if (summaryFabric) summaryFabric.innerText = `${this.config.fabric.name}`;
    if (summaryStyle) summaryStyle.innerText = `${this.config.neckline.name} | ${this.config.sleeve.name}`;
    if (summaryMeas) {
      const m = this.config.measurements;
      const count = Object.values(m).filter(v => v !== '').length;
      summaryMeas.innerText = count > 0 ? `${count} of 6 measurements provided (${this.unit})` : 'Pending entry';
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('customizer-root')) {
    const customizer = new SaviaaCustomizer();
    customizer.init();
  }
});
