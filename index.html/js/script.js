/* =========================================================
   DREAM CRAFTED — STOREFRONT, ORDER LIST & JOURNAL
   ========================================================= */

const SITE = window.SITE_DATA || {};
const BAG_STORAGE_KEY = "dream_crafted_order_list_v1";
const MAX_QUANTITY = 99;

const CATEGORY_LABELS = {
  crafts: "Fuzzy Wire & Crafts",
  printing: "Printing"
};

let orderBag = loadBag();
let activeProductCategory = "all";
let activeJournalCategory = "all";
let lastFocusedElement = null;

/* ---------------- Helpers ---------------- */

function cleanText(value, fallback = "") {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return trimmed || fallback;
}

function createElement(tag, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== "") el.textContent = text;
  return el;
}

function formatPrice(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "Quote in chat";
  return `₱${num.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function hasFixedPrice(variant) {
  return Boolean(variant) && typeof variant.price === "number" && Number.isFinite(variant.price);
}

function isComingSoon(product) {
  return Boolean(product && product.comingSoon);
}

function getProducts() {
  return Array.isArray(SITE.products) ? SITE.products : [];
}

function getProductById(productId) {
  return getProducts().find((item) => item.id === productId) || null;
}

function getProductVariants(product) {
  if (product && Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants;
  }
  return [
    {
      label: "Standard",
      price: typeof product?.price === "number" ? product.price : null
    }
  ];
}

function getProductAddons(product) {
  if (product && Array.isArray(product.addons)) {
    return product.addons;
  }
  return [];
}

/* Journal entries live in SITE.activities (see data.js). The other keys
   are kept as fallbacks in case a future data.js uses a different name. */
function getJournalEntries() {
  if (Array.isArray(SITE.activities)) return SITE.activities;
  if (Array.isArray(SITE.journal)) return SITE.journal;
  if (Array.isArray(SITE.logs)) return SITE.logs;
  if (Array.isArray(SITE.articles)) return SITE.articles;
  if (Array.isArray(SITE.posts)) return SITE.posts;
  return [];
}

function showToast(message) {
  let toast = document.getElementById("dcToast");
  if (!toast) {
    toast = createElement("div");
    toast.id = "dcToast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    Object.assign(toast.style, {
      position: "fixed",
      bottom: "20px",
      left: "50%",
      transform: "translateX(-50%) translateY(16px)",
      zIndex: "400",
      padding: "10px 18px",
      borderRadius: "999px",
      background: "#0f172a",
      color: "#ffffff",
      fontSize: "13px",
      fontWeight: "600",
      boxShadow: "0 12px 28px rgba(15, 23, 42, 0.22)",
      opacity: "0",
      pointerEvents: "none",
      transition: "opacity 180ms ease, transform 180ms ease"
    });
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.style.opacity = "1";
  toast.style.transform = "translateX(-50%) translateY(0)";

  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(-50%) translateY(16px)";
  }, 2400);
}

/* ---------------- Business Info & Channels ---------------- */

function updateBusinessInformation() {
  const businessName = cleanText(SITE.businessName, "Dream Crafted");
  const tagline = cleanText(SITE.tagline, "PRINTS & GIFTS");
  const location = cleanText(SITE.location, "Batasan Hills, Quezon City");
  const fulfilment = cleanText(SITE.fulfilment, "Local pickup or rider dispatch");
  const leadTime = cleanText(
    SITE.leadTime,
    "2–5 days for standard pieces, 1–2 weeks for bulk batches"
  );

  document.querySelectorAll("[data-business-name]").forEach((el) => {
    el.textContent = businessName;
  });

  document.querySelectorAll("[data-tagline]").forEach((el) => {
    el.textContent = tagline;
  });

  document.querySelectorAll("[data-business-location]").forEach((el) => {
    el.textContent = location;
  });

  document.querySelectorAll("[data-fulfilment]").forEach((el) => {
    el.textContent = fulfilment;
  });

  document.querySelectorAll("[data-lead-time]").forEach((el) => {
    el.textContent = leadTime;
  });

  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const brandMark = document.getElementById("brandMark");
  const logoPath = cleanText(SITE.logo);
  if (brandMark && logoPath) {
    const img = document.createElement("img");
    img.src = logoPath;
    img.alt = `${businessName} logo`;
    img.addEventListener("error", () => {
      brandMark.textContent = "DC";
    });
    brandMark.replaceChildren(img);
  }

  const socialLinksContainer = document.getElementById("socialLinks");
  if (socialLinksContainer) {
    socialLinksContainer.replaceChildren();
    const channels = Array.isArray(SITE.socials)
      ? SITE.socials
      : Array.isArray(SITE.channels)
        ? SITE.channels
        : [];

    channels.forEach((channel) => {
      if (!channel || !channel.url) return;
      const link = createElement("a", "channel-link");
      link.href = channel.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.appendChild(
        createElement("strong", "", cleanText(channel.label || channel.name, "Channel"))
      );
      if (channel.handle || channel.label) {
        link.appendChild(createElement("span", "", cleanText(channel.handle || channel.label)));
      }
      socialLinksContainer.appendChild(link);
    });
  }
}

/* ---------------- Catalog ---------------- */

function calculateCardUnitPrice(product, variantIndex, selectedAddonIds) {
  const variants = getProductVariants(product);
  const variant = variants[variantIndex] || variants[0];
  if (!hasFixedPrice(variant)) return null;

  const addons = getProductAddons(product);
  let total = variant.price;
  addons.forEach((addon) => {
    if (selectedAddonIds.has(addon.id) && typeof addon.price === "number") {
      total += addon.price;
    }
  });
  return total;
}

function renderProducts(category = activeProductCategory) {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  activeProductCategory = String(category || "all").toLowerCase();
  const products = getProducts();
  const filtered =
    activeProductCategory === "all"
      ? products
      : products.filter(
          (item) => String(item.category || "").toLowerCase() === activeProductCategory
        );

  grid.replaceChildren();

  if (filtered.length === 0) {
    grid.appendChild(
      createElement("p", "empty-products", "No items found in this category yet.")
    );
    return;
  }

  filtered.forEach((product) => {
    const comingSoon = isComingSoon(product);
    const variants = getProductVariants(product);
    const addons = getProductAddons(product);
    let selectedVariantIndex = 0;
    const selectedAddonIds = new Set();

    const card = createElement(
      "article",
      `glass-tile product-card${comingSoon ? " is-coming-soon" : ""}`
    );

    const imageWrap = createElement("div", "product-image-wrap");
    if (product.image) {
      const img = createElement("img", "product-image");
      img.src = product.image;
      img.alt = cleanText(product.name, "Product photo");
      img.loading = "lazy";
      img.addEventListener("error", () => {
        imageWrap.replaceChildren(
          createElement("div", "product-image-placeholder", cleanText(product.icon, "✿"))
        );
      });
      imageWrap.appendChild(img);
    } else {
      imageWrap.appendChild(
        createElement("div", "product-image-placeholder", cleanText(product.icon, "✿"))
      );
    }

    const categoryKey = String(product.category || "").toLowerCase();
    const badgeText = comingSoon
      ? "Coming Soon"
      : cleanText(product.badge, CATEGORY_LABELS[categoryKey] || product.category || "Handmade");
    imageWrap.appendChild(createElement("span", "product-category", badgeText));
    card.appendChild(imageWrap);

    const content = createElement("div", "product-content");
    const head = createElement("div", "product-head");
    head.appendChild(createElement("h3", "", cleanText(product.name, "Untitled Item")));

    const initialPriceText = formatPrice(calculateCardUnitPrice(product, 0, selectedAddonIds));
    const priceEl = createElement(
      "p",
      `product-price${comingSoon ? " is-soon" : ""}`,
      comingSoon ? "Soon" : variants.length > 1 ? `From ${initialPriceText}` : initialPriceText
    );
    head.appendChild(priceEl);
    content.appendChild(head);

    if (product.description) {
      content.appendChild(createElement("p", "product-description", String(product.description)));
    }

    const optionWrap = createElement("div", "product-options");
    const selectId = `variant-${product.id}`;
    const optionLabel = createElement("label", "", "Option / Variant");
    optionLabel.setAttribute("for", selectId);

    const variantSelect = createElement("select");
    variantSelect.id = selectId;
    variantSelect.disabled = comingSoon;

    variants.forEach((variant, idx) => {
      const opt = createElement("option");
      opt.value = String(idx);
      const priceTag = hasFixedPrice(variant) ? ` — ${formatPrice(variant.price)}` : "";
      opt.textContent = `${cleanText(variant.label, "Standard")}${priceTag}`;
      variantSelect.appendChild(opt);
    });

    const refreshCardPrice = () => {
      if (comingSoon) return;
      const unit = calculateCardUnitPrice(product, selectedVariantIndex, selectedAddonIds);
      priceEl.textContent = formatPrice(unit);
    };

    variantSelect.addEventListener("change", () => {
      selectedVariantIndex = Number(variantSelect.value) || 0;
      refreshCardPrice();
    });

    optionWrap.appendChild(optionLabel);
    optionWrap.appendChild(variantSelect);
    content.appendChild(optionWrap);

    if (addons.length > 0) {
      const fieldset = createElement("fieldset", "product-addons");
      fieldset.appendChild(createElement("legend", "", "Optional add-ons"));
      const addonList = createElement("div", "addon-list");

      addons.forEach((addon) => {
        const chip = createElement("label", "addon-chip");
        const cb = createElement("input");
        cb.type = "checkbox";
        cb.disabled = comingSoon;
        cb.addEventListener("change", () => {
          if (cb.checked) selectedAddonIds.add(addon.id);
          else selectedAddonIds.delete(addon.id);
          refreshCardPrice();
        });

        chip.appendChild(cb);
        chip.appendChild(createElement("span", "addon-chip-label", cleanText(addon.label)));
        if (typeof addon.price === "number") {
          chip.appendChild(
            createElement("span", "addon-chip-price", `+${formatPrice(addon.price)}`)
          );
        }
        addonList.appendChild(chip);
      });

      fieldset.appendChild(addonList);
      content.appendChild(fieldset);
    }

    const qtyRow = createElement("div", "product-quantity");
    const qtyInputId = `qty-${product.id}`;
    const qtyLabel = createElement("label", "", "Qty");
    qtyLabel.setAttribute("for", qtyInputId);

    const qtyInput = createElement("input");
    qtyInput.id = qtyInputId;
    qtyInput.type = "number";
    qtyInput.min = "1";
    qtyInput.max = String(MAX_QUANTITY);
    qtyInput.value = "1";
    qtyInput.disabled = comingSoon;

    const addBtn = createElement(
      "button",
      "product-add-button",
      comingSoon ? "Coming Soon" : "Add to List"
    );
    addBtn.type = "button";
    addBtn.disabled = comingSoon;

    addBtn.addEventListener("click", () => {
      const qty = Math.min(MAX_QUANTITY, Math.max(1, parseInt(qtyInput.value, 10) || 1));
      qtyInput.value = String(qty);
      addToBag(product.id, selectedVariantIndex, Array.from(selectedAddonIds), qty);
    });

    if (!comingSoon) {
      qtyRow.appendChild(qtyLabel);
      qtyRow.appendChild(qtyInput);
    }
    qtyRow.appendChild(addBtn);
    content.appendChild(qtyRow);

    card.appendChild(content);
    grid.appendChild(card);
  });
}

function setupCategoryFilters() {
  const container = document.getElementById("categoryFilters");
  if (!container) return;

  container.querySelectorAll("[data-category]").forEach((btn) => {
    btn.addEventListener("click", () => {
      container.querySelectorAll("[data-category]").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      renderProducts(btn.dataset.category || "all");
    });
  });
}

/* ---------------- Order List Drawer & Storage ---------------- */

function loadBag() {
  try {
    const raw = localStorage.getItem(BAG_STORAGE_KEY);
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBag() {
  try {
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(orderBag));
  } catch {
    // Ignore storage quota / private mode restrictions
  }
}

function addToBag(productId, variantIndex = 0, addonIds = [], quantity = 1) {
  const sortedAddons = [...addonIds].sort();
  const existing = orderBag.find(
    (item) =>
      item.productId === productId &&
      item.variantIndex === variantIndex &&
      JSON.stringify([...(item.addonIds || [])].sort()) === JSON.stringify(sortedAddons)
  );

  if (existing) {
    existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + quantity);
  } else {
    orderBag.push({
      productId,
      variantIndex,
      addonIds: sortedAddons,
      quantity
    });
  }

  saveBag();
  renderBag();
  openBag();
  showToast("Added to your Order List.");
}

function removeFromBag(index) {
  orderBag.splice(index, 1);
  saveBag();
  renderBag();
}

function clearBag() {
  orderBag = [];
  saveBag();
  renderBag();
  showToast("Order list cleared.");
}

function renderBag() {
  const bagItemsEl = document.getElementById("bagItems");
  const bagCountEl = document.getElementById("bagCount");
  const bagTotalEl = document.getElementById("bagTotal");

  const totalItems = orderBag.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  if (bagCountEl) {
    bagCountEl.textContent = String(totalItems);
  }

  if (!bagItemsEl) return;
  bagItemsEl.replaceChildren();

  if (orderBag.length === 0) {
    bagItemsEl.appendChild(createElement("p", "empty-bag", "Your order list is empty."));
    if (bagTotalEl) bagTotalEl.textContent = formatPrice(0);
    return;
  }

  let estimatedSubtotal = 0;

  orderBag.forEach((entry, idx) => {
    const product = getProductById(entry.productId);
    const title = product ? cleanText(product.name, "Item") : "Custom Item";
    const variants = product ? getProductVariants(product) : [{ label: "Standard", price: null }];
    const variant = variants[entry.variantIndex] || variants[0];
    const allAddons = product ? getProductAddons(product) : [];
    const selectedAddons = allAddons.filter((a) => (entry.addonIds || []).includes(a.id));
    const qty = Math.max(1, Number(entry.quantity) || 1);

    let unitPrice = hasFixedPrice(variant) ? variant.price : null;
    if (unitPrice !== null) {
      selectedAddons.forEach((a) => {
        if (typeof a.price === "number") unitPrice += a.price;
      });
    }

    const row = createElement("div", "bag-item");
    const info = createElement("div");
    info.appendChild(createElement("h4", "", `${title} × ${qty}`));

    if (variant && variant.label && variant.label !== title) {
      info.appendChild(createElement("p", "", variant.label));
    }

    if (selectedAddons.length > 0) {
      info.appendChild(
        createElement(
          "p",
          "bag-item-addons",
          `Add-ons: ${selectedAddons.map((a) => a.label).join(", ")}`
        )
      );
    }

    if (unitPrice !== null) {
      const lineTotal = unitPrice * qty;
      estimatedSubtotal += lineTotal;
      info.appendChild(createElement("strong", "", formatPrice(lineTotal)));
    } else {
      info.appendChild(createElement("strong", "", "Quote in chat"));
    }

    const removeBtn = createElement("button", "bag-item-remove", "Remove");
    removeBtn.type = "button";
    removeBtn.addEventListener("click", () => removeFromBag(idx));

    row.appendChild(info);
    row.appendChild(removeBtn);
    bagItemsEl.appendChild(row);
  });

  if (bagTotalEl) {
    bagTotalEl.textContent = formatPrice(estimatedSubtotal);
  }
}

/* Builds the Messenger link. Prefers the business's Facebook username
   from data.js (SITE.messengerUsername), falls back to an explicit
   SITE.messengerUrl / SITE.facebookUrl, then to a "Messenger" entry in
   SITE.socials, and only uses the bare https://m.me/ as a last resort. */
function getMessengerUrl() {
  const username = cleanText(SITE.messengerUsername);
  if (username) return `https://m.me/${username}`;

  const explicitUrl = cleanText(SITE.messengerUrl || SITE.facebookUrl);
  if (explicitUrl) return explicitUrl;

  const channels = Array.isArray(SITE.socials)
    ? SITE.socials
    : Array.isArray(SITE.channels)
      ? SITE.channels
      : [];
  const messengerChannel = channels.find((ch) =>
    /messenger|facebook|m\.me/i.test(`${ch?.label || ch?.name || ""} ${ch?.url || ""}`)
  );
  return messengerChannel?.url || "https://m.me/";
}

/* Builds a structured summary of the current order bag, shared by both
   the Messenger text message and the downloadable receipt image, so the
   pricing/addon logic only lives in one place. */
function getOrderSummary() {
  const businessName = cleanText(SITE.businessName, "Dream Crafted");
  let subtotal = 0;

  const items = orderBag.map((entry) => {
    const product = getProductById(entry.productId);
    const name = product ? cleanText(product.name, "Item") : "Custom Item";
    const variants = product ? getProductVariants(product) : [{ label: "Standard", price: null }];
    const variant = variants[entry.variantIndex] || variants[0];
    const allAddons = product ? getProductAddons(product) : [];
    const selectedAddons = allAddons.filter((a) => (entry.addonIds || []).includes(a.id));
    const qty = Math.max(1, Number(entry.quantity) || 1);

    let unitPrice = hasFixedPrice(variant) ? variant.price : null;
    if (unitPrice !== null) {
      selectedAddons.forEach((a) => {
        if (typeof a.price === "number") unitPrice += a.price;
      });
    }

    const priceText = unitPrice !== null ? formatPrice(unitPrice * qty) : "Quote in chat";
    if (unitPrice !== null) subtotal += unitPrice * qty;

    return {
      name,
      variantLabel: variant.label,
      qty,
      priceText,
      addonLabels: selectedAddons.map((a) => a.label),
      image: product ? cleanText(product.image) : "",
      icon: product ? cleanText(product.icon, "✿") : "✿",
    };
  });

  return { businessName, items, subtotal };
}

function buildOrderMessage() {
  const { businessName, items, subtotal } = getOrderSummary();
  if (items.length === 0) {
    return `Hi ${businessName}! I'd like to inquire about an order.`;
  }

  const lines = [`Hi ${businessName}! Here is my order list:`, ""];

  items.forEach((item, i) => {
    lines.push(`${i + 1}. ${item.name} (${item.variantLabel}) × ${item.qty} — ${item.priceText}`);
    if (item.addonLabels.length > 0) {
      lines.push(`   Add-ons: ${item.addonLabels.join(", ")}`);
    }
  });

  lines.push("");
  lines.push(`Estimated subtotal: ${formatPrice(subtotal)}`);
  lines.push("Please confirm availability, final total, and pickup/delivery details. Thank you!");
  return lines.join("\n");
}

/* Renders the current order bag as a receipt-style PNG image and
   triggers a download, so a customer can attach it in Messenger as an
   alternative to the copy-and-paste text flow. */
/* Loads an image element (brand logo or a product photo), resolving to
   null (instead of rejecting) on any failure so the receipt can always
   fall back to a text/icon-only layout rather than breaking the download
   entirely. */
function loadImageSafe(path) {
  return new Promise((resolve) => {
    if (!path) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = path;
  });
}

/* Draws a small rounded-square path, with a fallback for browsers
   without ctx.roundRect. */
function roundedRectPath(ctx, x, y, w, h, r) {
  if (ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/* Draws the full receipt onto a fresh canvas. Pass logoImg/itemImages as
   null to skip them (used both when they failed to load and as a safe
   retry path if drawing them ends up tainting the canvas on some
   browsers/setups, e.g. a page opened directly as a local file). */
function drawReceiptCanvas({ businessName, items, subtotal, logoImg, itemImages }) {
  const width = 900;
  const paddingX = 56;
  const thumbSize = 52;
  const thumbGap = 16;
  const rowMinHeight = 62;
  const addonLineHeight = 20;
  const itemGap = 14;

  let bodyHeight = 0;
  items.forEach((item) => {
    bodyHeight += rowMinHeight;
    if (item.addonLabels.length > 0) bodyHeight += addonLineHeight;
    bodyHeight += itemGap;
  });

  const headerHeight = 150;
  const footerHeight = 150;
  const height = headerHeight + bodyHeight + footerHeight;

  const canvas = document.createElement("canvas");
  const scale = 2;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  const ink = "#1d1d1f";
  const muted = "#6e6e73";
  const accent = "#a85470";
  const accentSoft = "#f6e2e8";
  const line = "#f0dde3";
  const bg = "#fdf8fa";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  let y = 54;
  let textStartX = paddingX;

  if (logoImg) {
    const markSize = 56;
    ctx.save();
    ctx.beginPath();
    ctx.arc(paddingX + markSize / 2, y - markSize / 2 + 8, markSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoImg, paddingX, y - markSize + 8, markSize, markSize);
    ctx.restore();
    textStartX = paddingX + markSize + 18;
  }

  ctx.fillStyle = ink;
  ctx.font = "600 30px 'Fraunces', Georgia, serif";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(businessName, textStartX, y);
  ctx.fillStyle = accent;
  ctx.font = "600 13px Inter, -apple-system, sans-serif";
  ctx.fillText(cleanText(SITE.tagline, "").toUpperCase(), textStartX, y + 22);

  y = headerHeight;
  ctx.strokeStyle = line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(paddingX, y);
  ctx.lineTo(width - paddingX, y);
  ctx.stroke();
  y += 36;

  ctx.fillStyle = ink;
  ctx.font = "600 18px Inter, -apple-system, sans-serif";
  ctx.fillText("Order Summary", paddingX, y);

  ctx.fillStyle = muted;
  ctx.font = "13px Inter, -apple-system, sans-serif";
  const dateText = new Date().toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const dateWidth = ctx.measureText(dateText).width;
  ctx.fillText(dateText, width - paddingX - dateWidth, y);
  y += 26;

  items.forEach((item, i) => {
    const rowTop = y;
    const thumbImg = itemImages ? itemImages[i] : null;

    roundedRectPath(ctx, paddingX, rowTop, thumbSize, thumbSize, 12);
    if (thumbImg) {
      ctx.save();
      ctx.clip();
      ctx.drawImage(thumbImg, paddingX, rowTop, thumbSize, thumbSize);
      ctx.restore();
    } else {
      ctx.fillStyle = accentSoft;
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.font = "22px -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(item.icon || "✿", paddingX + thumbSize / 2, rowTop + thumbSize / 2 + 8);
      ctx.textAlign = "left";
    }

    const textX = paddingX + thumbSize + thumbGap;
    const labelY = rowTop + 22;

    ctx.fillStyle = ink;
    ctx.font = "600 15px Inter, -apple-system, sans-serif";
    const label = `${i + 1}. ${item.name}`;
    ctx.fillText(label, textX, labelY);

    ctx.fillStyle = accent;
    ctx.font = "600 15px Inter, -apple-system, sans-serif";
    const priceWidth = ctx.measureText(item.priceText).width;
    ctx.fillText(item.priceText, width - paddingX - priceWidth, labelY);

    ctx.fillStyle = muted;
    ctx.font = "13px Inter, -apple-system, sans-serif";
    ctx.fillText(`${item.variantLabel} × ${item.qty}`, textX, labelY + 20);

    y = rowTop + rowMinHeight;

    if (item.addonLabels.length > 0) {
      ctx.fillStyle = muted;
      ctx.font = "13px Inter, -apple-system, sans-serif";
      ctx.fillText(`Add-ons: ${item.addonLabels.join(", ")}`, textX, y);
      y += addonLineHeight;
    }
    y += itemGap;
  });

  ctx.strokeStyle = line;
  ctx.beginPath();
  ctx.moveTo(paddingX, y);
  ctx.lineTo(width - paddingX, y);
  ctx.stroke();
  y += 36;

  ctx.fillStyle = ink;
  ctx.font = "600 17px Inter, -apple-system, sans-serif";
  ctx.fillText("Estimated subtotal", paddingX, y);
  ctx.fillStyle = accent;
  ctx.font = "700 20px Inter, -apple-system, sans-serif";
  const subtotalText = formatPrice(subtotal);
  const subtotalWidth = ctx.measureText(subtotalText).width;
  ctx.fillText(subtotalText, width - paddingX - subtotalWidth, y);
  y += 34;

  ctx.fillStyle = muted;
  ctx.font = "13px Inter, -apple-system, sans-serif";
  wrapText(
    ctx,
    "Please confirm availability, final total, and pickup/delivery details in Messenger. Thank you!",
    paddingX,
    y,
    width - paddingX * 2,
    18
  );

  return canvas;
}

/* canvas.toBlob() can throw (or, per spec, silently never invoke its
   callback) if the canvas got tainted by a cross-origin/local-file image,
   which happens on some browsers when the page is opened directly as a
   file:// path instead of being served over http(s). Wrapping it lets the
   caller retry without the logo instead of failing outright. */
function safeCanvasToBlob(canvas) {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    } catch (err) {
      console.error("Receipt image: canvas.toBlob failed", err);
      resolve(null);
    }
  });
}

async function downloadOrderReceipt() {
  const { businessName, items, subtotal } = getOrderSummary();
  if (items.length === 0) {
    showToast("Add an item to your order list first.");
    return;
  }

  if (!document.createElement("canvas").getContext) {
    showToast("Your browser doesn't support generating images. Try the Messenger text option instead.");
    return;
  }

  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      /* ignore font loading issues, canvas falls back to generic serif/sans */
    }
  }

  const logoPath = cleanText(SITE.logo);
  const [logoImg, itemImages] = await Promise.all([
    loadImageSafe(logoPath),
    Promise.all(items.map((item) => loadImageSafe(item.image))),
  ]);
  const hadAnyImages = Boolean(logoImg) || itemImages.some(Boolean);

  let canvas = drawReceiptCanvas({ businessName, items, subtotal, logoImg, itemImages });
  let blob = await safeCanvasToBlob(canvas);

  if (!blob && hadAnyImages) {
    // Retry with every photo/logo dropped (icon-only layout) in case
    // drawing one of them tainted the canvas — most common on a page
    // opened directly from the file system rather than a real server.
    canvas = drawReceiptCanvas({ businessName, items, subtotal, logoImg: null, itemImages: null });
    blob = await safeCanvasToBlob(canvas);
  }

  if (!blob) {
    showToast("Couldn't generate the image on this page. Try opening the published site (not a local file) and try again.");
    return;
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `dream-crafted-order-${stamp}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast("Order summary downloaded! Attach it in Messenger.");
}

/* Minimal canvas word-wrap helper used by the receipt image. */
function wrapText(ctx, text, x, y, maxWidth, lineHeightPx) {
  const words = text.split(" ");
  let line = "";
  let cursorY = y;
  words.forEach((word) => {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, cursorY);
      line = word;
      cursorY += lineHeightPx;
    } else {
      line = testLine;
    }
  });
  if (line) ctx.fillText(line, x, cursorY);
}

async function copyAndOpenMessenger(messageText) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(messageText);
      showToast("Message copied! Paste it in Messenger.");
    }
  } catch {
    showToast("Opening Messenger...");
  }
  window.open(getMessengerUrl(), "_blank", "noopener,noreferrer");
}

function openBag() {
  const drawer = document.getElementById("bagDrawer");
  const overlay = document.getElementById("drawerOverlay");
  if (!drawer || !overlay) return;

  lastFocusedElement = document.activeElement;
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  drawer.removeAttribute("inert");
  overlay.classList.add("is-visible");
  document.body.classList.add("drawer-open");

  const closeBtn = document.getElementById("closeBag");
  if (closeBtn) closeBtn.focus();
}

function closeBag() {
  const drawer = document.getElementById("bagDrawer");
  const overlay = document.getElementById("drawerOverlay");
  if (!drawer || !overlay) return;

  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  drawer.setAttribute("inert", "");
  overlay.classList.remove("is-visible");
  document.body.classList.remove("drawer-open");

  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

function setupBagDrawer() {
  const openBtn = document.getElementById("openBag");
  const closeBtn = document.getElementById("closeBag");
  const overlay = document.getElementById("drawerOverlay");
  const sendBtn = document.getElementById("sendOrder");
  const downloadBtn = document.getElementById("downloadOrderImage");
  const clearBtn = document.getElementById("clearBag");

  if (openBtn) openBtn.addEventListener("click", openBag);
  if (closeBtn) closeBtn.addEventListener("click", closeBag);
  if (overlay) overlay.addEventListener("click", closeBag);

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (orderBag.length === 0) return;
      clearBag();
    });
  }

  if (sendBtn) {
    sendBtn.addEventListener("click", () => {
      if (orderBag.length === 0) {
        showToast("Add an item to your order list first.");
        return;
      }
      copyAndOpenMessenger(buildOrderMessage());
    });
  }

  if (downloadBtn) {
    downloadBtn.addEventListener("click", () => {
      downloadOrderReceipt();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const drawer = document.getElementById("bagDrawer");
      if (drawer && drawer.classList.contains("is-open")) {
        closeBag();
      }
    }
  });
}

/* ---------------- Journal ---------------- */

function renderJournalLogs(category = activeJournalCategory) {
  const logList = document.getElementById("logList");
  if (!logList) return;

  activeJournalCategory = String(category || "all").toLowerCase();
  const rawEntries = getJournalEntries();
  const filtered =
    activeJournalCategory === "all"
      ? rawEntries
      : rawEntries.filter(
          (entry) => String(entry.category || "").toLowerCase() === activeJournalCategory
        );

  logList.replaceChildren();

  if (filtered.length === 0) {
    logList.appendChild(
      createElement("p", "empty-journal glass-tile", "No journal entries in this category yet.")
    );
    return;
  }

  filtered.forEach((entry) => {
    const card = createElement("article", "glass-tile journal-card");

    const imageWrap = createElement("div", "journal-image-wrap");
    if (entry.image) {
      const img = createElement("img", "journal-image");
      img.src = entry.image;
      img.alt = cleanText(entry.imageAlt || entry.title, "Journal photo");
      img.loading = "lazy";
      img.addEventListener("click", () =>
        openLightbox(entry.image, entry.title, entry.caption || entry.story || "")
      );
      img.addEventListener("error", () => {
        const fallback = createElement("div", "journal-image-placeholder");
        fallback.appendChild(createElement("span", "", "📷"));
        fallback.appendChild(createElement("small", "", cleanText(entry.image)));
        imageWrap.replaceChildren(fallback);
      });
      imageWrap.appendChild(img);
    } else {
      const placeholder = createElement("div", "journal-image-placeholder");
      placeholder.appendChild(createElement("span", "", "✿"));
      imageWrap.appendChild(placeholder);
    }

    if (entry.category) {
      imageWrap.appendChild(createElement("span", "journal-category", String(entry.category)));
    }
    card.appendChild(imageWrap);

    const content = createElement("div", "journal-content");
    if (entry.date) {
      content.appendChild(createElement("p", "journal-date", String(entry.date)));
    }

    const title = createElement("h3", "", cleanText(entry.title, "Untitled Entry"));
    if (entry.image) {
      title.addEventListener("click", () =>
        openLightbox(entry.image, entry.title, entry.caption || entry.story || "")
      );
    }
    content.appendChild(title);

    const storyText = cleanText(entry.story || entry.body || entry.summary);
    if (storyText) {
      content.appendChild(createElement("p", "journal-story", storyText));
    }

    if (Array.isArray(entry.notes) && entry.notes.length > 0) {
      const notesList = createElement("ul", "journal-notes");
      entry.notes.forEach((note) => {
        notesList.appendChild(createElement("li", "", String(note)));
      });
      content.appendChild(notesList);
    }

    card.appendChild(content);
    logList.appendChild(card);
  });
}

function setupJournalFilters() {
  const container = document.getElementById("logFilters");
  if (!container) return;

  container.querySelectorAll("[data-log-category]").forEach((btn) => {
    btn.addEventListener("click", () => {
      container.querySelectorAll("[data-log-category]").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      renderJournalLogs(btn.dataset.logCategory || "all");
    });
  });
}

/* ---------------- Inquiry Form & Mobile Menu & Lightbox ---------------- */

function setupInquiryForm() {
  const form = document.getElementById("inquiryForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const businessName = cleanText(SITE.businessName, "Dream Crafted");
    const name = cleanText(document.getElementById("customerName")?.value);
    const date = cleanText(document.getElementById("customerDate")?.value);
    const details = cleanText(document.getElementById("customerMessage")?.value);

    const lines = [`Hi ${businessName}! Inquiry from ${name || "a customer"}:`];
    if (date) lines.push(`Target date: ${date}`);
    if (details) lines.push(`Details: ${details}`);

    copyAndOpenMessenger(lines.join("\n"));
  });
}

function setupMobileMenu() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNavigation");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function openLightbox(src, title, caption) {
  const modal = document.getElementById("lightboxModal");
  const img = document.getElementById("lightboxImage");
  const cap = document.getElementById("lightboxCaption");
  if (!modal || !img) return;

  img.src = src;
  img.alt = cleanText(title, "Journal photo");
  if (cap) {
    cap.textContent = cleanText(caption || title);
  }

  if (typeof modal.showModal === "function" && !modal.open) {
    modal.showModal();
  }
}

function setupLightbox() {
  const modal = document.getElementById("lightboxModal");
  const closeBtn = document.getElementById("closeLightbox");
  if (!modal) return;

  if (closeBtn) {
    closeBtn.addEventListener("click", () => modal.close());
  }

  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
  });
}

/* ---------------- Boot ---------------- */

function initializeDreamCrafted() {
  updateBusinessInformation();
  renderProducts();
  renderJournalLogs();
  setupCategoryFilters();
  setupJournalFilters();
  setupBagDrawer();
  renderBag();
  setupInquiryForm();
  setupMobileMenu();
  setupLightbox();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeDreamCrafted, { once: true });
} else {
  initializeDreamCrafted();
}
