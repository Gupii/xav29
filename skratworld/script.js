const STORAGE_KEY = "skratworld_bag_v1";
const ORDERS_KEY = "skratworld_orders_v1";
const ALERTS_KEY = "skratworld_alerts_v1";
const FREE_SHIP_THRESHOLD = 100;
const COURIER_FEE = 5;

const FIT_DESCRIPTIONS = {
  S: "SIZE S — Compact boxy cut for a closer street silhouette or riders preferring shorter torso length.",
  M: "SIZE M — Standard boxy cut with balanced chest and drop shoulder for everyday park sessions.",
  L: "SIZE L — Loose park fit with extra drape and room for layering over tees or hoodies."
};

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
}

let bag = readStorage(STORAGE_KEY);
let orders = readStorage(ORDERS_KEY);
let alerts = readStorage(ALERTS_KEY);
let deliveryMode = "courier";
let activeSpecCard = null;
let lastOrderId = "";

const cartToggle = document.getElementById("cart-toggle");
const cartClose = document.getElementById("cart-close");
const cartDrawer = document.getElementById("cart-drawer");
const drawerBackdrop = document.getElementById("drawer-backdrop");
const cartList = document.getElementById("cart-list");
const cartQty = document.getElementById("cart-qty");
const cartSubtotal = document.getElementById("cart-subtotal");
const cartDelivery = document.getElementById("cart-delivery");
const cartTotal = document.getElementById("cart-total");
const cartCheckout = document.getElementById("cart-checkout");
const cartMsg = document.getElementById("cart-msg");
const promoLabel = document.getElementById("promo-label");
const promoFill = document.getElementById("promo-fill");
const pickupSpot = document.getElementById("pickup-spot");
const riderNote = document.getElementById("rider-note");
const receiptBox = document.getElementById("receipt-box");
const receiptSummary = document.getElementById("receipt-summary");
const copyOrderBtn = document.getElementById("copy-order-btn");
const orderHistoryEl = document.getElementById("order-history");

const specModal = document.getElementById("spec-modal");
const specClose = document.getElementById("spec-close");
const specTitle = document.getElementById("spec-title");
const specCode = document.getElementById("spec-code");
const specFit = document.getElementById("spec-fit");
const specPrice = document.getElementById("spec-price");
const specAddBtn = document.getElementById("spec-add-btn");

const spotFitDesc = document.getElementById("spot-fit-desc");
const resultsCountEl = document.getElementById("results-count");

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bag));
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
}

function openCart() {
  cartDrawer.classList.add("is-open");
  drawerBackdrop.hidden = false;
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  drawerBackdrop.hidden = true;
}

// Lineup Filter
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    const filter = btn.dataset.filter;
    let visibleCount = 0;
    document.querySelectorAll(".garment-card").forEach((card) => {
      const show = filter === "all" || filter === card.dataset.status;
      card.classList.toggle("is-hidden", !show);
      if (show) visibleCount += 1;
    });
    if (resultsCountEl) {
      resultsCountEl.textContent = `Results: ${visibleCount} ${visibleCount === 1 ? "item" : "items"}`;
    }
  });
});

// Garment Multi-View Toggle (Front / Back / Left / Right)
document.querySelectorAll(".card-media.has-views").forEach((media) => {
  const stage = media.querySelector(".card-stage");
  const imgs = media.querySelectorAll(".card-img");
  const buttons = media.querySelectorAll(".view-btn");
  const views = Array.from(buttons).map((btn) => btn.dataset.setView);

  function setView(view) {
    stage.dataset.activeView = view;
    imgs.forEach((img) => img.classList.toggle("is-active", img.dataset.view === view));
    buttons.forEach((btn) => {
      const active = btn.dataset.setView === view;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.setView));
  });

  stage.addEventListener("click", () => {
    const currentIdx = views.indexOf(stage.dataset.activeView);
    const nextView = views[(currentIdx + 1) % views.length] || "front";
    setView(nextView);
  });
});

// Size Selection on Cards
document.querySelectorAll(".size-picker").forEach((picker) => {
  picker.addEventListener("click", (e) => {
    const btn = e.target.closest(".sz-btn");
    if (!btn) return;
    picker.querySelectorAll(".sz-btn").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
  });
});

function addToBag(name, size, price) {
  const existing = bag.find((item) => item.name === name && item.size === size && item.price === price);
  if (existing) {
    existing.qty += 1;
  } else {
    bag.push({ name, size, price, qty: 1 });
  }
  cartMsg.textContent = "";
  receiptBox.classList.remove("is-visible");
  persist();
  renderBag();
  openCart();
}

document.querySelectorAll(".btn-cart-add").forEach((btn) => {
  btn.addEventListener("click", () => {
    const card = btn.closest(".garment-card");
    const size = card.querySelector(".sz-btn.is-active")?.textContent || "M";
    addToBag(btn.dataset.name, size, Number(btn.dataset.price));
  });
});

// Coming Soon Drop Alerts
document.querySelectorAll(".btn-notify").forEach((btn) => {
  const itemName = btn.dataset.item;
  if (alerts.includes(itemName)) {
    btn.classList.add("is-subscribed");
    btn.textContent = "ALERT SET ✓";
  }
  btn.addEventListener("click", () => {
    if (alerts.includes(itemName)) {
      alerts = alerts.filter((x) => x !== itemName);
      btn.classList.remove("is-subscribed");
      btn.textContent = "NOTIFY ME ON DROP";
    } else {
      alerts.push(itemName);
      btn.classList.add("is-subscribed");
      btn.textContent = "ALERT SET ✓";
    }
    persist();
  });
});

function renderBag() {
  const totalItems = bag.reduce((acc, item) => acc + item.qty, 0);
  cartQty.textContent = String(totalItems);
  cartList.replaceChildren();

  let subtotal = 0;
  if (bag.length === 0) {
    const li = document.createElement("li");
    li.className = "cart-empty";
    li.textContent = "Your bag is empty.";
    cartList.appendChild(li);
  } else {
    bag.forEach((item, index) => {
      subtotal += item.price * item.qty;
      const li = document.createElement("li");
      li.className = "cart-item";

      const left = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = item.name;
      const br = document.createElement("br");
      const sz = document.createElement("span");
      sz.textContent = `SIZE: ${item.size}`;

      const qtyWrap = document.createElement("div");
      qtyWrap.className = "qty-controls";

      const dec = document.createElement("button");
      dec.type = "button";
      dec.className = "qty-step";
      dec.dataset.i = String(index);
      dec.dataset.delta = "-1";
      dec.setAttribute("aria-label", "Decrease quantity");
      dec.textContent = "-";

      const count = document.createElement("span");
      count.textContent = String(item.qty);

      const inc = document.createElement("button");
      inc.type = "button";
      inc.className = "qty-step";
      inc.dataset.i = String(index);
      inc.dataset.delta = "1";
      inc.setAttribute("aria-label", "Increase quantity");
      inc.textContent = "+";

      qtyWrap.append(dec, count, inc);
      left.append(title, br, sz, qtyWrap);

      const right = document.createElement("div");
      const linePrice = document.createElement("span");
      linePrice.textContent = `S$${item.price * item.qty}`;
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "cart-del";
      delBtn.dataset.i = String(index);
      delBtn.textContent = "REMOVE";
      right.append(linePrice, delBtn);

      li.append(left, right);
      cartList.appendChild(li);
    });
  }

  const qualifiesFree = subtotal >= FREE_SHIP_THRESHOLD;
  const fee = bag.length === 0 || deliveryMode === "pickup" || qualifiesFree ? 0 : COURIER_FEE;

  if (bag.length === 0) {
    promoLabel.textContent = "Add S$100 for FREE SG Courier (S$5 flat below S$100)";
    promoFill.style.width = "0%";
  } else if (deliveryMode === "pickup") {
    promoLabel.textContent = "Spot Pickup selected — S$0 delivery";
    promoFill.style.width = "100%";
  } else if (qualifiesFree) {
    promoLabel.textContent = "Unlocked FREE SG Islandwide Courier ✓";
    promoFill.style.width = "100%";
  } else {
    const remaining = FREE_SHIP_THRESHOLD - subtotal;
    promoLabel.textContent = `Add S$${remaining} more for FREE SG Courier`;
    promoFill.style.width = `${Math.min(100, (subtotal / FREE_SHIP_THRESHOLD) * 100)}%`;
  }

  cartSubtotal.textContent = `S$${subtotal}`;
  cartDelivery.textContent = fee === 0 ? "FREE (S$0)" : `S$${fee}`;
  cartTotal.textContent = `S$${subtotal + fee}`;
}

cartList.addEventListener("click", (e) => {
  const step = e.target.closest(".qty-step");
  if (step) {
    const idx = Number(step.dataset.i);
    const delta = Number(step.dataset.delta);
    bag[idx].qty += delta;
    if (bag[idx].qty <= 0) bag.splice(idx, 1);
    persist();
    renderBag();
    return;
  }

  const del = e.target.closest(".cart-del");
  if (del) {
    bag.splice(Number(del.dataset.i), 1);
    persist();
    renderBag();
  }
});

// Delivery Method Toggle
document.querySelectorAll(".ff-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".ff-btn").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    deliveryMode = btn.dataset.mode;
    pickupSpot.hidden = deliveryMode !== "pickup";
    renderBag();
  });
});

// Quick Spec Modal
document.querySelectorAll(".inspect-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const card = btn.closest(".garment-card");
    const titleEl = card.querySelector(".card-head h3");
    const addBtn = card.querySelector(".btn-cart-add");
    activeSpecCard = card;
    specTitle.textContent = titleEl.textContent.trim();
    specCode.textContent = card.dataset.spec;
    specFit.textContent = card.dataset.fit;
    if (addBtn && !addBtn.disabled && addBtn.dataset.price) {
      specPrice.textContent = addBtn.dataset.oldPrice
        ? `S$${addBtn.dataset.price} (was S$${addBtn.dataset.oldPrice} · ${addBtn.dataset.discount})`
        : `S$${addBtn.dataset.price}`;
      specAddBtn.disabled = false;
      specAddBtn.textContent = "ADD SELECTED SIZE TO BAG";
    } else {
      specPrice.textContent = "COMING SOON";
      specAddBtn.disabled = true;
      specAddBtn.textContent = "COMING SOON";
    }
    specModal.hidden = false;
  });
});

specAddBtn.addEventListener("click", () => {
  if (!activeSpecCard) return;
  const addBtn = activeSpecCard.querySelector(".btn-cart-add");
  if (!addBtn) return;
  const size = activeSpecCard.querySelector(".sz-btn.is-active")?.textContent || "M";
  addToBag(addBtn.dataset.name, size, Number(addBtn.dataset.price));
  specModal.hidden = true;
});

specClose.addEventListener("click", () => {
  specModal.hidden = true;
});

specModal.addEventListener("click", (e) => {
  if (e.target === specModal) specModal.hidden = true;
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!specModal.hidden) specModal.hidden = true;
  if (cartDrawer.classList.contains("is-open")) closeCart();
});

// Size Fit Spotlight & Cards
function selectFitSize(sizeKey) {
  const desc = FIT_DESCRIPTIONS[sizeKey];
  if (!desc) return;

  spotFitDesc.textContent = desc;

  document.querySelectorAll(".spotlight-img").forEach((img) => {
    img.classList.toggle("is-active", img.dataset.fitImg === sizeKey);
  });
  document.querySelectorAll(".fit-tab").forEach((tab) => {
    tab.classList.toggle("is-active", tab.dataset.size === sizeKey);
  });
  document.querySelectorAll(".size-card").forEach((card) => {
    card.classList.toggle("is-active", card.dataset.jumpSize === sizeKey);
  });
  document.querySelectorAll(".fit-table tbody tr").forEach((row) => {
    row.classList.toggle("is-highlight", row.dataset.row === sizeKey);
  });
}

document.querySelectorAll(".fit-tab").forEach((tab) => {
  tab.addEventListener("click", () => selectFitSize(tab.dataset.size));
});

document.querySelectorAll(".size-card").forEach((card) => {
  card.addEventListener("click", () => {
    selectFitSize(card.dataset.jumpSize);
    document.querySelector(".fit-spotlight").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
});

// Order History Render
function renderOrders() {
  orderHistoryEl.replaceChildren();
  if (orders.length === 0) {
    const empty = document.createElement("span");
    empty.textContent = "No local reservations logged yet.";
    orderHistoryEl.appendChild(empty);
    return;
  }

  orders.slice(0, 3).forEach((o) => {
    const row = document.createElement("div");
    const idEl = document.createElement("strong");
    idEl.textContent = o.id;
    row.append(idEl, ` — ${o.items} (${o.total}) · ${o.method}`);
    orderHistoryEl.appendChild(row);
  });
}

cartToggle.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);

cartCheckout.addEventListener("click", () => {
  if (bag.length === 0) {
    cartMsg.textContent = "Add 1ST COME, 1ST SERVE to reserve.";
    receiptBox.classList.remove("is-visible");
    return;
  }
  const subtotal = bag.reduce((sum, x) => sum + x.price * x.qty, 0);
  const fee = deliveryMode === "pickup" || subtotal >= FREE_SHIP_THRESHOLD ? 0 : COURIER_FEE;
  const totalStr = `S$${subtotal + fee}`;
  const id = `SKW-${Math.floor(1000 + Math.random() * 9000)}`;
  const itemSummary = bag.map((x) => `${x.name} [${x.size}] x${x.qty}`).join(", ");
  const via = deliveryMode === "pickup" ? `Pickup @ ${pickupSpot.value}` : "SG Courier";
  const noteText = riderNote.value.trim() ? ` · Note: ${riderNote.value.trim()}` : "";

  lastOrderId = id;
  orders.unshift({ id, items: itemSummary, total: totalStr, method: `${via}${noteText}` });
  bag = [];
  persist();
  renderBag();
  renderOrders();

  cartMsg.textContent = `Reserved via ${via}.`;
  receiptSummary.textContent = `ORDER ${id} · ${totalStr} · ${via}`;
  receiptBox.classList.add("is-visible");
  riderNote.value = "";
});

copyOrderBtn.addEventListener("click", () => {
  if (!lastOrderId) return;
  navigator.clipboard?.writeText(lastOrderId);
  copyOrderBtn.textContent = "COPIED ✓";
  setTimeout(() => {
    copyOrderBtn.textContent = "COPY ORDER ID";
  }, 1400);
});

renderBag();
renderOrders();