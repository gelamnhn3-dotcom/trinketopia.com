const state = {
  catalog: null,
  selectedRibbon: '',
  nameText: '',
  selectedFlowers: [],
  pricing: {
    basePrice: 130,
    extraFlowersFee: 0,
    nameFee: 0,
    total: 130
  },
  flowerSelections: {}
};

const $ = (id) => document.getElementById(id);
const pesos = (value) => `₱${Number(value || 0).toFixed(2)}`;

function getPayload() {
  return {
    customization: {
      ribbonColor: state.selectedRibbon,
      nameText: state.nameText,
      selectedFlowers: state.selectedFlowers.map(({ flowerId, color }) => ({ flowerId, color }))
    }
  };
}

async function request(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw data;
  return data;
}

async function loadCatalog() {
  state.catalog = await request('/api/catalog');
  if (!state.catalog.ribbons.some(r=>r.name===state.selectedRibbon && r.stock>0) && state.catalog.ribbons.length) {
    const availableRibbon = state.catalog.ribbons.find((item) => item.stock > 0) || state.catalog.ribbons[0];
    state.selectedRibbon = availableRibbon.name;
  }
  renderRibbonOptions();
  renderFlowerCards();
  renderSummary();
}

function renderRibbonOptions() {
  const wrap = $('ribbonOptions');
  wrap.innerHTML = '';
  $('ribbonStockNote').textContent = 'Ribbon stock updates after each order';

  state.catalog.ribbons.forEach((ribbon) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `ribbon-option ${state.selectedRibbon === ribbon.name ? 'active' : ''}`;
    button.innerHTML = `
      <span class="color-dot" style="background:${ribbon.hex}"></span>
      <span class="option-copy">
        <strong>${ribbon.name}</strong>
        <span>${ribbon.stock} available</span>
      </span>
    `;
    button.disabled = ribbon.stock < 1;
    button.addEventListener('click', () => {
      state.selectedRibbon = ribbon.name;
      renderRibbonOptions();
      renderLiveBouquet();
      updatePricing();
    });
    wrap.appendChild(button);
  });
}

function flowerArt(flower, color) {
  return `<img src="${color.image}" alt="${flower.name} — ${color.name}" loading="lazy">`;
}

function renderFlowerCards() {
  const wrap = $('flowerGrid');
  wrap.innerHTML = '';

  state.catalog.flowers.filter(f => !state.filter || state.filter === "all" || f.type === state.filter).forEach((flower) => {
    if (!state.flowerSelections[flower.id]) {
      state.flowerSelections[flower.id] = flower.colors[0].name;
    }
    const selectedColorName = state.flowerSelections[flower.id];
    const selectedColor = flower.colors.find((item) => item.name === selectedColorName) || flower.colors[0];

    const card = document.createElement('div');
    card.className = 'flower-card';
    card.innerHTML = `
      <div class="flower-art">${flowerArt(flower, selectedColor)}</div>
      <div class="flower-top">
        <div class="flower-meta">
          <h4>${flower.name}</h4>
          <p>${flower.preview}</p>
        </div>
        <span class="badge">${flower.displayType}</span>
      </div>
      <div class="color-swatches"></div>
      <div class="color-caption">
        <span>${selectedColor.name}</span>
        <span>${selectedColor.stock} in stock</span>
      </div>
      <button class="secondary-btn" type="button">Add to bouquet</button>
    `;

    const swatches = card.querySelector('.color-swatches');
    flower.colors.forEach((color) => {
      const swatch = document.createElement('button');
      swatch.type = 'button';
      swatch.className = `color-swatch ${selectedColorName === color.name ? 'active' : ''}`;
      swatch.style.background = color.hex;
      swatch.title = `${color.name} · ${color.stock} available`;
      swatch.disabled = color.stock < 1;
      swatch.addEventListener('click', () => {
        state.flowerSelections[flower.id] = color.name;
        renderFlowerCards();
      });
      swatches.appendChild(swatch);
    });

    const addBtn = card.querySelector('.secondary-btn');
    addBtn.disabled = selectedColor.stock < 1;
    addBtn.addEventListener('click', () => addFlowerToBouquet(flower.id, selectedColor.name));

    wrap.appendChild(card);
  });
}

function getFlowerMeta(flowerId, colorName) {
  const flower = state.catalog.flowers.find((item) => item.id === flowerId);
  const color = flower.colors.find((item) => item.name === colorName);
  return {
    flowerId: flower.id,
    flowerName: flower.name,
    type: flower.type,
    color: color.name,
    hex: color.hex,
    stem: color.stem, image: color.image
  };
}

function addFlowerToBouquet(flowerId, colorName) {
  const available = state.catalog.flowers.find(f=>f.id===flowerId).colors.find(c=>c.name===colorName).stock;
  if(state.selectedFlowers.filter(f=>f.flowerId===flowerId && f.color===colorName).length >= available){showMessage("No more of this color available.", "error"); return;}
  if(state.selectedFlowers.length >= 100) return;
  state.selectedFlowers.push(getFlowerMeta(flowerId, colorName));
  renderSummary();
  updatePricing();
}

function removeFlower(index) {
  state.selectedFlowers.splice(index, 1);
  renderSummary();
  updatePricing();
}

function clearBouquet() {
  state.selectedFlowers = [];
  renderSummary();
  updatePricing();
}

function renderSummary() {
  renderLiveBouquet();
  const list = $('bouquetList');
  const selectedCount = state.selectedFlowers.length;
  const extras = state.selectedFlowers.slice(8);
  const extraSmall = extras.filter((item) => item.type !== 'big').length;
  const extraBig = extras.filter((item) => item.type === 'big').length;

  $('selectedFlowersCount').textContent = String(selectedCount);
  $('extraSmallCount').textContent = String(extraSmall);
  $('extraBigCount').textContent = String(extraBig);

  if (!selectedCount) {
    list.className = 'bouquet-list empty';
    list.innerHTML = 'No flowers selected yet.';
    return;
  }

  list.className = 'bouquet-list';
  list.innerHTML = '';
  state.selectedFlowers.forEach((item, index) => {
    const chip = document.createElement('div');
    chip.className = 'bouquet-chip';
    chip.innerHTML = `
      <img class="chip-flower" src="${item.stem}" alt="">
      <span>${index < 8 ? 'Included' : 'Extra'} · ${item.flowerName} (${item.color})</span>
      <button class="remove-chip" type="button" aria-label="Remove flower">×</button>
    `;
    chip.querySelector('.remove-chip').addEventListener('click', () => removeFlower(index));
    list.appendChild(chip);
  });
}

let quoteVersion=0;
let placingOrder=false;
async function updatePricing() {
  const version=++quoteVersion;
  $("placeOrderBtn").disabled=true;
  state.nameText = $('nameText').value;
  const chargedLetters = state.nameText.replace(/\s+/g, '').length;
  $('nameChargeNote').textContent = `${chargedLetters} letter${chargedLetters === 1 ? '' : 's'} · ${pesos(chargedLetters * 5)} add-on`;

  try {
    const data = await request('/api/orders/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(getPayload())
    });
    if(version!==quoteVersion) return;
    state.pricing = data.pricing;
    $("placeOrderBtn").disabled=placingOrder;
    showMessage('', '');
  } catch (error) {
    if(version!==quoteVersion) return;
    state.pricing = {
      basePrice: 130,
      extraFlowersFee: 0,
      nameFee: chargedLetters * 5,
      total: 130 + chargedLetters * 5
    };
    if (error && error.errors) {
      showMessage(error.errors[0], 'error');
    } else { showMessage(error.error || 'Unable to calculate price. Check the backend.', 'error'); }
    $('extraFlowersFee').textContent='—'; $('nameFee').textContent='—'; $('grandTotal').textContent='—'; return;
  }

  $('extraFlowersFee').textContent = pesos(state.pricing.extraFlowersFee);
  $('nameFee').textContent = pesos(state.pricing.nameFee);
  $('grandTotal').textContent = pesos(state.pricing.total);
}

function showMessage(message, type) {
  const box = $('formMessage');
  if (!message) {
    box.className = 'form-message hidden';
    box.textContent = '';
    return;
  }
  box.className = `form-message ${type}`;
  box.textContent = message;
}

function openConfirmation(order) {
  $('confirmTracking').textContent = order.trackingNumber;
  $('confirmTotal').textContent = pesos(order.pricing.grandTotal);
  $('confirmationModal').classList.remove('hidden');
}

function closeConfirmation() {
  $('confirmationModal').classList.add('hidden');
}

function resetCustomizerAfterOrder() {
  state.selectedFlowers = [];
  state.nameText = '';
  $('nameText').value = '';
  renderSummary();
}

async function placeOrder() {
  if(placingOrder) return;
  placingOrder=true;
  const button = $('placeOrderBtn');
  button.disabled = true;
  button.textContent = 'Placing order...';
  showMessage('', '');

  try {
    const data = await request('/api/orders/place', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(getPayload())
    });

    showMessage(data.message, 'success');
    openConfirmation(data.order);
    resetCustomizerAfterOrder();
    await loadCatalog();
    await updatePricing();
  } catch (error) {
    if (error && error.errors) {
      showMessage(error.errors.join(' '), 'error');
    } else {
      showMessage(error.error || 'Unable to place your order right now.', 'error');
    }
  } finally {
    placingOrder=false;
    await updatePricing();
    button.textContent = 'Proceed to Checkout';
  }
}

function registerEvents() {
  $('nameText').addEventListener('input', () => {renderLiveBouquet(); updatePricing();});
  $('flowerFilters').addEventListener('click', e => {if (!e.target.dataset.filter) return; state.filter=e.target.dataset.filter; for(const b of $('flowerFilters').querySelectorAll('button')) b.classList.toggle('active',b===e.target); renderFlowerCards();});
  $('clearBouquetBtn').addEventListener('click', clearBouquet);
  $('placeOrderBtn').addEventListener('click', placeOrder);
  $('closeModalBtn').addEventListener('click', closeConfirmation);
  $('continueShoppingBtn').addEventListener('click', closeConfirmation);
  $('confirmationModal').addEventListener('click', (event) => {
    if (event.target.id === 'confirmationModal') closeConfirmation();
  });
}

(async function init() {
  registerEvents();
  await loadCatalog();
  await updatePricing();
})();

function renderLiveBouquet(){
 const list=state.selectedFlowers; const ribbon=state.catalog?.ribbons.find(r=>r.name===state.selectedRibbon)?.hex || '#f6bfd3';
 const letters=($('nameText').value.match(/[a-z]/gi)||[]).slice(0,12);
 const sorted=list.map((f,i)=>({f,i})).sort((a,b)=>(a.f.type==='filler'?0:a.f.type==='big'?1:2)-(b.f.type==='filler'?0:b.f.type==='big'?1:2));
 const stems=sorted.map(({f},i)=>{
   const n=sorted.length, col=i%9, row=Math.floor(i/9), spread=Math.min(n-1,8), angle=(col-spread/2)*8;
   const h=f.type==='filler'?160:f.type==='big'?145:128, w=f.type==='big'?88:68;
   const yy=220-h-(row%3)*10;
   return `<image href="${f.stem}" x="${140-w/2}" y="${yy}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet" transform="rotate(${angle} 140 220)"/>`;
 }).join('');
 const beads=letters.map((l,i)=>`<circle cx="244" cy="${71+i*17}" r="9" fill="white" stroke="#d8cbb3"/><text x="244" y="${75+i*17}" font-size="12" text-anchor="middle">${l.toUpperCase()}</text>`).join('');
 const wrap=list.length?`<path d="M123 204 L157 204 L152 258 L128 258Z" fill="#eee9e1" stroke="#c8bda9"/><path d="M140 225 Q87 185 83 217 Q78 243 140 229 Q202 185 197 217 Q202 243 140 229 L174 274 L157 279 L140 235 L123 279 L106 274Z" fill="${ribbon}" stroke="#fff" stroke-width="1.5"/><ellipse cx="140" cy="229" rx="9" ry="11" fill="${ribbon}" stroke="#fff"/>`:'';
 $('liveBouquet').innerHTML=`<svg viewBox="0 0 280 290" role="img" aria-label="Live bouquet with ${list.length} selected charm styles"><defs><linearGradient id="metal"><stop stop-color="#737571"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#858581"/></linearGradient></defs><rect x="124" y="8" width="32" height="48" rx="15" fill="none" stroke="url(#metal)" stroke-width="7"/><circle cx="140" cy="65" r="12" fill="none" stroke="url(#metal)" stroke-width="5"/>${stems}${wrap}${letters.length?'<path d="M150 64 Q244 45 244 71 V265" fill="none" stroke="#aaa28c" stroke-width="2"/>':''}${beads}</svg>`;
}
