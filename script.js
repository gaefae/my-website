// script.js for Pok customiser
(function() {
  const form = document.getElementById('customiser-form');
  const scentSelect = document.getElementById('scent-select');
  const intensitySelect = document.getElementById('intensity-select');
  const materialSelect = document.getElementById('material-select');
  const colorPicker = document.getElementById('color-picker');
  const engravingInput = document.getElementById('engraving-input');
  const fontSizeRange = document.getElementById('font-size');
  const packagingSelect = document.getElementById('packaging-select');
  const inhalerPreview = document.getElementById('inhaler-preview');
  const inhalerLabel = document.getElementById('inhaler-label');
  const priceDisplay = document.getElementById('price-display');
  const saveDesignBtn = document.getElementById('save-design');
  const copyLinkBtn = document.getElementById('copy-link');

  // Pricing constants (in THB)
  const BASE_PRICE = 1500;
  const GIFT_EXTRA = 300;
  const SUBSCRIPTION_EXTRA = 2500;
  const ENGRAVING_EXTRA = 100;
  const CUSTOM_SCENT_EXTRA = 200;

  // Update functions
  function updatePreview() {
    // colour
    const colour = colorPicker.value;
    inhalerPreview.style.backgroundColor = colour;
    // engraving text
    const engraving = engravingInput.value.trim();
    if (engraving.length > 0) {
      inhalerLabel.textContent = engraving;
    } else {
      inhalerLabel.textContent = 'Pok';
    }
    // font size
    inhalerLabel.style.fontSize = fontSizeRange.value + 'px';
  }

  function updatePrice() {
    let price = BASE_PRICE;
    // Packaging
    const packaging = packagingSelect.value;
    if (packaging === 'gift') price += GIFT_EXTRA;
    if (packaging === 'subscription') price += SUBSCRIPTION_EXTRA;
    // Engraving
    const engraving = engravingInput.value.trim();
    if (engraving.length > 0) price += ENGRAVING_EXTRA;
    // Scent
    const scent = scentSelect.value;
    if (scent === 'Custom Blend') price += CUSTOM_SCENT_EXTRA;
    // Display price with thousands separator
    priceDisplay.textContent = price.toLocaleString('en-US') + '\u00A0THB';
  }

  function updateAll() {
    updatePreview();
    updatePrice();
  }

  // Event listeners
  [scentSelect, intensitySelect, materialSelect, colorPicker, engravingInput, fontSizeRange, packagingSelect].forEach(el => {
    el.addEventListener('input', updateAll);
  });

  // Save design to localStorage
  saveDesignBtn?.addEventListener('click', () => {
    const design = collectCurrentDesign();
    // generate a unique key (timestamp)
    const key = 'design_' + Date.now();
    localStorage.setItem(key, JSON.stringify(design));
    alert('Your design has been saved locally. Use copy link to share.');
  });

  // Copy share link
  copyLinkBtn?.addEventListener('click', () => {
    const design = collectCurrentDesign();
    const encoded = btoa(JSON.stringify(design));
    // share link pointing to customize page with design param
    const link = `${window.location.origin}${window.location.pathname}?design=${encoded}`;
    copyToClipboard(link);
    alert('Share link copied to clipboard!');
  });

  function collectCurrentDesign() {
    return {
      scent: scentSelect.value,
      intensity: intensitySelect.value,
      material: materialSelect.value,
      colour: colorPicker.value,
      engraving: engravingInput.value.trim(),
      fontSize: fontSizeRange.value,
      packaging: packagingSelect.value
    };
  }

  function applyDesign(design) {
    if (!design) return;
    if (design.scent) scentSelect.value = design.scent;
    if (design.intensity) intensitySelect.value = design.intensity;
    if (design.material) materialSelect.value = design.material;
    if (design.colour) colorPicker.value = design.colour;
    if (design.engraving !== undefined) engravingInput.value = design.engraving;
    if (design.fontSize) fontSizeRange.value = design.fontSize;
    if (design.packaging) packagingSelect.value = design.packaging;
    updateAll();
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(() => {});
    } else {
      // fallback for older browsers
      const tempInput = document.createElement('textarea');
      tempInput.value = text;
      document.body.appendChild(tempInput);
      tempInput.select();
      try {
        document.execCommand('copy');
      } catch (e) {
        console.warn('Copy failed', e);
      }
      document.body.removeChild(tempInput);
    }
  }

  // Check URL for encoded design
  function loadDesignFromURL() {
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get('design');
    if (encoded) {
      try {
        const json = atob(encoded);
        const design = JSON.parse(json);
        applyDesign(design);
      } catch (e) {
        console.warn('Invalid design data');
      }
    }
  }

  // Initialize
  loadDesignFromURL();
  updateAll();
})();
