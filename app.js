// Load Motion and Lenis from CDN ESM with graceful offline fallback
let motionApi = null;
let LenisClass = null;

try {
  motionApi = await import("https://cdn.jsdelivr.net/npm/motion@12/+esm");
} catch (err) {
  console.warn(
    "Motion CDN gagal dimuat, menggunakan fallback animasi bawaan:",
    err,
  );
}

try {
  const lenisMod =
    await import("https://cdn.jsdelivr.net/npm/lenis@1.1.18/+esm");
  LenisClass = lenisMod.default || lenisMod.Lenis;
} catch (err) {
  console.warn(
    "Lenis CDN gagal dimuat, menggunakan scroll bawaan browser:",
    err,
  );
}

// Animation helpers powered by Motion (with WAAPI fallback)
function runAnimate(targets, keyframes, options = {}) {
  const list =
    typeof targets === "string"
      ? Array.from(document.querySelectorAll(targets))
      : targets instanceof Element
        ? [targets]
        : Array.from(targets || []);

  if (!list.length) return null;

  if (motionApi && typeof motionApi.animate === "function") {
    return motionApi.animate(list, keyframes, options);
  }

  // Fallback using Web Animations API
  const durationMs = Math.round((options.duration || 0.35) * 1000);
  list.forEach((el, idx) => {
    const delayMs =
      typeof options.delay === "function"
        ? Math.round(options.delay(idx) * 1000)
        : 0;
    const fromTransform = keyframes.y
      ? `translateY(${Array.isArray(keyframes.y) ? keyframes.y[0] : keyframes.y}px)`
      : undefined;
    const toTransform = keyframes.y
      ? `translateY(${Array.isArray(keyframes.y) ? keyframes.y[keyframes.y.length - 1] : 0}px)`
      : undefined;

    const waapiFrames = [
      {
        opacity: Array.isArray(keyframes.opacity) ? keyframes.opacity[0] : 1,
        transform: fromTransform || "none",
      },
      {
        opacity: Array.isArray(keyframes.opacity)
          ? keyframes.opacity[keyframes.opacity.length - 1]
          : 1,
        transform: toTransform || "none",
      },
    ];
    el.animate(waapiFrames, {
      duration: durationMs,
      delay: delayMs,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "both",
    });
  });
  return null;
}

function getStagger(step = 0.05) {
  if (motionApi && typeof motionApi.stagger === "function") {
    return motionApi.stagger(step);
  }
  return (index) => index * step;
}

function bindHover(elements, onEnter, onLeave) {
  const list =
    typeof elements === "string"
      ? Array.from(document.querySelectorAll(elements))
      : Array.from(elements || []);

  list.forEach((el) => {
    if (el.dataset.motionHoverBound === "1") return;
    el.dataset.motionHoverBound = "1";

    if (motionApi && typeof motionApi.hover === "function") {
      motionApi.hover(el, (target) => {
        onEnter(target);
        return () => onLeave(target);
      });
    } else {
      el.addEventListener("mouseenter", () => onEnter(el));
      el.addEventListener("mouseleave", () => onLeave(el));
    }
  });
}

function bindInView(selector, callback) {
  const targets = document.querySelectorAll(selector);
  if (!targets.length) return;

  if (motionApi && typeof motionApi.inView === "function") {
    motionApi.inView(
      selector,
      (element) => {
        callback(element);
      },
      { amount: 0.15 },
    );
  } else {
    targets.forEach((el) => callback(el));
  }
}

// Initialize Lenis Smooth Scroll
let lenisInstance = null;
if (LenisClass) {
  lenisInstance = new LenisClass({
    autoRaf: true,
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
}

// SVG Icon Library (Zero Emojis)
const ICON_LIBRARY = {
  coffee: {
    label: "Kopi Hangat",
    tone: "tone-coffee",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="6" y1="2" y2="4"/><line x1="10" x2="10" y1="2" y2="4"/><line x1="14" x2="14" y1="2" y2="4"/></svg>`,
  },
  iced: {
    label: "Minuman Dingin",
    tone: "tone-cold",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l-2 5"/><path d="M5 7h14l-1.5 13a2 2 0 0 1-2 1.8h-7a2 2 0 0 1-2-1.8Z"/><path d="M6.5 12h11"/></svg>`,
  },
  tea: {
    label: "Teh & Matcha",
    tone: "tone-tea",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
  },
  pastry: {
    label: "Pastry & Kue",
    tone: "tone-pastry",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/><path d="M7 4h.01"/><path d="M12 4h.01"/><path d="M17 4h.01"/></svg>`,
  },
  meal: {
    label: "Makanan Berat",
    tone: "tone-meal",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
  },
  bottle: {
    label: "Kemasan Botol",
    tone: "tone-cold",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2h4"/><path d="M11 2v4l-3 3.5V20a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V9.5L13 6V2"/><path d="M8 14h8"/></svg>`,
  },
};

// Default Ready-to-Use Menu Items (with real coffee & food photos)
const DEFAULT_MENUS = [
  {
    id: "menu-kopi-susu",
    name: "Es Kopi Susu Gula Aren",
    category: "Kopi",
    price: 22000,
    desc: "Espresso arabika dengan susu segar dan sirup gula aren pilihan.",
    icon: "iced",
    image: "images/kopi-susu.avif",
  },
  {
    id: "menu-americano",
    name: "Iced Americano",
    category: "Kopi",
    price: 18000,
    desc: "Double shot espresso disajikan dingin dengan rasa clean dan seimbang.",
    icon: "coffee",
    image: "images/americano.avif",
  },
  {
    id: "menu-cappuccino",
    name: "Hot Cappuccino",
    category: "Kopi",
    price: 24000,
    desc: "Espresso klasik berpadu foam susu lembut bertabur bubuk cokelat.",
    icon: "coffee",
    image: "images/cappuccino.jpg",
  },
  {
    id: "menu-caramel-latte",
    name: "Salted Caramel Latte",
    category: "Kopi",
    price: 26000,
    desc: "Latte creamy dengan sentuhan gurih manis saus karamel buatan rumah.",
    icon: "iced",
    image: "images/caramel-latte.jpg",
  },
  {
    id: "menu-matcha-latte",
    name: "Kyoto Matcha Latte",
    category: "Non-Kopi",
    price: 27000,
    desc: "Bubuk matcha autentik diseduh bersama susu segar dingin.",
    icon: "tea",
    image: "images/matcha-latte.jpg",
  },
  {
    id: "menu-lychee-tea",
    name: "Sparkling Lychee Tea",
    category: "Non-Kopi",
    price: 21000,
    desc: "Teh hitam seduh dingin dengan buah leci utuh dan soda segar.",
    icon: "tea",
    image: "images/lychee-tea.jpg",
  },
  {
    id: "menu-croissant",
    name: "Butter Croissant",
    category: "Pastry & Snack",
    price: 20000,
    desc: "Pastry renyah berlapis mentega Prancis, dipanggang hangat tiap pagi.",
    icon: "pastry",
    image: "images/croissant.jpg",
  },
  {
    id: "menu-burnt-cheesecake",
    name: "Basque Burnt Cheesecake",
    category: "Pastry & Snack",
    price: 32000,
    desc: "Kue keju panggang karamel dengan tekstur lembut di bagian tengah.",
    icon: "pastry",
    image: "images/burnt-cheesecake.jpg",
  },
  {
    id: "menu-kentang-truffle",
    name: "Truffle French Fries",
    category: "Pastry & Snack",
    price: 19000,
    desc: "Kentang goreng renyah dengan aroma minyak truffle dan keju parmesan.",
    icon: "meal",
    image: "images/kentang-goreng.avif",
  },
  {
    id: "menu-nasi-goreng",
    name: "Nasi Goreng Kampung",
    category: "Makanan",
    price: 28000,
    desc: "Nasi goreng bumbu rempah dengan telur mata sapi, acar, dan kerupuk.",
    icon: "meal",
    image: "images/nasi-goreng.jpg",
  },
];

const PRESET_PHOTOS = [
  { label: "Kopi Susu", src: "images/kopi-susu.avif" },
  { label: "Americano", src: "images/americano.avif" },
  { label: "Cappuccino", src: "images/cappuccino.jpg" },
  { label: "Caramel Latte", src: "images/caramel-latte.jpg" },
  { label: "Matcha", src: "images/matcha-latte.jpg" },
  { label: "Lychee Tea", src: "images/lychee-tea.jpg" },
  { label: "Croissant", src: "images/croissant.jpg" },
  { label: "Cheesecake", src: "images/burnt-cheesecake.jpg" },
  { label: "Kentang", src: "images/kentang-goreng.avif" },
  { label: "Nasi Goreng", src: "images/nasi-goreng.jpg" },
];

// Realistic initial completed orders so "Menu Terjual & Harga" is ready out of the box
function createInitialTransactions() {
  const now = Date.now();
  return [
    {
      id: "TRX-001",
      createdAt: new Date(now - 1000 * 60 * 95).toISOString(),
      customer: "Meja 02 - Nadia",
      orderType: "Dine In",
      paymentMethod: "QRIS",
      taxEnabled: true,
      discount: 0,
      cashReceived: 92400,
      change: 0,
      subtotal: 84000,
      taxAmount: 8400,
      total: 92400,
      items: [
        {
          menuId: "menu-kopi-susu",
          name: "Es Kopi Susu Gula Aren",
          category: "Kopi",
          price: 22000,
          qty: 2,
        },
        {
          menuId: "menu-croissant",
          name: "Butter Croissant",
          category: "Pastry & Snack",
          price: 20000,
          qty: 2,
        },
      ],
    },
    {
      id: "TRX-002",
      createdAt: new Date(now - 1000 * 60 * 52).toISOString(),
      customer: "Take Away - Dimas",
      orderType: "Take Away",
      paymentMethod: "Tunai",
      taxEnabled: true,
      discount: 0,
      cashReceived: 100000,
      change: 24100,
      subtotal: 69000,
      taxAmount: 6900,
      total: 75900,
      items: [
        {
          menuId: "menu-matcha-latte",
          name: "Kyoto Matcha Latte",
          category: "Non-Kopi",
          price: 27000,
          qty: 1,
        },
        {
          menuId: "menu-americano",
          name: "Iced Americano",
          category: "Kopi",
          price: 18000,
          qty: 1,
        },
        {
          menuId: "menu-cappuccino",
          name: "Hot Cappuccino",
          category: "Kopi",
          price: 24000,
          qty: 1,
        },
      ],
    },
    {
      id: "TRX-003",
      createdAt: new Date(now - 1000 * 60 * 18).toISOString(),
      customer: "Meja 05 - Bagas",
      orderType: "Dine In",
      paymentMethod: "Debit",
      taxEnabled: true,
      discount: 5000,
      cashReceived: 85200,
      change: 0,
      subtotal: 82000,
      taxAmount: 8200,
      total: 85200,
      items: [
        {
          menuId: "menu-nasi-goreng",
          name: "Nasi Goreng Kampung",
          category: "Makanan",
          price: 28000,
          qty: 1,
        },
        {
          menuId: "menu-burnt-cheesecake",
          name: "Basque Burnt Cheesecake",
          category: "Pastry & Snack",
          price: 32000,
          qty: 1,
        },
        {
          menuId: "menu-kopi-susu",
          name: "Es Kopi Susu Gula Aren",
          category: "Kopi",
          price: 22000,
          qty: 1,
        },
      ],
    },
  ];
}

const STORAGE_KEYS = {
  menus: "kopi_ruang_menus_v1",
  transactions: "kopi_ruang_transactions_v1",
};

// Application State
const state = {
  menus: loadMenusWithImages(),
  transactions: loadStorage(
    STORAGE_KEYS.transactions,
    createInitialTransactions(),
  ),
  cart: [],
  activeCategory: "Semua",
  searchQuery: "",
  sortBy: "default",
  soldSortBy: "qty-desc",
  showZeroSold: false,
  orderType: "Dine In",
  paymentMethod: "Tunai",
  taxEnabled: true,
  discount: 0,
  cashReceived: 0,
  selectedIcon: "coffee",
  selectedPresetImage: "",
  uploadedImageData: "",
  confirmCallback: null,
};

// DOM References
const els = {
  liveClock: document.getElementById("liveClock"),
  navSoldBadge: document.getElementById("navSoldBadge"),
  menuSearchInput: document.getElementById("menuSearchInput"),
  menuSortSelect: document.getElementById("menuSortSelect"),
  categoryTabs: document.getElementById("categoryTabs"),
  menuGrid: document.getElementById("menuGrid"),
  nextTrxCode: document.getElementById("nextTrxCode"),
  customerInput: document.getElementById("customerInput"),
  cartItems: document.getElementById("cartItems"),
  cartTotalQty: document.getElementById("cartTotalQty"),
  cartSubtotal: document.getElementById("cartSubtotal"),
  taxToggle: document.getElementById("taxToggle"),
  cartTax: document.getElementById("cartTax"),
  discountInput: document.getElementById("discountInput"),
  cartGrandTotal: document.getElementById("cartGrandTotal"),
  cashDrawer: document.getElementById("cashDrawer"),
  cashReceivedInput: document.getElementById("cashReceivedInput"),
  cashChangeDisplay: document.getElementById("cashChangeDisplay"),
  btnClearCart: document.getElementById("btnClearCart"),
  btnCheckout: document.getElementById("btnCheckout"),
  kpiRevenue: document.getElementById("kpiRevenue"),
  kpiRevenueNote: document.getElementById("kpiRevenueNote"),
  kpiUnitsSold: document.getElementById("kpiUnitsSold"),
  kpiDistinctSold: document.getElementById("kpiDistinctSold"),
  kpiTransactions: document.getElementById("kpiTransactions"),
  kpiAvgTicket: document.getElementById("kpiAvgTicket"),
  kpiTopMenu: document.getElementById("kpiTopMenu"),
  kpiTopMenuMeta: document.getElementById("kpiTopMenuMeta"),
  showZeroSoldToggle: document.getElementById("showZeroSoldToggle"),
  soldSortSelect: document.getElementById("soldSortSelect"),
  soldTableBody: document.getElementById("soldTableBody"),
  soldTableFoot: document.getElementById("soldTableFoot"),
  historyGrid: document.getElementById("historyGrid"),
  btnOpenAddMenu: document.getElementById("btnOpenAddMenu"),
  btnExportCsv: document.getElementById("btnExportCsv"),
  btnResetSales: document.getElementById("btnResetSales"),
  // Menu Modal
  menuModal: document.getElementById("menuModal"),
  menuModalTitle: document.getElementById("menuModalTitle"),
  menuModalEyebrow: document.getElementById("menuModalEyebrow"),
  menuForm: document.getElementById("menuForm"),
  editMenuId: document.getElementById("editMenuId"),
  menuNameInput: document.getElementById("menuNameInput"),
  menuCategorySelect: document.getElementById("menuCategorySelect"),
  menuPriceInput: document.getElementById("menuPriceInput"),
  menuDescInput: document.getElementById("menuDescInput"),
  iconPicker: document.getElementById("iconPicker"),
  presetPhotoGrid: document.getElementById("presetPhotoGrid"),
  menuImageUrlInput: document.getElementById("menuImageUrlInput"),
  menuImageFileInput: document.getElementById("menuImageFileInput"),
  imagePreviewRow: document.getElementById("imagePreviewRow"),
  menuImagePreview: document.getElementById("menuImagePreview"),
  btnRemoveImage: document.getElementById("btnRemoveImage"),
  btnCloseMenuModal: document.getElementById("btnCloseMenuModal"),
  btnCancelMenuModal: document.getElementById("btnCancelMenuModal"),
  // Receipt Modal
  receiptModal: document.getElementById("receiptModal"),
  receiptContent: document.getElementById("receiptContent"),
  btnCloseReceiptModal: document.getElementById("btnCloseReceiptModal"),
  btnNewOrderAfterReceipt: document.getElementById("btnNewOrderAfterReceipt"),
  btnPrintReceipt: document.getElementById("btnPrintReceipt"),
  // Confirm Modal
  confirmModal: document.getElementById("confirmModal"),
  confirmTitle: document.getElementById("confirmTitle"),
  confirmMessage: document.getElementById("confirmMessage"),
  btnConfirmCancel: document.getElementById("btnConfirmCancel"),
  btnConfirmOk: document.getElementById("btnConfirmOk"),
  toastRegion: document.getElementById("toastRegion"),
};

// Utilities
function loadMenusWithImages() {
  const saved = loadStorage(STORAGE_KEYS.menus, DEFAULT_MENUS);
  const defaultImageById = new Map(DEFAULT_MENUS.map((m) => [m.id, m.image]));
  let migrated = false;
  const result = saved.map((item) => {
    if (!item.image && defaultImageById.has(item.id)) {
      migrated = true;
      return { ...item, image: defaultImageById.get(item.id) };
    }
    return item;
  });
  if (migrated) saveStorage(STORAGE_KEYS.menus, result);
  return result;
}

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("Gagal menyimpan ke localStorage:", err);
  }
}

function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return "Rp " + num.toLocaleString("id-ID");
}

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatDateTime(isoString) {
  const d = new Date(isoString);
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getNextTransactionCode() {
  const maxNum = state.transactions.reduce((max, trx) => {
    const match = String(trx.id).match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `TRX-${String(maxNum + 1).padStart(3, "0")}`;
}

function computeSoldStatsMap() {
  const map = new Map();
  for (const trx of state.transactions) {
    for (const item of trx.items) {
      const prev = map.get(item.menuId) || {
        menuId: item.menuId,
        name: item.name,
        category: item.category,
        price: item.price,
        qty: 0,
        revenue: 0,
      };
      prev.qty += item.qty;
      prev.revenue += item.price * item.qty;
      prev.price = item.price;
      prev.name = item.name;
      prev.category = item.category;
      map.set(item.menuId, prev);
    }
  }
  return map;
}

function getCartTotals() {
  const subtotal = state.cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0,
  );
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const taxAmount = state.taxEnabled ? Math.round(subtotal * 0.1) : 0;
  const maxDiscount = subtotal + taxAmount;
  const discount = Math.min(
    Math.max(0, Number(state.discount) || 0),
    maxDiscount,
  );
  const grandTotal = Math.max(0, subtotal + taxAmount - discount);
  return { subtotal, totalQty, taxAmount, discount, grandTotal };
}

function showToast(message, isError = false) {
  const toast = document.createElement("div");
  toast.className = `toast${isError ? " is-error" : ""}`;
  toast.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      ${
        isError
          ? '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>'
          : '<path d="M20 6 9 17l-5-5"/>'
      }
    </svg>
    <span>${escapeHtml(message)}</span>
  `;
  els.toastRegion.appendChild(toast);
  runAnimate(toast, { opacity: [0, 1], y: [14, 0] }, { duration: 0.25 });

  setTimeout(() => {
    const anim = runAnimate(
      toast,
      { opacity: [1, 0], y: [0, 10] },
      { duration: 0.22 },
    );
    if (anim && anim.finished) {
      anim.finished.then(() => toast.remove()).catch(() => toast.remove());
    } else {
      setTimeout(() => toast.remove(), 220);
    }
  }, 2600);
}

// Clock Update
function updateClock() {
  const now = new Date();
  els.liveClock.textContent = now.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

// Render Category Filter Tabs
function renderCategories() {
  const counts = { Semua: state.menus.length };
  for (const menu of state.menus) {
    counts[menu.category] = (counts[menu.category] || 0) + 1;
  }

  const orderedCats = [
    "Semua",
    "Kopi",
    "Non-Kopi",
    "Pastry & Snack",
    "Makanan",
  ];
  // Include any custom categories if present
  for (const cat of Object.keys(counts)) {
    if (!orderedCats.includes(cat)) orderedCats.push(cat);
  }

  els.categoryTabs.innerHTML = orderedCats
    .filter((cat) => cat === "Semua" || counts[cat] > 0)
    .map((cat) => {
      const active = state.activeCategory === cat ? " is-active" : "";
      return `
        <button type="button" class="cat-pill${active}" data-category="${escapeHtml(cat)}">
          <span>${escapeHtml(cat)}</span>
          <span class="cat-count">${counts[cat] || 0}</span>
        </button>
      `;
    })
    .join("");

  els.categoryTabs.querySelectorAll(".cat-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeCategory = btn.dataset.category;
      renderCategories();
      renderMenuGrid(true);
    });
  });
}

// Render Menu Cards Grid + Motion Entrance & Hover Animations
function renderMenuGrid(animateCards = true) {
  const soldMap = computeSoldStatsMap();
  const query = state.searchQuery.trim().toLowerCase();

  let filtered = state.menus.filter((m) => {
    const matchCat =
      state.activeCategory === "Semua" || m.category === state.activeCategory;
    const matchQuery =
      !query ||
      m.name.toLowerCase().includes(query) ||
      m.category.toLowerCase().includes(query) ||
      (m.desc || "").toLowerCase().includes(query);
    return matchCat && matchQuery;
  });

  if (state.sortBy === "bestseller") {
    filtered.sort(
      (a, b) => (soldMap.get(b.id)?.qty || 0) - (soldMap.get(a.id)?.qty || 0),
    );
  } else if (state.sortBy === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (state.sortBy === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (state.sortBy === "name-asc") {
    filtered.sort((a, b) => a.name.localeCompare(b.name, "id"));
  }

  if (!filtered.length) {
    els.menuGrid.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
        </svg>
        <h3>Menu tidak ditemukan</h3>
        <p>Ubah kata kunci pencarian atau tambahkan menu baru lewat tombol Tambah Menu.</p>
      </div>
    `;
    return;
  }

  els.menuGrid.innerHTML = filtered
    .map((menu) => {
      const soldQty = soldMap.get(menu.id)?.qty || 0;
      const inCartItem = state.cart.find((c) => c.menuId === menu.id);
      const iconMeta = ICON_LIBRARY[menu.icon] || ICON_LIBRARY.coffee;

      const mediaMarkup = menu.image
        ? `<img src="${escapeHtml(menu.image)}" alt="${escapeHtml(menu.name)}" loading="lazy">`
        : `<div class="menu-art-backdrop ${iconMeta.tone}">
             <div class="menu-art-icon">${iconMeta.svg}</div>
           </div>`;

      const actionMarkup = inCartItem
        ? `<div class="card-stepper" data-menu-id="${escapeHtml(menu.id)}">
             <button type="button" class="btn-card-dec" aria-label="Kurangi jumlah">-</button>
             <span>${inCartItem.qty}</span>
             <button type="button" class="btn-card-inc" aria-label="Tambah jumlah">+</button>
           </div>`
        : `<button type="button" class="btn-add-menu" data-add-id="${escapeHtml(menu.id)}">
             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
               <line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/>
             </svg>
             <span>Tambah</span>
           </button>`;

      return `
        <article class="menu-card${inCartItem ? " is-in-cart" : ""}" data-id="${escapeHtml(menu.id)}">
          <div class="menu-card-media">
            ${mediaMarkup}
            <span class="badge-cat">${escapeHtml(menu.category)}</span>
            <span class="badge-sold${soldQty === 0 ? " is-zero" : ""}">Terjual ${soldQty}</span>
          </div>
          <div class="menu-card-body">
            <div class="menu-card-head">
              <h3 class="menu-card-title">${escapeHtml(menu.name)}</h3>
              <div class="menu-card-actions-mini">
                <button type="button" class="mini-icon-btn btn-edit-menu" data-edit-id="${escapeHtml(menu.id)}" title="Edit menu" aria-label="Edit ${escapeHtml(menu.name)}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                </button>
                <button type="button" class="mini-icon-btn is-delete btn-delete-menu" data-delete-id="${escapeHtml(menu.id)}" title="Hapus menu" aria-label="Hapus ${escapeHtml(menu.name)}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                </button>
              </div>
            </div>
            <p class="menu-card-desc">${escapeHtml(menu.desc || "Menu pilihan siap saji.")}</p>
            <div class="menu-card-footer">
              <span class="menu-price">${formatRupiah(menu.price)}</span>
              ${actionMarkup}
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  // Attach card event listeners
  els.menuGrid.querySelectorAll(".btn-add-menu").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(btn.dataset.addId));
  });
  els.menuGrid.querySelectorAll(".btn-card-inc").forEach((btn) => {
    btn.addEventListener("click", () =>
      updateCartQty(btn.closest(".card-stepper").dataset.menuId, 1),
    );
  });
  els.menuGrid.querySelectorAll(".btn-card-dec").forEach((btn) => {
    btn.addEventListener("click", () =>
      updateCartQty(btn.closest(".card-stepper").dataset.menuId, -1),
    );
  });
  els.menuGrid.querySelectorAll(".btn-edit-menu").forEach((btn) => {
    btn.addEventListener("click", () => openEditMenuModal(btn.dataset.editId));
  });
  els.menuGrid.querySelectorAll(".btn-delete-menu").forEach((btn) => {
    btn.addEventListener("click", () =>
      confirmDeleteMenu(btn.dataset.deleteId),
    );
  });

  // Fallback for broken custom image URLs
  els.menuGrid.querySelectorAll(".menu-card-media img").forEach((img) => {
    img.addEventListener("error", () => {
      const cardId = img.closest(".menu-card").dataset.id;
      const menu = state.menus.find((m) => m.id === cardId);
      const iconMeta = ICON_LIBRARY[menu?.icon] || ICON_LIBRARY.coffee;
      const backdrop = document.createElement("div");
      backdrop.className = `menu-art-backdrop ${iconMeta.tone}`;
      backdrop.innerHTML = `<div class="menu-art-icon">${iconMeta.svg}</div>`;
      img.replaceWith(backdrop);
    });
  });

  // Motion: Staggered Card Entrance Animation
  const cards = els.menuGrid.querySelectorAll(".menu-card");
  if (animateCards && cards.length) {
    runAnimate(
      cards,
      { opacity: [0, 1], y: [22, 0], scale: [0.97, 1] },
      {
        delay: getStagger(0.045),
        duration: 0.45,
        ease: [0.22, 1, 0.36, 1],
      },
    );
  }

  // Motion: Card Hover Micro-Interaction
  bindHover(
    cards,
    (el) => {
      runAnimate(
        el,
        { y: -5, scale: 1.015 },
        { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
      );
    },
    (el) => {
      runAnimate(
        el,
        { y: 0, scale: 1 },
        { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
      );
    },
  );
}

// Cart Actions
function addToCart(menuId) {
  const menu = state.menus.find((m) => m.id === menuId);
  if (!menu) return;

  const existing = state.cart.find((c) => c.menuId === menuId);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      menuId: menu.id,
      name: menu.name,
      category: menu.category,
      price: menu.price,
      qty: 1,
    });
  }

  renderMenuGrid(false);
  renderCart();
}

function updateCartQty(menuId, delta) {
  const idx = state.cart.findIndex((c) => c.menuId === menuId);
  if (idx === -1) return;

  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) {
    state.cart.splice(idx, 1);
  }

  renderMenuGrid(false);
  renderCart();
}

function removeFromCart(menuId) {
  state.cart = state.cart.filter((c) => c.menuId !== menuId);
  renderMenuGrid(false);
  renderCart();
}

function renderCart() {
  els.nextTrxCode.textContent = `#${getNextTransactionCode()}`;

  if (!state.cart.length) {
    els.cartItems.innerHTML = `
      <div class="cart-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/>
          <path d="M3 6h18"/>
          <path d="M16 10a4 4 0 0 1-8 0"/>
        </svg>
        <p>Belum ada menu dipilih.<br>Klik tombol Tambah pada kartu menu.</p>
      </div>
    `;
  } else {
    els.cartItems.innerHTML = state.cart
      .map(
        (item) => `
        <div class="cart-item" data-cart-id="${escapeHtml(item.menuId)}">
          <div class="cart-item-top">
            <div>
              <h4 class="cart-item-name">${escapeHtml(item.name)}</h4>
              <span class="cart-item-unit">${formatRupiah(item.price)} / porsi</span>
            </div>
            <button type="button" class="mini-icon-btn is-delete btn-remove-cart" aria-label="Hapus ${escapeHtml(item.name)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>
            </button>
          </div>
          <div class="cart-item-bottom">
            <div class="qty-control">
              <button type="button" class="btn-qty-dec" aria-label="Kurangi">-</button>
              <span>${item.qty}</span>
              <button type="button" class="btn-qty-inc" aria-label="Tambah">+</button>
            </div>
            <strong class="cart-item-sub">${formatRupiah(item.price * item.qty)}</strong>
          </div>
        </div>
      `,
      )
      .join("");

    els.cartItems.querySelectorAll(".btn-qty-dec").forEach((btn) => {
      btn.addEventListener("click", () =>
        updateCartQty(btn.closest(".cart-item").dataset.cartId, -1),
      );
    });
    els.cartItems.querySelectorAll(".btn-qty-inc").forEach((btn) => {
      btn.addEventListener("click", () =>
        updateCartQty(btn.closest(".cart-item").dataset.cartId, 1),
      );
    });
    els.cartItems.querySelectorAll(".btn-remove-cart").forEach((btn) => {
      btn.addEventListener("click", () =>
        removeFromCart(btn.closest(".cart-item").dataset.cartId),
      );
    });
  }

  const { subtotal, totalQty, taxAmount, grandTotal } = getCartTotals();
  els.cartTotalQty.textContent = totalQty;
  els.cartSubtotal.textContent = formatRupiah(subtotal);
  els.cartTax.textContent = formatRupiah(taxAmount);
  els.cartGrandTotal.textContent = formatRupiah(grandTotal);

  // Payment & Cash validation
  const isCash = state.paymentMethod === "Tunai";
  els.cashDrawer.hidden = !isCash;

  if (isCash) {
    const cashVal = Number(els.cashReceivedInput.value) || 0;
    state.cashReceived = cashVal;
    const diff = cashVal - grandTotal;

    if (grandTotal === 0) {
      els.cashChangeDisplay.textContent = "Rp 0";
      els.cashChangeDisplay.className = "";
    } else if (diff < 0) {
      els.cashChangeDisplay.textContent = `Kurang ${formatRupiah(Math.abs(diff))}`;
      els.cashChangeDisplay.className = "is-short";
    } else {
      els.cashChangeDisplay.textContent = formatRupiah(diff);
      els.cashChangeDisplay.className = "is-ok";
    }

    els.btnCheckout.disabled = state.cart.length === 0 || cashVal < grandTotal;
  } else {
    els.btnCheckout.disabled = state.cart.length === 0;
  }
}

// Render Sold Menu Report & KPI Cards
function renderSoldReport() {
  const soldMap = computeSoldStatsMap();

  // Combine sold items with current menus so "Tampilkan menu belum terjual" works cleanly
  const rowsMap = new Map();
  for (const [menuId, stat] of soldMap.entries()) {
    rowsMap.set(menuId, { ...stat });
  }
  for (const menu of state.menus) {
    if (!rowsMap.has(menu.id)) {
      rowsMap.set(menu.id, {
        menuId: menu.id,
        name: menu.name,
        category: menu.category,
        price: menu.price,
        qty: 0,
        revenue: 0,
        icon: menu.icon,
      });
    } else {
      const entry = rowsMap.get(menu.id);
      entry.icon = menu.icon;
      entry.image = menu.image || "";
    }
  }
  for (const menu of state.menus) {
    if (rowsMap.has(menu.id) && !rowsMap.get(menu.id).image && menu.image) {
      rowsMap.get(menu.id).image = menu.image;
    }
  }

  const allStats = Array.from(rowsMap.values());
  const soldOnly = allStats.filter((r) => r.qty > 0);
  const totalMenuRevenue = soldOnly.reduce((sum, r) => sum + r.revenue, 0);
  const totalUnitsSold = soldOnly.reduce((sum, r) => sum + r.qty, 0);
  const totalTransactions = state.transactions.length;
  const totalGrossPaid = state.transactions.reduce(
    (sum, t) => sum + t.total,
    0,
  );

  // Update header badge
  els.navSoldBadge.textContent = totalUnitsSold;

  // Update KPI Cards
  els.kpiRevenue.textContent = formatRupiah(totalMenuRevenue);
  els.kpiRevenueNote.textContent = `Total struk diterima: ${formatRupiah(totalGrossPaid)}`;
  els.kpiUnitsSold.textContent = `${totalUnitsSold} porsi`;
  els.kpiDistinctSold.textContent = `${soldOnly.length} varian menu terjual`;
  els.kpiTransactions.textContent = `${totalTransactions} struk`;
  const avg = totalTransactions
    ? Math.round(totalGrossPaid / totalTransactions)
    : 0;
  els.kpiAvgTicket.textContent = `Rata-rata ${formatRupiah(avg)} / struk`;

  const topSorted = [...soldOnly].sort(
    (a, b) => b.qty - a.qty || b.revenue - a.revenue,
  );
  if (topSorted.length) {
    const top = topSorted[0];
    els.kpiTopMenu.textContent = top.name;
    els.kpiTopMenuMeta.textContent = `${top.qty} terjual · ${formatRupiah(top.revenue)}`;
  } else {
    els.kpiTopMenu.textContent = "-";
    els.kpiTopMenuMeta.textContent = "Belum ada penjualan";
  }

  // Filter & sort table rows
  const displayRows = state.showZeroSold ? allStats : soldOnly;
  if (state.soldSortBy === "qty-desc") {
    displayRows.sort((a, b) => b.qty - a.qty || b.revenue - a.revenue);
  } else if (state.soldSortBy === "revenue-desc") {
    displayRows.sort((a, b) => b.revenue - a.revenue || b.qty - a.qty);
  } else if (state.soldSortBy === "price-desc") {
    displayRows.sort((a, b) => b.price - a.price);
  } else if (state.soldSortBy === "name-asc") {
    displayRows.sort((a, b) => a.name.localeCompare(b.name, "id"));
  }

  if (!displayRows.length) {
    els.soldTableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; padding: 2.2rem; color: var(--ink-muted);">
          Belum ada menu yang terjual. Selesaikan pesanan di kasir untuk melihat data penjualan di sini.
        </td>
      </tr>
    `;
    els.soldTableFoot.innerHTML = "";
    return;
  }

  els.soldTableBody.innerHTML = displayRows
    .map((row, idx) => {
      const iconMeta = ICON_LIBRARY[row.icon] || ICON_LIBRARY.coffee;
      const sharePct =
        totalMenuRevenue > 0
          ? Math.round((row.revenue / totalMenuRevenue) * 100)
          : 0;
      const thumbMarkup = row.image
        ? `<img class="sold-mini-thumb" src="${escapeHtml(row.image)}" alt="${escapeHtml(row.name)}" loading="lazy">`
        : `<span class="sold-mini-badge ${iconMeta.tone}" aria-hidden="true">${iconMeta.svg}</span>`;

      return `
        <tr>
          <td>${idx + 1}</td>
          <td>
            <div class="sold-menu-cell">
              ${thumbMarkup}
              <strong>${escapeHtml(row.name)}</strong>
            </div>
          </td>
          <td><span class="cat-tag">${escapeHtml(row.category)}</span></td>
          <td class="num">${formatRupiah(row.price)}</td>
          <td class="num"><span class="qty-pill${row.qty === 0 ? " is-zero" : ""}">${row.qty}x</span></td>
          <td class="num"><strong>${formatRupiah(row.revenue)}</strong></td>
          <td>
            <div class="share-bar-wrap">
              <div class="share-track"><div class="share-fill" style="width:${sharePct}%"></div></div>
              <span class="share-pct">${sharePct}%</span>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  els.soldTableFoot.innerHTML = `
    <tr>
      <td colspan="4">Total Keseluruhan Menu Terjual</td>
      <td class="num">${totalUnitsSold}x</td>
      <td class="num">${formatRupiah(totalMenuRevenue)}</td>
      <td>100%</td>
    </tr>
  `;
}

// Render Transaction History
function renderHistory() {
  if (!state.transactions.length) {
    els.historyGrid.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/>
        </svg>
        <h3>Belum ada riwayat transaksi</h3>
        <p>Transaksi yang sudah dibayar akan otomatis tercatat di bagian ini.</p>
      </div>
    `;
    return;
  }

  const ordered = [...state.transactions].reverse();
  els.historyGrid.innerHTML = ordered
    .map((trx) => {
      const itemsHtml = trx.items
        .map(
          (it) =>
            `<li><span>${it.qty}x ${escapeHtml(it.name)}</span><span>${formatRupiah(it.price * it.qty)}</span></li>`,
        )
        .join("");

      return `
        <article class="history-card">
          <div class="history-card-top">
            <div>
              <span class="history-code">#${escapeHtml(trx.id)} · ${escapeHtml(trx.orderType)}</span>
              <h3 class="history-customer">${escapeHtml(trx.customer)}</h3>
              <span class="history-time">${formatDateTime(trx.createdAt)}</span>
            </div>
            <span class="history-method">${escapeHtml(trx.paymentMethod)}</span>
          </div>
          <ul class="history-items">${itemsHtml}</ul>
          <div class="history-card-foot">
            <strong class="history-total">${formatRupiah(trx.total)}</strong>
            <button type="button" class="btn btn-outline btn-view-receipt" data-trx-id="${escapeHtml(trx.id)}">Lihat Struk</button>
          </div>
        </article>
      `;
    })
    .join("");

  els.historyGrid.querySelectorAll(".btn-view-receipt").forEach((btn) => {
    btn.addEventListener("click", () => {
      const trx = state.transactions.find((t) => t.id === btn.dataset.trxId);
      if (trx) openReceiptModal(trx);
    });
  });

  bindHover(
    els.historyGrid.querySelectorAll(".history-card"),
    (el) => runAnimate(el, { y: -4, scale: 1.01 }, { duration: 0.2 }),
    (el) => runAnimate(el, { y: 0, scale: 1 }, { duration: 0.2 }),
  );
}

// Checkout Process
function processCheckout() {
  if (!state.cart.length) return;

  const { subtotal, taxAmount, discount, grandTotal } = getCartTotals();
  const isCash = state.paymentMethod === "Tunai";
  const cashReceived = isCash
    ? Number(els.cashReceivedInput.value) || 0
    : grandTotal;

  if (isCash && cashReceived < grandTotal) {
    showToast("Nominal uang tunai masih kurang dari total tagihan.", true);
    return;
  }

  const trx = {
    id: getNextTransactionCode(),
    createdAt: new Date().toISOString(),
    customer: els.customerInput.value.trim() || "Pelanggan Umum",
    orderType: state.orderType,
    paymentMethod: state.paymentMethod,
    taxEnabled: state.taxEnabled,
    discount,
    cashReceived,
    change: isCash ? cashReceived - grandTotal : 0,
    subtotal,
    taxAmount,
    total: grandTotal,
    items: state.cart.map((item) => ({ ...item })),
  };

  state.transactions.push(trx);
  saveStorage(STORAGE_KEYS.transactions, state.transactions);

  // Reset cart & inputs
  state.cart = [];
  state.discount = 0;
  els.discountInput.value = "0";
  els.customerInput.value = "";
  els.cashReceivedInput.value = "";

  renderMenuGrid(false);
  renderCart();
  renderSoldReport();
  renderHistory();
  openReceiptModal(trx);
  showToast(`Transaksi #${trx.id} berhasil disimpan.`);
}

// Modals Control (pause Lenis when open)
function openModal(backdrop) {
  backdrop.classList.add("is-open");
  backdrop.setAttribute("aria-hidden", "false");
  if (lenisInstance) lenisInstance.stop();
  const dialog = backdrop.querySelector(".modal-dialog");
  if (dialog) {
    runAnimate(
      dialog,
      { opacity: [0, 1], y: [18, 0], scale: [0.97, 1] },
      { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
    );
  }
}

function closeModal(backdrop) {
  backdrop.classList.remove("is-open");
  backdrop.setAttribute("aria-hidden", "true");
  const anyOpen = document.querySelector(".modal-backdrop.is-open");
  if (!anyOpen && lenisInstance) lenisInstance.start();
}

// Add / Edit Menu Modal
function renderIconPicker() {
  els.iconPicker.innerHTML = Object.entries(ICON_LIBRARY)
    .map(([key, meta]) => {
      const selected = state.selectedIcon === key ? " is-selected" : "";
      return `
        <button type="button" class="icon-choice${selected}" data-icon-key="${key}">
          ${meta.svg}
          <span>${meta.label}</span>
        </button>
      `;
    })
    .join("");

  els.iconPicker.querySelectorAll(".icon-choice").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedIcon = btn.dataset.iconKey;
      renderIconPicker();
    });
  });
}

function renderPresetPhotoGrid() {
  els.presetPhotoGrid.innerHTML = PRESET_PHOTOS.map((photo) => {
    const selected =
      state.selectedPresetImage === photo.src ? " is-selected" : "";
    return `
      <button type="button" class="preset-photo-btn${selected}" data-preset-src="${escapeHtml(photo.src)}">
        <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.label)}" loading="lazy">
        <span>${escapeHtml(photo.label)}</span>
      </button>
    `;
  }).join("");

  els.presetPhotoGrid.querySelectorAll(".preset-photo-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const src = btn.dataset.presetSrc;
      state.selectedPresetImage = state.selectedPresetImage === src ? "" : src;
      state.uploadedImageData = "";
      els.menuImageUrlInput.value = "";
      els.menuImageFileInput.value = "";
      updateImagePreview(state.selectedPresetImage);
      renderPresetPhotoGrid();
    });
  });
}

function updateImagePreview(src) {
  if (src) {
    els.menuImagePreview.src = src;
    els.imagePreviewRow.hidden = false;
  } else {
    els.menuImagePreview.removeAttribute("src");
    els.imagePreviewRow.hidden = true;
  }
}

function openAddMenuModal() {
  els.menuModalEyebrow.textContent = "Katalog Kafe";
  els.menuModalTitle.textContent = "Tambah Menu Baru";
  els.editMenuId.value = "";
  els.menuForm.reset();
  els.menuCategorySelect.value = "Kopi";
  state.selectedIcon = "coffee";
  state.selectedPresetImage = "";
  state.uploadedImageData = "";
  updateImagePreview("");
  renderIconPicker();
  renderPresetPhotoGrid();
  openModal(els.menuModal);
  setTimeout(() => els.menuNameInput.focus(), 60);
}

function openEditMenuModal(menuId) {
  const menu = state.menus.find((m) => m.id === menuId);
  if (!menu) return;

  els.menuModalEyebrow.textContent = "Perbarui Menu";
  els.menuModalTitle.textContent = "Edit Detail Menu";
  els.editMenuId.value = menu.id;
  els.menuNameInput.value = menu.name;
  els.menuCategorySelect.value = menu.category;
  els.menuPriceInput.value = menu.price;
  els.menuDescInput.value = menu.desc || "";
  state.selectedIcon = menu.icon || "coffee";

  const isPreset = PRESET_PHOTOS.some((p) => p.src === menu.image);
  if (menu.image && menu.image.startsWith("data:")) {
    state.uploadedImageData = menu.image;
    state.selectedPresetImage = "";
    els.menuImageUrlInput.value = "";
    updateImagePreview(menu.image);
  } else if (isPreset) {
    state.uploadedImageData = "";
    state.selectedPresetImage = menu.image;
    els.menuImageUrlInput.value = "";
    updateImagePreview(menu.image);
  } else {
    state.uploadedImageData = "";
    state.selectedPresetImage = "";
    els.menuImageUrlInput.value = menu.image || "";
    updateImagePreview(menu.image || "");
  }

  renderIconPicker();
  renderPresetPhotoGrid();
  openModal(els.menuModal);
}

function handleSaveMenu(event) {
  event.preventDefault();
  const name = els.menuNameInput.value.trim();
  const category = els.menuCategorySelect.value;
  const price = Math.round(Number(els.menuPriceInput.value) || 0);
  const desc = els.menuDescInput.value.trim();
  const imageUrl = els.menuImageUrlInput.value.trim();
  const finalImage =
    state.uploadedImageData || imageUrl || state.selectedPresetImage;

  if (!name || price < 500) {
    showToast("Nama menu dan harga minimal Rp 500 wajib diisi.", true);
    return;
  }

  const editId = els.editMenuId.value;
  if (editId) {
    const idx = state.menus.findIndex((m) => m.id === editId);
    if (idx !== -1) {
      state.menus[idx] = {
        ...state.menus[idx],
        name,
        category,
        price,
        desc,
        icon: state.selectedIcon,
        image: finalImage,
      };
      // Sync cart item if it is currently in cart
      const cartItem = state.cart.find((c) => c.menuId === editId);
      if (cartItem) {
        cartItem.name = name;
        cartItem.category = category;
        cartItem.price = price;
      }
      showToast(`Menu "${name}" berhasil diperbarui.`);
    }
  } else {
    const newMenu = {
      id:
        "menu-" +
        Date.now().toString(36) +
        "-" +
        Math.random().toString(36).slice(2, 6),
      name,
      category,
      price,
      desc,
      icon: state.selectedIcon,
      image: finalImage,
    };
    state.menus.unshift(newMenu);
    state.activeCategory = "Semua";
    showToast(`Menu baru "${name}" ditambahkan ke daftar kasir.`);
  }

  saveStorage(STORAGE_KEYS.menus, state.menus);
  closeModal(els.menuModal);
  renderCategories();
  renderMenuGrid(true);
  renderCart();
  renderSoldReport();
}

function confirmDeleteMenu(menuId) {
  const menu = state.menus.find((m) => m.id === menuId);
  if (!menu) return;

  openConfirmModal(
    "Hapus Menu",
    `Yakin ingin menghapus "${menu.name}" dari daftar menu kasir? Riwayat penjualan sebelumnya tetap aman tersimpan.`,
    () => {
      state.menus = state.menus.filter((m) => m.id !== menuId);
      state.cart = state.cart.filter((c) => c.menuId !== menuId);
      saveStorage(STORAGE_KEYS.menus, state.menus);
      renderCategories();
      renderMenuGrid(true);
      renderCart();
      renderSoldReport();
      showToast(`Menu "${menu.name}" telah dihapus.`);
    },
  );
}

// Receipt Modal
function openReceiptModal(trx) {
  const linesHtml = trx.items
    .map(
      (item) => `
      <div>
        <div class="receipt-line">
          <span>${escapeHtml(item.name)}</span>
          <strong>${formatRupiah(item.price * item.qty)}</strong>
        </div>
        <div class="receipt-line-sub">${item.qty} x ${formatRupiah(item.price)}</div>
      </div>
    `,
    )
    .join("");

  els.receiptContent.innerHTML = `
    <div class="receipt-head">
      <h3>KOPI KALCER</h3>
      <p>Jl. Bligo, Ngluwar Magelang</p>
      <p>Kasir Shift Aktif</p>
    </div>
    <div class="receipt-meta">
      <div class="receipt-meta-row"><span>No. Struk</span><strong>#${escapeHtml(trx.id)}</strong></div>
      <div class="receipt-meta-row"><span>Tanggal</span><span>${formatDateTime(trx.createdAt)}</span></div>
      <div class="receipt-meta-row"><span>Pelanggan</span><span>${escapeHtml(trx.customer)}</span></div>
      <div class="receipt-meta-row"><span>Layanan</span><span>${escapeHtml(trx.orderType)} · ${escapeHtml(trx.paymentMethod)}</span></div>
    </div>
    <div class="receipt-lines">${linesHtml}</div>
    <div class="receipt-totals">
      <div class="receipt-sum-row"><span>Subtotal</span><span>${formatRupiah(trx.subtotal)}</span></div>
      ${trx.taxEnabled ? `<div class="receipt-sum-row"><span>Pajak (10%)</span><span>${formatRupiah(trx.taxAmount)}</span></div>` : ""}
      ${trx.discount > 0 ? `<div class="receipt-sum-row"><span>Diskon</span><span>-${formatRupiah(trx.discount)}</span></div>` : ""}
      <div class="receipt-sum-row receipt-grand"><span>TOTAL</span><span>${formatRupiah(trx.total)}</span></div>
      <div class="receipt-sum-row"><span>Bayar (${escapeHtml(trx.paymentMethod)})</span><span>${formatRupiah(trx.cashReceived)}</span></div>
      <div class="receipt-sum-row"><span>Kembalian</span><span>${formatRupiah(trx.change)}</span></div>
    </div>
    <p class="receipt-thanks">Terima kasih atas kunjungan Anda.<br>Selamat menikmati sajian kami.</p>
  `;

  openModal(els.receiptModal);
}

// Confirm Modal
function openConfirmModal(title, message, onConfirm) {
  els.confirmTitle.textContent = title;
  els.confirmMessage.textContent = message;
  state.confirmCallback = onConfirm;
  openModal(els.confirmModal);
}

// Export Sold Menu CSV
function exportSoldCsv() {
  const soldMap = computeSoldStatsMap();
  const rows = Array.from(soldMap.values()).sort((a, b) => b.qty - a.qty);
  if (!rows.length) {
    showToast("Belum ada data menu terjual untuk diekspor.", true);
    return;
  }

  const header = [
    "No",
    "Nama Menu",
    "Kategori",
    "Harga Satuan (Rp)",
    "Jumlah Terjual",
    "Total Pendapatan (Rp)",
  ];
  const csvLines = [header.join(",")];

  rows.forEach((row, index) => {
    const safeName = `"${String(row.name).replaceAll('"', '""')}"`;
    const safeCat = `"${String(row.category).replaceAll('"', '""')}"`;
    csvLines.push(
      [index + 1, safeName, safeCat, row.price, row.qty, row.revenue].join(","),
    );
  });

  const blob = new Blob(["\uFEFF" + csvLines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `laporan-menu-terjual-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("Laporan CSV menu terjual berhasil diunduh.");
}

// Setup Lenis Anchor Navigation & Scroll Sync
function setupSmoothNavigation() {
  const navButtons = document.querySelectorAll("[data-scroll-target]");
  navButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const targetSelector = btn.dataset.scrollTarget;
      const targetEl = document.querySelector(targetSelector);
      if (!targetEl) return;
      e.preventDefault();

      if (lenisInstance) {
        lenisInstance.scrollTo(targetEl, { offset: -86 });
      } else {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  const sections = [
    { id: "#kasir-section", el: document.getElementById("kasir-section") },
    { id: "#terjual-section", el: document.getElementById("terjual-section") },
    { id: "#riwayat-section", el: document.getElementById("riwayat-section") },
  ];

  const updateActiveNav = () => {
    const scrollPos = window.scrollY + 140;
    let current = "#kasir-section";
    for (const sec of sections) {
      if (sec.el && sec.el.offsetTop <= scrollPos) {
        current = sec.id;
      }
    }
    document.querySelectorAll(".topnav .nav-pill").forEach((pill) => {
      pill.classList.toggle("is-active", pill.dataset.scrollTarget === current);
    });
  };

  if (lenisInstance) {
    lenisInstance.on("scroll", updateActiveNav);
  } else {
    window.addEventListener("scroll", updateActiveNav, { passive: true });
  }
}

// Event Listeners Binding
function bindEvents() {
  // Search & Sort
  els.menuSearchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderMenuGrid(true);
  });

  els.menuSortSelect.addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderMenuGrid(true);
  });

  // Order Type
  document.querySelectorAll(".type-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.orderType = btn.dataset.orderType;
      document
        .querySelectorAll(".type-btn")
        .forEach((b) => b.classList.toggle("is-active", b === btn));
    });
  });

  // Clear Cart
  els.btnClearCart.addEventListener("click", () => {
    if (!state.cart.length) return;
    state.cart = [];
    renderMenuGrid(false);
    renderCart();
    showToast("Pesanan aktif dikosongkan.");
  });

  // Tax & Discount
  els.taxToggle.addEventListener("change", (e) => {
    state.taxEnabled = e.target.checked;
    renderCart();
  });

  els.discountInput.addEventListener("input", (e) => {
    state.discount = Math.max(0, Number(e.target.value) || 0);
    renderCart();
  });

  // Payment Methods
  document.querySelectorAll(".pay-method").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.paymentMethod = btn.dataset.method;
      document
        .querySelectorAll(".pay-method")
        .forEach((b) => b.classList.toggle("is-active", b === btn));
      renderCart();
    });
  });

  // Cash Input & Quick Chips
  els.cashReceivedInput.addEventListener("input", () => renderCart());

  document.querySelectorAll(".chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const { grandTotal } = getCartTotals();
      const val =
        btn.dataset.cash === "exact" ? grandTotal : Number(btn.dataset.cash);
      els.cashReceivedInput.value = val;
      renderCart();
    });
  });

  // Checkout
  els.btnCheckout.addEventListener("click", processCheckout);

  // Sold Report Controls
  els.showZeroSoldToggle.addEventListener("change", (e) => {
    state.showZeroSold = e.target.checked;
    renderSoldReport();
  });

  els.soldSortSelect.addEventListener("change", (e) => {
    state.soldSortBy = e.target.value;
    renderSoldReport();
  });

  els.btnExportCsv.addEventListener("click", exportSoldCsv);

  // Reset Sales
  els.btnResetSales.addEventListener("click", () => {
    openConfirmModal(
      "Reset Data Penjualan",
      "Semua riwayat transaksi dan hitungan menu terjual akan dihapus menjadi nol. Daftar menu tetap tersimpan.",
      () => {
        state.transactions = [];
        saveStorage(STORAGE_KEYS.transactions, state.transactions);
        renderMenuGrid(false);
        renderCart();
        renderSoldReport();
        renderHistory();
        showToast("Data penjualan berhasil direset.");
      },
    );
  });

  // Add Menu Modal
  els.btnOpenAddMenu.addEventListener("click", openAddMenuModal);
  els.btnCloseMenuModal.addEventListener("click", () =>
    closeModal(els.menuModal),
  );
  els.btnCancelMenuModal.addEventListener("click", () =>
    closeModal(els.menuModal),
  );
  els.menuForm.addEventListener("submit", handleSaveMenu);

  els.menuImageUrlInput.addEventListener("input", (e) => {
    state.uploadedImageData = "";
    state.selectedPresetImage = "";
    renderPresetPhotoGrid();
    updateImagePreview(e.target.value.trim());
  });

  els.menuImageFileInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.uploadedImageData = String(reader.result || "");
      state.selectedPresetImage = "";
      els.menuImageUrlInput.value = "";
      renderPresetPhotoGrid();
      updateImagePreview(state.uploadedImageData);
    };
    reader.readAsDataURL(file);
  });

  els.btnRemoveImage.addEventListener("click", () => {
    state.uploadedImageData = "";
    state.selectedPresetImage = "";
    els.menuImageUrlInput.value = "";
    els.menuImageFileInput.value = "";
    renderPresetPhotoGrid();
    updateImagePreview("");
  });

  // Receipt Modal
  els.btnCloseReceiptModal.addEventListener("click", () =>
    closeModal(els.receiptModal),
  );
  els.btnNewOrderAfterReceipt.addEventListener("click", () =>
    closeModal(els.receiptModal),
  );
  els.btnPrintReceipt.addEventListener("click", () => window.print());

  // Confirm Modal
  els.btnConfirmCancel.addEventListener("click", () => {
    state.confirmCallback = null;
    closeModal(els.confirmModal);
  });
  els.btnConfirmOk.addEventListener("click", () => {
    const cb = state.confirmCallback;
    state.confirmCallback = null;
    closeModal(els.confirmModal);
    if (typeof cb === "function") cb();
  });

  // Close modals on backdrop click or Escape key
  [els.menuModal, els.receiptModal, els.confirmModal].forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      [els.menuModal, els.receiptModal, els.confirmModal].forEach(
        (backdrop) => {
          if (backdrop.classList.contains("is-open")) closeModal(backdrop);
        },
      );
    }
  });
}

// Initialize App
function init() {
  updateClock();
  setInterval(updateClock, 1000);

  renderCategories();
  renderMenuGrid(true);
  renderCart();
  renderSoldReport();
  renderHistory();
  setupSmoothNavigation();
  bindEvents();

  // Motion: KPI cards entrance & hover
  bindInView("#kpiGrid", (grid) => {
    const cards = grid.querySelectorAll(".kpi-card");
    runAnimate(
      cards,
      { opacity: [0, 1], y: [20, 0] },
      { delay: getStagger(0.07), duration: 0.45, ease: [0.22, 1, 0.36, 1] },
    );
  });

  bindHover(
    document.querySelectorAll(".kpi-card"),
    (el) => runAnimate(el, { y: -4, scale: 1.015 }, { duration: 0.2 }),
    (el) => runAnimate(el, { y: 0, scale: 1 }, { duration: 0.2 }),
  );
}

init();
