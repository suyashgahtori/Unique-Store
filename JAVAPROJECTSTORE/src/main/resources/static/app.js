const state = {
    products: [],
    category: "All gear",
    searchQuery: "",
    cart: JSON.parse(localStorage.getItem("uniqueSportsCart") || "{}"),
    orders: JSON.parse(localStorage.getItem("uniqueSportsOrders") || "[]"),
    couponInput: "",
    appliedCoupon: "",
    couponNotice: ""
};

document.documentElement.dataset.theme = localStorage.getItem("uniqueSportsTheme") === "dark" ? "dark" : "light";

function syncThemeToggle() {
    const isDark = document.documentElement.dataset.theme === "dark";
    const button = document.getElementById("theme-toggle");
    button.setAttribute("aria-pressed", String(isDark));
    button.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
    button.querySelector(".theme-icon").textContent = isDark ? "☀" : "☾";
    button.querySelector(".theme-label").textContent = isDark ? "Light mode" : "Dark mode";
    document.querySelector('meta[name="theme-color"]').content = isDark ? "#0c130f" : "#f6f5f0";
}

const money = value => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
}).format(value);
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const saveCart = () => localStorage.setItem("uniqueSportsCart", JSON.stringify(state.cart));
const toast = message => {
    const element = document.getElementById("toast");
    element.textContent = message;
    element.classList.add("show");
    setTimeout(() => element.classList.remove("show"), 2300);
};

async function loadProducts() {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error("We couldn't load the collection. Please refresh the page.");
    state.products = await response.json();
    renderCategories();
    renderProducts();
    renderBag();
}

function renderCategories() {
    const categories = ["All gear", ...new Set(state.products.map(product => product.category))];
    document.getElementById("category-filters").innerHTML = categories.map(category =>
        `<button class="category-chip ${category === state.category ? "active" : ""}" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`
    ).join("");
}

function renderProducts() {
    const query = state.searchQuery.toLocaleLowerCase();
    const products = state.products.filter(product => {
        const matchesCategory = state.category === "All gear" || product.category === state.category;
        const matchesSearch = `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase().includes(query);
        return matchesCategory && matchesSearch;
    });
    document.getElementById("results-count").textContent = `${products.length} ${products.length === 1 ? "item" : "items"}`;
    document.getElementById("product-grid").innerHTML = products.length ? products.map(product => `
        <article class="product-card">
            <div class="product-image">
                <img src="${escapeHtml(product.imageUrl)}" alt="${escapeHtml(product.name)}" loading="lazy">
                <span class="product-category">${escapeHtml(product.category)}</span>
                <button class="add-button" data-add="${product.id}" aria-label="Add ${escapeHtml(product.name)} to bag" ${product.stock < 1 ? "disabled" : ""}>+</button>
            </div>
            <div class="product-info">
                <h3>${escapeHtml(product.name)}</h3>
                <p>${escapeHtml(product.description)}</p>
                <div class="product-meta"><span class="product-price">${money(product.price)}</span>
                    <span class="stock-note">${product.stock > 0 ? `${product.stock} in stock` : "Sold out"}</span></div>
            </div>
        </article>`).join("") : `<div class="no-results"><span>⌕</span><h3>No gear found</h3><p>Try another search or choose a different category.</p></div>`;
}

function cartLines() {
    return Object.entries(state.cart).map(([id, quantity]) => {
        const product = state.products.find(item => item.id === Number(id));
        return product ? { product, quantity } : null;
    }).filter(Boolean);
}

function renderBag() {
    const lines = cartLines();
    const count = lines.reduce((sum, line) => sum + line.quantity, 0);
    const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
    const discount = state.appliedCoupon === "WELCOME10" ? Math.round(subtotal * 10) / 100 : 0;
    document.getElementById("cart-count").textContent = count;
    document.getElementById("bag-count").textContent = `(${count})`;
    document.getElementById("bag-items").innerHTML = lines.length ? lines.map(({ product, quantity }) => `
        <article class="bag-item">
            <img src="${escapeHtml(product.imageUrl)}" alt="${escapeHtml(product.name)}">
            <div class="bag-item-details">
                <span class="product-category-text">${escapeHtml(product.category)}</span>
                <h2>${escapeHtml(product.name)}</h2>
                <p>${escapeHtml(product.description)}</p>
                <div class="qty-control"><button type="button" data-qty="${product.id}" data-change="-1" aria-label="Decrease quantity">−</button>
                    <span>${quantity}</span><button type="button" data-qty="${product.id}" data-change="1" aria-label="Increase quantity">+</button></div>
            </div>
            <div class="bag-item-end"><strong>${money(product.price * quantity)}</strong><button type="button" class="remove-item" data-remove="${product.id}">Remove</button></div>
        </article>`).join("") : `<div class="bag-empty"><span class="empty-bag-mark">⌑</span><h2>Your bag is waiting.</h2><p>Add a few cricket essentials and they’ll show up here.</p><a class="button button-dark" href="#shop">Explore the collection <span>→</span></a></div>`;

    document.getElementById("bag-subtotal").textContent = money(subtotal);
    document.getElementById("bag-discount").textContent = `− ${money(discount)}`;
    document.getElementById("bag-total").textContent = money(subtotal - discount);
    document.getElementById("coupon-code").value = state.couponInput;
    const couponMessage = document.getElementById("coupon-message");
    couponMessage.textContent = state.couponNotice || "WELCOME10 gives new customers 10% off.";
    couponMessage.classList.toggle("success", Boolean(state.appliedCoupon));
    document.getElementById("place-order").disabled = lines.length === 0;
}

async function renderOrders() {
    const container = document.getElementById("orders-list");
    if (!state.orders.length) {
        container.innerHTML = `<div class="orders-empty"><h2>No orders just yet.</h2><p>Your placed orders will appear here, ready to track or cancel.</p><a class="button button-dark" href="#shop">Shop cricket gear <span>→</span></a></div>`;
        return;
    }

    const orders = await Promise.all(state.orders.map(async id => {
        const response = await fetch(`/api/orders/${id}`);
        return response.ok ? response.json() : null;
    }));
    const availableOrders = orders.filter(Boolean);
    container.innerHTML = availableOrders.length ? `<div class="orders-list">${availableOrders.map(order => `
        <article class="order-card">
            <div class="order-card-heading"><div><span class="eyebrow">ORDER #${order.id}</span><strong>${new Date(order.createdAt).toLocaleDateString()}</strong></div>
                <span class="order-status ${order.status === "CANCELLED" ? "cancelled" : ""}">${escapeHtml(order.status)}</span></div>
            <div class="order-products">${order.items.map(item => `<div><span>${escapeHtml(item.productName)} × ${item.quantity}</span><strong>${money(item.unitPrice * item.quantity)}</strong></div>`).join("")}</div>
            <div class="order-card-footer"><span>${escapeHtml(order.paymentMethod.replaceAll("_", " "))}</span><strong>${money(order.total)}</strong>
                ${order.status === "CONFIRMED" ? `<button type="button" class="cancel-order" data-cancel-order="${order.id}">Cancel order</button>` : ""}</div>
        </article>`).join("")}</div>` : `<div class="orders-empty"><h2>No recent orders found.</h2><p>Orders placed on this device will appear here.</p><a class="button button-dark" href="#shop">Shop cricket gear <span>→</span></a></div>`;
}

function renderRoute() {
    const route = location.hash.slice(1);
    const isBag = route === "bag";
    const isOrders = route === "orders";
    document.getElementById("home-view").hidden = isBag || isOrders;
    document.getElementById("bag-view").hidden = !isBag;
    document.getElementById("orders-view").hidden = !isOrders;

    if (isBag) {
        renderBag();
        window.scrollTo(0, 0);
    } else if (isOrders) {
        renderOrders();
        window.scrollTo(0, 0);
    } else if (route) {
        requestAnimationFrame(() => document.getElementById(route)?.scrollIntoView());
    } else {
        window.scrollTo(0, 0);
    }
}

document.addEventListener("click", async event => {
    const category = event.target.closest("[data-category]");
    if (category) {
        state.category = category.dataset.category;
        renderCategories();
        renderProducts();
    }
    const add = event.target.closest("[data-add]");
    if (add) {
        const id = add.dataset.add;
        const product = state.products.find(item => item.id === Number(id));
        if (state.cart[id] >= product.stock) return toast("That's all the available stock for this item.");
        state.cart[id] = (state.cart[id] || 0) + 1;
        saveCart();
        renderBag();
        toast(`${product.name} added to your bag`);
    }
    const quantity = event.target.closest("[data-qty]");
    if (quantity) {
        const id = quantity.dataset.qty;
        const next = (state.cart[id] || 0) + Number(quantity.dataset.change);
        const product = state.products.find(item => item.id === Number(id));
        if (next > product.stock) return toast("That's all the available stock for this item.");
        if (next < 1) delete state.cart[id]; else state.cart[id] = next;
        saveCart();
        renderBag();
    }
    const remove = event.target.closest("[data-remove]");
    if (remove) {
        delete state.cart[remove.dataset.remove];
        saveCart();
        renderBag();
    }
    if (event.target.closest("#apply-coupon")) {
        const code = document.getElementById("coupon-code").value.trim().toUpperCase();
        state.couponInput = code;
        state.appliedCoupon = code === "WELCOME10" ? code : "";
        state.couponNotice = !code ? "Enter a coupon code to apply it."
            : state.appliedCoupon ? "10% preview applied. We’ll confirm first-order eligibility with your email."
                : "That coupon code isn’t valid.";
        renderBag();
    }
    const cancel = event.target.closest("[data-cancel-order]");
    if (cancel) await cancelOrder(cancel.dataset.cancelOrder, cancel);
});

document.getElementById("theme-toggle").addEventListener("click", () => {
    const isDark = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    localStorage.setItem("uniqueSportsTheme", isDark ? "dark" : "light");
    syncThemeToggle();
});

document.getElementById("product-search").addEventListener("input", event => {
    state.searchQuery = event.target.value.trim();
    renderProducts();
});

document.getElementById("coupon-code").addEventListener("input", event => {
    state.couponInput = event.target.value;
    state.appliedCoupon = "";
    state.couponNotice = "";
});

syncThemeToggle();

document.getElementById("checkout-form").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const message = document.getElementById("form-message");
    const submit = form.querySelector("[type=submit]");
    const data = Object.fromEntries(new FormData(form));
    const payload = {
        ...data,
        couponCode: state.appliedCoupon || null,
        items: cartLines().map(({ product, quantity }) => ({ productId: product.id, quantity }))
    };
    submit.disabled = true;
    message.textContent = "";
    message.classList.remove("success");
    try {
        const response = await fetch("/api/orders", {
            method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "We couldn't place your order.");
        state.orders.unshift(result.id);
        state.orders = state.orders.slice(0, 10);
        localStorage.setItem("uniqueSportsOrders", JSON.stringify(state.orders));
        state.cart = {};
        state.couponInput = "";
        state.appliedCoupon = "";
        state.couponNotice = "";
        saveCart();
        form.reset();
        await loadProducts();
        location.hash = "orders";
        await renderOrders();
        toast(`Order #${result.id} placed — total ${money(result.total)}`);
    } catch (error) {
        message.textContent = error.message;
    } finally {
        submit.disabled = cartLines().length === 0;
    }
});

async function cancelOrder(id, button) {
    button.disabled = true;
    try {
        const response = await fetch(`/api/orders/${id}/cancel`, { method: "POST" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Order cancellation failed.");
        await renderOrders();
        await loadProducts();
        toast(`Order #${id} cancelled. Stock has been updated.`);
    } catch (error) {
        button.disabled = false;
        toast(error.message);
    }
}

window.addEventListener("hashchange", renderRoute);
loadProducts().then(() => {
    renderRoute();
    renderOrders();
}).catch(error => {
    document.getElementById("product-grid").innerHTML = `<p class="loading">${escapeHtml(error.message)}</p>`;
});
