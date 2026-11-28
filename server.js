const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { URL } = require('url');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_FILE = path.join(__dirname, 'store-data.json');
const ORDERS_FILE = path.join(__dirname, 'orders.json');
const COBOL_EXEC = path.join(__dirname, 'backend', 'order');

const FLOWERS = [
  {
    "id": "blue-bellflower-bouquet",
    "name": "Blue Bellflower Bouquet",
    "type": "big",
    "displayType": "Big Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Blue",
        "hex": "#80b9ef",
        "image": "/assets/blue-bellflower-bouquet-card.png",
        "stem": "/assets/blue-bellflower-bouquet-stem.png"
      },
      {
        "name": "Blush Pink (preview)",
        "hex": "#eea2bc",
        "image": "/assets/blue-bellflower-bouquet-blush-pink.png",
        "stem": "/assets/blue-bellflower-bouquet-blush-pink.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/blue-bellflower-bouquet-lavender.png",
        "stem": "/assets/blue-bellflower-bouquet-lavender.png"
      }
    ]
  },
  {
    "id": "tulip-bouquet",
    "name": "Tulip Bouquet",
    "type": "big",
    "displayType": "Big Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Pastel mix",
        "hex": "#e8b8d4",
        "image": "/assets/tulip-bouquet-card.png",
        "stem": "/assets/tulip-bouquet-stem.png"
      },
      {
        "name": "Blush Pink (preview)",
        "hex": "#eea2bc",
        "image": "/assets/tulip-bouquet-blush-pink.png",
        "stem": "/assets/tulip-bouquet-blush-pink.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/tulip-bouquet-sky-blue.png",
        "stem": "/assets/tulip-bouquet-sky-blue.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/tulip-bouquet-lavender.png",
        "stem": "/assets/tulip-bouquet-lavender.png"
      }
    ]
  },
  {
    "id": "violet-bouquet",
    "name": "Violet Bouquet",
    "type": "small",
    "displayType": "Small Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Violet mix",
        "hex": "#a49de0",
        "image": "/assets/violet-bouquet-card.png",
        "stem": "/assets/violet-bouquet-stem.png"
      },
      {
        "name": "Blush Pink (preview)",
        "hex": "#eea2bc",
        "image": "/assets/violet-bouquet-blush-pink.png",
        "stem": "/assets/violet-bouquet-blush-pink.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/violet-bouquet-sky-blue.png",
        "stem": "/assets/violet-bouquet-sky-blue.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/violet-bouquet-lavender.png",
        "stem": "/assets/violet-bouquet-lavender.png"
      }
    ]
  },
  {
    "id": "purple-flower",
    "name": "Purple Flower",
    "type": "small",
    "displayType": "Small Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Purple",
        "hex": "#a578d5",
        "image": "/assets/purple-flower-card.png",
        "stem": "/assets/purple-flower-stem.png"
      },
      {
        "name": "Blush Pink (preview)",
        "hex": "#eea2bc",
        "image": "/assets/purple-flower-blush-pink.png",
        "stem": "/assets/purple-flower-blush-pink.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/purple-flower-sky-blue.png",
        "stem": "/assets/purple-flower-sky-blue.png"
      }
    ]
  },
  {
    "id": "calla-lily-bouquet",
    "name": "Calla Lily Bouquet",
    "type": "big",
    "displayType": "Big Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Blue & pink",
        "hex": "#e8a8c5",
        "image": "/assets/calla-lily-bouquet-card.png",
        "stem": "/assets/calla-lily-bouquet-stem.png"
      },
      {
        "name": "Blush Pink (preview)",
        "hex": "#eea2bc",
        "image": "/assets/calla-lily-bouquet-blush-pink.png",
        "stem": "/assets/calla-lily-bouquet-blush-pink.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/calla-lily-bouquet-sky-blue.png",
        "stem": "/assets/calla-lily-bouquet-sky-blue.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/calla-lily-bouquet-lavender.png",
        "stem": "/assets/calla-lily-bouquet-lavender.png"
      }
    ]
  },
  {
    "id": "lily-bouquet",
    "name": "Lily Bouquet",
    "type": "big",
    "displayType": "Big Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Pink & lime",
        "hex": "#f2a6c7",
        "image": "/assets/lily-bouquet-card.png",
        "stem": "/assets/lily-bouquet-stem.png"
      },
      {
        "name": "Blush Pink (preview)",
        "hex": "#eea2bc",
        "image": "/assets/lily-bouquet-blush-pink.png",
        "stem": "/assets/lily-bouquet-blush-pink.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/lily-bouquet-sky-blue.png",
        "stem": "/assets/lily-bouquet-sky-blue.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/lily-bouquet-lavender.png",
        "stem": "/assets/lily-bouquet-lavender.png"
      }
    ]
  },
  {
    "id": "bellflower-bouquet",
    "name": "Bellflower Bouquet",
    "type": "big",
    "displayType": "Big Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Lilac & blue",
        "hex": "#b3abed",
        "image": "/assets/bellflower-bouquet-card.png",
        "stem": "/assets/bellflower-bouquet-stem.png"
      },
      {
        "name": "Blush Pink (preview)",
        "hex": "#eea2bc",
        "image": "/assets/bellflower-bouquet-blush-pink.png",
        "stem": "/assets/bellflower-bouquet-blush-pink.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/bellflower-bouquet-sky-blue.png",
        "stem": "/assets/bellflower-bouquet-sky-blue.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/bellflower-bouquet-lavender.png",
        "stem": "/assets/bellflower-bouquet-lavender.png"
      }
    ]
  },
  {
    "id": "calla-lily-pair",
    "name": "Calla Lily Pair",
    "type": "big",
    "displayType": "Big Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Champagne",
        "hex": "#e8c5a5",
        "image": "/assets/calla-lily-pair-card.png",
        "stem": "/assets/calla-lily-pair-stem.png"
      },
      {
        "name": "Blush Pink (preview)",
        "hex": "#eea2bc",
        "image": "/assets/calla-lily-pair-blush-pink.png",
        "stem": "/assets/calla-lily-pair-blush-pink.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/calla-lily-pair-sky-blue.png",
        "stem": "/assets/calla-lily-pair-sky-blue.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/calla-lily-pair-lavender.png",
        "stem": "/assets/calla-lily-pair-lavender.png"
      }
    ]
  },
  {
    "id": "lavender-spray",
    "name": "Lavender Spray",
    "type": "filler",
    "displayType": "Filler",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Purple & yellow",
        "hex": "#ad78d9",
        "image": "/assets/lavender-spray-card.png",
        "stem": "/assets/lavender-spray-stem.png"
      },
      {
        "name": "Blush Pink (preview)",
        "hex": "#eea2bc",
        "image": "/assets/lavender-spray-blush-pink.png",
        "stem": "/assets/lavender-spray-blush-pink.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/lavender-spray-sky-blue.png",
        "stem": "/assets/lavender-spray-sky-blue.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/lavender-spray-lavender.png",
        "stem": "/assets/lavender-spray-lavender.png"
      }
    ]
  },
  {
    "id": "peony-bouquet",
    "name": "Peony Bouquet",
    "type": "big",
    "displayType": "Big Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Pastel mix",
        "hex": "#ed9fda",
        "image": "/assets/peony-bouquet-card.png",
        "stem": "/assets/peony-bouquet-stem.png"
      },
      {
        "name": "Blush Pink (preview)",
        "hex": "#eea2bc",
        "image": "/assets/peony-bouquet-blush-pink.png",
        "stem": "/assets/peony-bouquet-blush-pink.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/peony-bouquet-sky-blue.png",
        "stem": "/assets/peony-bouquet-sky-blue.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/peony-bouquet-lavender.png",
        "stem": "/assets/peony-bouquet-lavender.png"
      }
    ]
  },
  {
    "id": "peony-single",
    "name": "Peony (Single)",
    "type": "big",
    "displayType": "Big Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Blue",
        "hex": "#6fa9ed",
        "image": "/assets/peony-single-card.png",
        "stem": "/assets/peony-single-stem.png"
      },
      {
        "name": "Blush Pink (preview)",
        "hex": "#eea2bc",
        "image": "/assets/peony-single-blush-pink.png",
        "stem": "/assets/peony-single-blush-pink.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/peony-single-lavender.png",
        "stem": "/assets/peony-single-lavender.png"
      }
    ]
  },
  {
    "id": "red-flower",
    "name": "Red Flower",
    "type": "big",
    "displayType": "Big Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Red",
        "hex": "#d83642",
        "image": "/assets/red-flower-card.png",
        "stem": "/assets/red-flower-stem.png"
      },
      {
        "name": "Blush Pink (preview)",
        "hex": "#eea2bc",
        "image": "/assets/red-flower-blush-pink.png",
        "stem": "/assets/red-flower-blush-pink.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/red-flower-sky-blue.png",
        "stem": "/assets/red-flower-sky-blue.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/red-flower-lavender.png",
        "stem": "/assets/red-flower-lavender.png"
      }
    ]
  },
  {
    "id": "lotus",
    "name": "Lotus",
    "type": "big",
    "displayType": "Big Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Pink",
        "hex": "#efa3c9",
        "image": "/assets/lotus-card.png",
        "stem": "/assets/lotus-stem.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/lotus-sky-blue.png",
        "stem": "/assets/lotus-sky-blue.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/lotus-lavender.png",
        "stem": "/assets/lotus-lavender.png"
      }
    ]
  },
  {
    "id": "rose",
    "name": "Rose",
    "type": "small",
    "displayType": "Small Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Ivory",
        "hex": "#f3e4ad",
        "image": "/assets/rose-card.png",
        "stem": "/assets/rose-stem.png"
      },
      {
        "name": "Blush Pink (preview)",
        "hex": "#eea2bc",
        "image": "/assets/rose-blush-pink.png",
        "stem": "/assets/rose-blush-pink.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/rose-sky-blue.png",
        "stem": "/assets/rose-sky-blue.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/rose-lavender.png",
        "stem": "/assets/rose-lavender.png"
      }
    ]
  },
  {
    "id": "sunflower-bouquet",
    "name": "Sunflower Bouquet",
    "type": "small",
    "displayType": "Small Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Yellow",
        "hex": "#eac630",
        "image": "/assets/sunflower-bouquet-card.png",
        "stem": "/assets/sunflower-bouquet-stem.png"
      },
      {
        "name": "Blush Pink (preview)",
        "hex": "#eea2bc",
        "image": "/assets/sunflower-bouquet-blush-pink.png",
        "stem": "/assets/sunflower-bouquet-blush-pink.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/sunflower-bouquet-sky-blue.png",
        "stem": "/assets/sunflower-bouquet-sky-blue.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/sunflower-bouquet-lavender.png",
        "stem": "/assets/sunflower-bouquet-lavender.png"
      }
    ]
  },
  {
    "id": "camellia-single",
    "name": "Camellia (Single)",
    "type": "big",
    "displayType": "Big Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Pink",
        "hex": "#ee97b4",
        "image": "/assets/camellia-single-card.png",
        "stem": "/assets/camellia-single-stem.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/camellia-single-sky-blue.png",
        "stem": "/assets/camellia-single-sky-blue.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/camellia-single-lavender.png",
        "stem": "/assets/camellia-single-lavender.png"
      }
    ]
  },
  {
    "id": "purple-flower-single",
    "name": "Purple Flower (Single)",
    "type": "big",
    "displayType": "Big Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Purple",
        "hex": "#aa6cda",
        "image": "/assets/purple-flower-single-card.png",
        "stem": "/assets/purple-flower-single-stem.png"
      },
      {
        "name": "Blush Pink (preview)",
        "hex": "#eea2bc",
        "image": "/assets/purple-flower-single-blush-pink.png",
        "stem": "/assets/purple-flower-single-blush-pink.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/purple-flower-single-sky-blue.png",
        "stem": "/assets/purple-flower-single-sky-blue.png"
      }
    ]
  },
  {
    "id": "camellia-bouquet",
    "name": "Camellia Bouquet",
    "type": "big",
    "displayType": "Big Flower",
    "preview": "Reference charm style. One selection counts as one catalog unit.",
    "colors": [
      {
        "name": "Pink",
        "hex": "#ef83a9",
        "image": "/assets/camellia-bouquet-card.png",
        "stem": "/assets/camellia-bouquet-stem.png"
      },
      {
        "name": "Sky Blue (preview)",
        "hex": "#83bbed",
        "image": "/assets/camellia-bouquet-sky-blue.png",
        "stem": "/assets/camellia-bouquet-sky-blue.png"
      },
      {
        "name": "Lavender (preview)",
        "hex": "#b599e1",
        "image": "/assets/camellia-bouquet-lavender.png",
        "stem": "/assets/camellia-bouquet-lavender.png"
      }
    ]
  }
];

const RIBBONS = [
  { name: 'Blush Pink', hex: '#f6bfd3' },
  { name: 'Cherry Red', hex: '#b42743' },
  { name: 'Powder Blue', hex: '#bfdcf4' },
  { name: 'Lavender', hex: '#ccb8ff' },
  { name: 'Ivory', hex: '#f7f0df' },
  { name: 'Butter Yellow', hex: '#f6e278' }
];

function slugify(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function initialStoreData() {
  const flowerStock = {};
  FLOWERS.forEach((flower) => {
    flower.colors.forEach((color) => {
      flowerStock[`${flower.id}::${slugify(color.name)}`] = 12;
    });
  });

  const ribbonStock = {};
  RIBBONS.forEach((ribbon) => {
    ribbonStock[ribbon.name] = 25;
  });

  return {
    flowerStock,
    ribbonStock,
    claspStock: 50,
    wrapStock: 50,
    lastOrderNumber: 1000
  };
}

function ensureFiles() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialStoreData(), null, 2));
  }
  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2));
  }
}

ensureFiles();

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2));
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(JSON.stringify(payload));
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
  };

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

function getCatalogWithStock() {
  const store = readJson(DATA_FILE);
  return {
    brand: 'Trinketopia',
    pricing: {
      basePrice: 130,
      includedFlowers: 8,
      namePerLetter: 5,
      extraSmallOrFiller: 10,
      extraBig: 15,
      currency: 'PHP'
    },
    ribbons: RIBBONS.map((ribbon) => ({
      ...ribbon,
      stock: store.ribbonStock[ribbon.name] || 0
    })),
    flowers: FLOWERS.map((flower) => ({
      ...flower,
      colors: flower.colors.map((color) => ({
        ...color,
        stock: store.flowerStock[`${flower.id}::${slugify(color.name)}`] || 0
      }))
    })),
    supplies: {
      claspStock: store.claspStock,
      wrapStock: store.wrapStock
    }
  };
}

function collectBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e7) {
        reject(new Error('Request body too large.'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(new Error('Invalid JSON body.'));
      }
    });
    req.on('error', reject);
  });
}

function sanitizeNameLetters(nameText) {
  return String(nameText || '').replace(/\s+/g, '').length;
}

function normalizeSelectedFlowers(selectedFlowers) {
  if (!Array.isArray(selectedFlowers)) return [];
  const map = new Map(FLOWERS.map((flower) => [flower.id, flower]));
  return selectedFlowers
    .map((item) => {
      if (!item || !item.flowerId || !item.color) return null;
      const flower = map.get(item.flowerId);
      if (!flower) return null;
      const color = flower.colors.find((entry) => entry.name === item.color);
      if (!color) return null;
      return {
        flowerId: flower.id,
        flowerName: flower.name,
        type: flower.type,
        color: color.name,
        hex: color.hex
      };
    })
    .filter(Boolean);
}

function computeBreakdown(customization) {
  const selected = normalizeSelectedFlowers(customization.selectedFlowers);
  const includedFlowers = 8;
  let extraSmallCount = 0;
  let extraBigCount = 0;

  selected.forEach((flower, index) => {
    if (index >= includedFlowers) {
      if (flower.type === 'big') {
        extraBigCount += 1;
      } else {
        extraSmallCount += 1;
      }
    }
  });

  return {
    normalizedFlowers: selected,
    totalFlowers: selected.length,
    includedFlowers,
    extraSmallCount,
    extraBigCount,
    nameLetters: sanitizeNameLetters(customization.nameText),
    nameText: String(customization.nameText || '').trim(),
    ribbonColor: String(customization.ribbonColor || '').trim()
  };
}

function callCobolPricing({ totalFlowers, extraSmallCount, extraBigCount, nameLetters }) {
  if (!fs.existsSync(COBOL_EXEC)) {
    throw new Error('COBOL executable not found. Run npm run build first.');
  }

  const result = spawnSync(
    COBOL_EXEC,
    [String(totalFlowers), String(extraSmallCount), String(extraBigCount), String(nameLetters)],
    { encoding: 'utf8' }
  );

  if (result.error) throw result.error;
  if (result.status !== 0) {
    const errText = (result.stderr || result.stdout || 'COBOL calculation failed.').trim();
    throw new Error(errText);
  }

  const lines = String(result.stdout || '').trim().split(/\r?\n/).filter(Boolean);
  const parsed = {};
  lines.forEach((line) => {
    const [key, ...rest] = line.trim().split(/\s+/);
    parsed[key] = rest.join(' ');
  });

  if (parsed.ERROR) {
    throw new Error(parsed.ERROR.replace(/_/g, ' '));
  }

  return {
    basePrice: Number(parsed.BASE || 0),
    extraFlowersFee: Number(parsed.EXTRA || 0),
    nameFee: Number(parsed.NAME || 0),
    total: Number(parsed.TOTAL || 0)
  };
}

function validateOrder(payload, isPlacingOrder = false) {
  const store = readJson(DATA_FILE);
  const breakdown = computeBreakdown(payload.customization || {});
  const errors = [];

  if (breakdown.totalFlowers < 8) {
    errors.push('Please choose at least 8 flowers for the base bouquet keychain.');
  }

  if (!breakdown.ribbonColor) {
    errors.push('Please choose a ribbon color.');
  }

  const ribbon = RIBBONS.find((entry) => entry.name === breakdown.ribbonColor);
  if (!ribbon) {
    errors.push('Selected ribbon color is invalid.');
  }

  if (!Array.isArray(payload.customization?.selectedFlowers) || payload.customization.selectedFlowers.length !== breakdown.totalFlowers || breakdown.totalFlowers > 100) errors.push("Invalid flower selection (maximum 100). ");
  if (!/^[a-zA-Z ]{0,12}$/.test(breakdown.nameText)) errors.push("Name must contain up to 12 letters and spaces.");
  const requested = {};
  breakdown.normalizedFlowers.forEach((flower) => {
    const key = `${flower.flowerId}::${slugify(flower.color)}`;
    const available = store.flowerStock[key] || 0;
    requested[key] = (requested[key] || 0) + 1;
    if (available < requested[key]) {
      errors.push(`Not enough stock for ${flower.flowerName} (${flower.color}).`);
    }
  });

  if (breakdown.ribbonColor && (store.ribbonStock[breakdown.ribbonColor] || 0) < 1) {
    errors.push(`${breakdown.ribbonColor} ribbon is out of stock.`);
  }

  if (store.claspStock < 1) errors.push('Keychain clasp stock is unavailable.');
  if (store.wrapStock < 1) errors.push('Bouquet wrap stock is unavailable.');

  let pricing = null;
  if (errors.length === 0) {
    pricing = callCobolPricing(breakdown);
  }

  return {
    errors,
    breakdown,
    pricing,
    store
  };
}

function buildOrderResponse(orderRecord) {
  return {
    success: true,
    message: 'Order request saved. Contact Trinketopia to confirm.',
    order: orderRecord
  };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = decodeURIComponent(url.pathname);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  try {
    if (req.method === 'GET' && pathname === '/api/catalog') {
      sendJson(res, 200, getCatalogWithStock());
      return;
    }

    if (req.method === 'POST' && pathname === '/api/orders/calculate') {
      const payload = await collectBody(req);
      const { errors, breakdown, pricing } = validateOrder(payload, false);

      if (errors.length) {
        sendJson(res, 400, { success: false, errors });
        return;
      }

      sendJson(res, 200, {
        success: true,
        customization: breakdown,
        pricing,
        note: 'First 8 flowers are included in the base price of ₱130. Extra flowers added after the first 8 are charged based on type.'
      });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/orders/place') {
      const payload = await collectBody(req);
      const { errors, breakdown, pricing, store } = validateOrder(payload, true);

      if (errors.length) {
        sendJson(res, 400, { success: false, errors });
        return;
      }

      breakdown.normalizedFlowers.forEach((flower) => {
        const key = `${flower.flowerId}::${slugify(flower.color)}`;
        store.flowerStock[key] -= 1;
      });
      store.ribbonStock[breakdown.ribbonColor] -= 1;
      store.claspStock -= 1;
      store.wrapStock -= 1;
      store.lastOrderNumber += 1;

      writeJson(DATA_FILE, store);

      const orders = readJson(ORDERS_FILE);
      const trackingNumber = `TT-${store.lastOrderNumber}-${Date.now().toString().slice(-5)}`;
      const orderRecord = {
        trackingNumber,
        orderNumber: store.lastOrderNumber,
        storeName: 'Trinketopia',
        status: 'Awaiting confirmation',
        placedAt: new Date().toISOString(),
        customization: {
          nameText: breakdown.nameText,
          nameLetters: breakdown.nameLetters,
          ribbonColor: breakdown.ribbonColor,
          selectedFlowers: breakdown.normalizedFlowers,
          totalFlowers: breakdown.totalFlowers,
          extraSmallCount: breakdown.extraSmallCount,
          extraBigCount: breakdown.extraBigCount
        },
        pricing: {
          ...pricing,
          grandTotal: pricing.total
        }
      };

      orders.unshift(orderRecord);
      writeJson(ORDERS_FILE, orders);

      sendJson(res, 200, buildOrderResponse(orderRecord));
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/api/orders/')) {
      const trackingNumber = pathname.split('/').pop();
      const orders = readJson(ORDERS_FILE);
      const order = orders.find((entry) => entry.trackingNumber === trackingNumber);
      if (!order) {
        sendJson(res, 404, { success: false, error: 'Order not found.' });
        return;
      }
      sendJson(res, 200, { success: true, order: { trackingNumber: order.trackingNumber, status: order.status } });
      return;
    }

    let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);
    if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    fs.stat(filePath, (err, stats) => {
      if (!err && stats.isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      sendFile(res, filePath);
    });
  } catch (error) {
    sendJson(res, 500, { success: false, error: error.message || 'Server error.' });
  }
});

server.listen(PORT, () => {
  console.log(`Trinketopia server running on http://localhost:${PORT}`);
});
