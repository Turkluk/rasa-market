// RASA MARKET — frontend SPA + localStorage backend (orange theme)
const App = (() => {
  const CAT_LABELS = {
    market: { name: "Süpermarket" },
    elektronik: { name: "Elektronik" },
    moda: { name: "Moda" },
    kozmetik: { name: "Kozmetik & Kişisel Bakım" },
    kitap: { name: "Kitap" },
    ev: { name: "Ev & Yaşam" },
  };
  const SUBCAT_LABELS = {
    "meyve-sebze": "Meyve & Sebze","sut-kahvalti": "Süt & Kahvaltılık","temel-gida": "Temel Gıda",
    "icecek": "İçecek","atistirmalik": "Atıştırmalık","temizlik": "Temizlik",
    "telefon": "Telefon","bilgisayar": "Bilgisayar","ses-kulaklik": "Ses & Kulaklık",
    "tv-goruntu": "TV & Görüntü","oyun-konsol": "Oyun & Konsol","giyilebilir": "Akıllı Saat",
    "tablet": "Tablet","foto-kamera": "Foto & Kamera","aksesuar": "Aksesuar",
    "erkek-giyim": "Erkek Giyim","kadin-giyim": "Kadın Giyim","cocuk-giyim": "Çocuk Giyim",
    "aksesuar-moda": "Moda Aksesuar","parfum": "Parfüm","sac-bakim": "Saç Bakım",
    "makyaj": "Makyaj","cilt-bakim": "Cilt Bakım","kitap-genel": "Kitap",
    "mutfak-aletleri": "Mutfak Aletleri","kucuk-ev-aletleri": "Ev Aletleri","ev-tekstili": "Ev Tekstili",
  };
  const STORE = { users: "rasa_users", session: "rasa_session", cart: "rasa_cart", fav: "rasa_fav", reviews: "rasa_reviews", orders: "rasa_orders" };
  const fmt = (n) => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(n);
  const icon = (id, cls = "ic") => `<svg class="${cls}"><use href="#${id}"/></svg>`;

  let PRODUCTS = [];
  let currentCat = "all", currentSub = "all", currentProduct = null, currentRating = 5, searchQuery = "";

  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  async function init() {
    const res = await fetch("products.json");
    PRODUCTS = await res.json();
    bindEvents();
    updateCartCount();
    updateAccountBtn();
    renderHome();
  }

  function bindEvents() {
    document.querySelectorAll(".cat-link").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        currentCat = a.dataset.cat; currentSub = "all"; searchQuery = "";
        document.getElementById("searchInput").value = "";
        document.querySelectorAll(".cat-link").forEach((x) => x.classList.remove("active"));
        a.classList.add("active");
        if (currentCat === "all") renderHome(); else renderProducts();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
    document.querySelectorAll(".logo").forEach((l) =>
      l.addEventListener("click", (e) => { e.preventDefault(); selectCat("all"); })
    );
    document.getElementById("accountBtn").addEventListener("click", (e) => {
      e.preventDefault();
      const sess = load(STORE.session, null);
      if (sess) openAccount("info"); else openModal("authModal");
    });
    document.getElementById("cartBtn").addEventListener("click", (e) => { e.preventDefault(); openCart(); });
    document.getElementById("favBtn").addEventListener("click", (e) => { e.preventDefault(); showFavorites(); });
    document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => switchTab(t.dataset.tab)));
    document.getElementById("modalBackdrop").addEventListener("click", closeAllModals);
  }

  function renderHome() {
    const main = document.getElementById("main");
    // Build 18 round subcategory tiles, top by product count
    const subCount = {};
    PRODUCTS.forEach(p => subCount[p.subcat] = (subCount[p.subcat] || 0) + 1);
    const topSubs = Object.entries(subCount).sort((a,b)=>b[1]-a[1]).slice(0,18).map(([s])=>s);

    main.innerHTML = `
      <h2 class="section-title">Kategoriler <small>${PRODUCTS.length} ürün</small></h2>
      <div class="cat-circles">
        ${topSubs.map(s => `
          <div class="cat-circle" onclick="App.selectSubFromHome('${s}')">
            <div class="circ"><img src="cats/${s}.jpg" alt="${SUBCAT_LABELS[s]||s}" loading="lazy" onerror="this.style.display='none'" /></div>
            <div class="label">${SUBCAT_LABELS[s] || s}</div>
          </div>`).join("")}
      </div>

      <h2 class="section-title" id="productsAnchor">Öne Çıkan Ürünler</h2>
      <div class="products-grid" id="productsGrid"></div>
    `;
    const featured = [...PRODUCTS].sort((a, b) => b.rating - a.rating).slice(0, 24);
    renderProductGrid(featured);
  }

  function selectSubFromHome(sub) {
    // find which cat owns this sub
    const p = PRODUCTS.find(x => x.subcat === sub);
    if (!p) return;
    currentCat = p.cat; currentSub = sub; searchQuery = "";
    document.querySelectorAll(".cat-link").forEach(x => x.classList.toggle("active", x.dataset.cat === currentCat));
    renderProducts();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderProducts() {
    const main = document.getElementById("main");
    let list = PRODUCTS;
    if (currentCat !== "all") list = list.filter((p) => p.cat === currentCat);
    if (currentSub !== "all") list = list.filter((p) => p.subcat === currentSub);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q));
    }
    const title = searchQuery
      ? `"${searchQuery}" için ${list.length} sonuç`
      : currentCat === "all" ? "Tüm Ürünler" : CAT_LABELS[currentCat].name;

    let subBar = "";
    if (currentCat !== "all" && !searchQuery) {
      const subs = [...new Set(PRODUCTS.filter(p => p.cat === currentCat).map(p => p.subcat))];
      subBar = `
        <div class="subcat-bar">
          <span class="subcat-chip ${currentSub === 'all' ? 'active' : ''}" onclick="App.selectSub('all')">Tümü</span>
          ${subs.map(s => `<span class="subcat-chip ${currentSub === s ? 'active' : ''}" onclick="App.selectSub('${s}')">${SUBCAT_LABELS[s] || s}</span>`).join("")}
        </div>`;
    }

    main.innerHTML = `
      <h2 class="section-title">${title} <small>${list.length} ürün</small></h2>
      ${subBar}
      ${list.length === 0 ? '<p style="text-align:center;padding:48px;color:#8a96a3;">Ürün bulunamadı.</p>' : ''}
      <div class="products-grid" id="productsGrid"></div>
    `;
    renderProductGrid(list);
  }

  function renderProductGrid(list) {
    const grid = document.getElementById("productsGrid");
    if (!grid) return;
    grid.innerHTML = list.map((p) => {
      const discount = Math.round((1 - p.price / p.old) * 100);
      return `
        <div class="product-card" onclick="App.openProduct(${p.id})">
          ${discount > 0 ? `<span class="discount-badge">%${discount}</span>` : ""}
          <div class="img"><img src="images/${p.id}.jpg" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.style.opacity=.3;this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect width=%22100%22 height=%22100%22 fill=%22%23fff4e8%22/><text x=%2250%22 y=%2255%22 text-anchor=%22middle%22 fill=%22%23f27a1a%22 font-size=%2210%22>RASA</text></svg>'" /></div>
          <div class="body">
            <div class="name">${escapeHtml(p.name)}</div>
            <div class="rating"><span class="stars">${stars(p.rating)}</span> <span>${p.rating.toFixed(1)}</span></div>
            <div class="prices">
              ${p.old > p.price ? `<div class="old">${fmt(p.old)}</div>` : ""}
              <div class="price">${fmt(p.price)}</div>
            </div>
            <button class="add-btn" onclick="event.stopPropagation();App.addToCart(${p.id})">${icon('ic-cart')} Sepete Ekle</button>
          </div>
        </div>`;
    }).join("");
  }

  function openProduct(id) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return;
    currentProduct = p;
    window.scrollTo({ top: 0, behavior: "smooth" });
    const reviews = load(STORE.reviews, {})[id] || [];
    const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : p.rating;
    const discount = Math.round((1 - p.price / p.old) * 100);

    document.getElementById("main").innerHTML = `
      <a href="#" class="back-btn" onclick="App.back();return false;">← Geri Dön</a>
      <div class="detail">
        <div class="detail-img-wrap"><img src="images/${p.id}.jpg" alt="${escapeHtml(p.name)}" class="detail-img" /></div>
        <div class="detail-info">
          <h1>${escapeHtml(p.name)}</h1>
          <div class="detail-rating">
            <span class="stars">${stars(avgRating)}</span>
            <span>${avgRating.toFixed(1)} (${reviews.length} değerlendirme)</span>
            <span>·</span><span>Stok: ${p.stock}</span>
          </div>
          <div class="detail-prices">
            ${p.old > p.price ? `<div class="detail-old">${fmt(p.old)}</div>` : ""}
            <div><span class="detail-price">${fmt(p.price)}</span>${discount > 0 ? `<span class="detail-discount">%${discount} İNDİRİM</span>` : ""}</div>
          </div>
          <p class="detail-desc">${escapeHtml(p.desc)}</p>
          <div class="qty-row">
            <span>Adet:</span>
            <button class="qty-btn" onclick="App.changeQty(-1)">−</button>
            <span class="qty-val" id="qtyVal">1</span>
            <button class="qty-btn" onclick="App.changeQty(1)">+</button>
          </div>
          <button class="btn-primary" onclick="App.addToCart(${p.id}, +document.getElementById('qtyVal').textContent)">${icon('ic-cart')} Sepete Ekle</button>
          <button class="btn-secondary" onclick="App.toggleFav(${p.id})">${icon('ic-heart')} ${isFav(p.id) ? "Favorilerden Çıkar" : "Favorilere Ekle"}</button>
        </div>
      </div>

      <div class="reviews">
        <h2>Müşteri Yorumları (${reviews.length})</h2>
        ${reviews.length === 0 ? '<p style="color:#8a96a3;padding:8px 0;">Henüz yorum yok. İlk yorumu siz yapın!</p>' : ""}
        ${reviews.map((r) => `
          <div class="review">
            <div class="review-head">
              <span class="review-user">${escapeHtml(r.user)}</span>
              <span class="review-stars">${stars(r.rating)}</span>
            </div>
            <div class="review-text">${escapeHtml(r.text)}</div>
            <div style="font-size:11px;color:#8a96a3;margin-top:6px;">${r.date}</div>
          </div>`).join("")}
        ${renderReviewForm()}
      </div>
    `;
  }

  function renderReviewForm() {
    const sess = load(STORE.session, null);
    if (!sess) {
      return `<p style="margin-top:18px;color:#4a5663;padding-top:18px;border-top:1px solid #ececec;">Yorum yapmak için <a href="#" onclick="App.openModal('authModal');return false;" style="color:#f27a1a;font-weight:600;">giriş yapın</a>.</p>`;
    }
    currentRating = 5;
    return `
      <form class="review-form" onsubmit="App.submitReview(event)">
        <h3>Değerlendirmenizi Yazın</h3>
        <div class="star-input" id="starInput">
          ${[1,2,3,4,5].map(n => `<span data-n="${n}" class="active" onclick="App.setRating(${n})">${icon('ic-star')}</span>`).join("")}
        </div>
        <textarea name="text" placeholder="Ürün hakkındaki düşüncelerinizi paylaşın..." required></textarea>
        <button type="submit" class="btn-primary">Yorumu Gönder</button>
      </form>`;
  }
  function setRating(n) {
    currentRating = n;
    document.querySelectorAll("#starInput span").forEach((s) => s.classList.toggle("active", +s.dataset.n <= n));
  }
  function submitReview(e) {
    e.preventDefault();
    const sess = load(STORE.session, null);
    if (!sess || !currentProduct) return;
    const text = e.target.text.value.trim(); if (!text) return;
    const all = load(STORE.reviews, {});
    all[currentProduct.id] = all[currentProduct.id] || [];
    all[currentProduct.id].unshift({
      user: sess.name, rating: currentRating, text,
      date: new Date().toLocaleDateString("tr-TR"),
    });
    save(STORE.reviews, all);
    toast("Yorumunuz eklendi!", "success");
    openProduct(currentProduct.id);
  }

  // CART
  function addToCart(id, qty = 1) {
    const cart = load(STORE.cart, []);
    const ex = cart.find((c) => c.id === id);
    if (ex) ex.qty += qty; else cart.push({ id, qty });
    save(STORE.cart, cart); updateCartCount();
    const p = PRODUCTS.find((x) => x.id === id);
    toast(`"${p.name}" sepete eklendi`, "success");
  }
  function changeCartQty(id, delta) {
    const cart = load(STORE.cart, []);
    const it = cart.find((c) => c.id === id); if (!it) return;
    it.qty += delta; if (it.qty <= 0) return removeFromCart(id);
    save(STORE.cart, cart); openCart(); updateCartCount();
  }
  function removeFromCart(id) {
    let cart = load(STORE.cart, []).filter((c) => c.id !== id);
    save(STORE.cart, cart); openCart(); updateCartCount();
  }
  function updateCartCount() {
    const c = load(STORE.cart, []).reduce((s, i) => s + i.qty, 0);
    document.getElementById("cartCount").textContent = c;
  }
  function openCart() {
    const cart = load(STORE.cart, []);
    const items = cart.map((c) => ({ ...c, p: PRODUCTS.find((x) => x.id === c.id) })).filter((x) => x.p);
    const total = items.reduce((s, i) => s + i.p.price * i.qty, 0);
    const html = items.length === 0 ? `
      <div class="cart-empty">${icon('ic-cart')}<h3>Sepetiniz boş</h3><p>Alışverişe başlamak için ürünleri keşfedin.</p></div>` : `
      ${items.map(i => `
        <div class="cart-item">
          <img src="images/${i.p.id}.jpg" alt="${escapeHtml(i.p.name)}" />
          <div><div class="ci-name">${escapeHtml(i.p.name)}</div><div class="ci-price">${fmt(i.p.price)}</div></div>
          <div class="ci-qty"><button onclick="App.changeCartQty(${i.id},-1)">−</button><span>${i.qty}</span><button onclick="App.changeCartQty(${i.id},1)">+</button></div>
          <button class="ci-remove" onclick="App.removeFromCart(${i.id})">${icon('ic-trash')}</button>
        </div>`).join("")}
      <div class="cart-total"><span>Toplam:</span><span>${fmt(total)}</span></div>
      <button class="btn-primary" onclick="App.checkout()">Siparişi Tamamla</button>`;
    document.getElementById("cartContent").innerHTML = html;
    openModal("cartModal");
  }
  function checkout() {
    const sess = load(STORE.session, null);
    if (!sess) { closeModal("cartModal"); toast("Sipariş için giriş yapmalısınız", "error"); pendingAfterLogin = "orders"; openModal("authModal"); return; }
    const cart = load(STORE.cart, []);
    const items = cart.map((c) => ({ ...c, p: PRODUCTS.find((x) => x.id === c.id) })).filter((x) => x.p);
    const total = items.reduce((s, i) => s + i.p.price * i.qty, 0);
    const orders = load(STORE.orders, {});
    const userOrders = orders[sess.email] || [];
    userOrders.unshift({
      id: "RM" + Date.now().toString().slice(-8),
      date: new Date().toLocaleDateString("tr-TR"),
      status: "Hazırlanıyor",
      total,
      items: items.map(i => ({ id: i.p.id, name: i.p.name, price: i.p.price, qty: i.qty })),
    });
    orders[sess.email] = userOrders;
    save(STORE.orders, orders);
    save(STORE.cart, []); updateCartCount(); closeModal("cartModal");
    toast("Siparişiniz alındı. Teşekkürler!", "success");
    openAccount("orders");
  }

  function isFav(id) { return load(STORE.fav, []).includes(id); }
  function toggleFav(id) {
    let fav = load(STORE.fav, []);
    if (fav.includes(id)) { fav = fav.filter(x => x !== id); toast("Favorilerden çıkarıldı"); }
    else { fav.push(id); toast("Favorilere eklendi", "success"); }
    save(STORE.fav, fav);
    if (currentProduct && currentProduct.id === id) openProduct(id);
  }
  function showFavorites() {
    const fav = load(STORE.fav, []);
    const list = PRODUCTS.filter(p => fav.includes(p.id));
    document.getElementById("main").innerHTML = `
      <h2 class="section-title">Favorilerim <small>${list.length} ürün</small></h2>
      ${list.length === 0 ? '<p style="text-align:center;padding:48px;color:#8a96a3;">Henüz favoriniz yok.</p>' : ''}
      <div class="products-grid" id="productsGrid"></div>`;
    renderProductGrid(list);
  }

  function switchTab(tab) {
    document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.tab === tab));
    document.querySelectorAll(".auth-form").forEach(f => f.classList.remove("active"));
    document.getElementById(tab + "Form").classList.add("active");
  }
  let pendingAfterLogin = null;
  function afterAuth() {
    if (pendingAfterLogin === "orders") { pendingAfterLogin = null; openAccount("orders"); }
    else if (pendingAfterLogin === "account") { pendingAfterLogin = null; openAccount("info"); }
    else { pendingAfterLogin = null; }
  }
  function register(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const user = { name: fd.get("name").trim(), email: fd.get("email").trim().toLowerCase(), password: fd.get("password") };
    const users = load(STORE.users, []);
    if (users.find(u => u.email === user.email)) { toast("Bu e-posta zaten kayıtlı", "error"); return; }
    users.push(user); save(STORE.users, users);
    save(STORE.session, { name: user.name, email: user.email });
    closeModal("authModal"); updateAccountBtn();
    toast(`Hoş geldiniz, ${user.name}!`, "success"); e.target.reset();
    afterAuth();
  }
  function login(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const email = fd.get("email").trim().toLowerCase(); const password = fd.get("password");
    const u = load(STORE.users, []).find(x => x.email === email && x.password === password);
    if (!u) { toast("E-posta veya şifre hatalı", "error"); return; }
    save(STORE.session, { name: u.name, email: u.email });
    closeModal("authModal"); updateAccountBtn();
    toast(`Tekrar hoş geldiniz, ${u.name}!`, "success"); e.target.reset();
    afterAuth();
  }
  function logout() {
    localStorage.removeItem(STORE.session);
    updateAccountBtn();
    toast("Çıkış yapıldı");
    selectCat("all");
  }
  function updateAccountBtn() {
    const sess = load(STORE.session, null);
    document.getElementById("accountBtn").querySelector(".label").textContent =
      sess ? "Hesabım (" + sess.name.split(" ")[0] + ")" : "Giriş Yap";
  }

  function openOrders() {
    const sess = load(STORE.session, null);
    if (!sess) { pendingAfterLogin = "orders"; openModal("authModal"); return; }
    openAccount("orders");
  }

  function openAccount(tab = "info") {
    const sess = load(STORE.session, null);
    if (!sess) { pendingAfterLogin = "account"; openModal("authModal"); return; }
    const orders = (load(STORE.orders, {})[sess.email]) || [];
    const favs = PRODUCTS.filter(p => load(STORE.fav, []).includes(p.id));
    const initial = sess.name.trim().charAt(0).toUpperCase();

    let panel = "";
    if (tab === "info") {
      panel = `
        <h2>Hesap Bilgilerim</h2>
        <div class="info-row"><span class="k">Ad Soyad</span><span class="v">${escapeHtml(sess.name)}</span></div>
        <div class="info-row"><span class="k">E-posta</span><span class="v">${escapeHtml(sess.email)}</span></div>
        <div class="info-row"><span class="k">Toplam Sipariş</span><span class="v">${orders.length}</span></div>
        <div class="info-row"><span class="k">Favori Ürün</span><span class="v">${favs.length}</span></div>
      `;
    } else if (tab === "orders") {
      panel = `
        <h2>Siparişlerim (${orders.length})</h2>
        ${orders.length === 0 ? `<div class="empty-state">${icon('ic-cart')}<h3 style="margin:12px 0 4px;">Henüz siparişiniz yok</h3><p>Alışverişe başlamak için ürünleri keşfedin.</p></div>` : ""}
        ${orders.map(o => `
          <div class="order-card">
            <div class="order-head">
              <div>
                <div class="oid">Sipariş #${o.id}</div>
                <div class="odate">${o.date}</div>
              </div>
              <span class="order-status">${o.status}</span>
            </div>
            <div class="order-items">
              ${o.items.map(it => `
                <div class="order-item">
                  <img src="images/${it.id}.jpg" alt="${escapeHtml(it.name)}" onerror="this.style.opacity=.3" />
                  <div class="oi-name">${escapeHtml(it.name)}</div>
                  <div class="oi-qty">${it.qty} adet</div>
                  <div style="font-weight:600;">${fmt(it.price * it.qty)}</div>
                </div>`).join("")}
            </div>
            <div class="order-foot"><span>Toplam</span><span>${fmt(o.total)}</span></div>
          </div>`).join("")}
      `;
    } else if (tab === "favs") {
      panel = `
        <h2>Favorilerim (${favs.length})</h2>
        ${favs.length === 0 ? `<div class="empty-state">${icon('ic-heart')}<h3 style="margin:12px 0 4px;">Henüz favoriniz yok</h3></div>` : ""}
        <div class="products-grid" id="productsGrid"></div>
      `;
    }

    document.getElementById("main").innerHTML = `
      <div class="account-wrap">
        <aside class="account-side">
          <div class="user-chip">
            <div class="avatar">${initial}</div>
            <div>
              <div class="uname">${escapeHtml(sess.name)}</div>
              <div class="uemail">${escapeHtml(sess.email)}</div>
            </div>
          </div>
          <button class="account-tab ${tab==='info'?'active':''}" onclick="App.openAccount('info')">${icon('ic-user')} Bilgilerim</button>
          <button class="account-tab ${tab==='orders'?'active':''}" onclick="App.openAccount('orders')">${icon('ic-cart')} Siparişlerim</button>
          <button class="account-tab ${tab==='favs'?'active':''}" onclick="App.openAccount('favs')">${icon('ic-heart')} Favorilerim</button>
          <button class="account-tab danger" onclick="App.logout()">${icon('ic-close')} Çıkış Yap</button>
        </aside>
        <section class="account-main">${panel}</section>
      </div>
    `;
    if (tab === "favs") renderProductGrid(favs);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openModal(id) {
    document.getElementById("modalBackdrop").classList.add("show");
    document.getElementById(id).classList.add("show");
  }
  function closeModal(id) {
    document.getElementById(id).classList.remove("show");
    if (!document.querySelector(".modal.show")) document.getElementById("modalBackdrop").classList.remove("show");
  }
  function closeAllModals() {
    document.querySelectorAll(".modal").forEach(m => m.classList.remove("show"));
    document.getElementById("modalBackdrop").classList.remove("show");
  }

  let qty = 1;
  function changeQty(d) { qty = Math.max(1, qty + d); document.getElementById("qtyVal").textContent = qty; }
  function back() { qty = 1; if (currentCat === "all" && !searchQuery) renderHome(); else renderProducts(); }
  function selectCat(c) {
    currentCat = c; currentSub = "all"; searchQuery = "";
    document.querySelectorAll(".cat-link").forEach(x => x.classList.toggle("active", x.dataset.cat === c));
    if (c === "all") renderHome(); else renderProducts();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function selectSub(s) { currentSub = s; renderProducts(); }
  function search(q) {
    searchQuery = q.trim();
    if (!searchQuery && currentCat === "all") { renderHome(); return; }
    renderProducts();
  }
  function scrollToProducts() {
    const el = document.getElementById("productsAnchor");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }
  function stars(r) {
    const full = Math.round(r);
    return Array.from({length: 5}, (_, i) =>
      `<svg class="ic"${i >= full ? ' style="color:#d6dde4"' : ''}><use href="#ic-star"/></svg>`).join("");
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  let toastTimer;
  function toast(msg, type = "") {
    const t = document.getElementById("toast");
    t.textContent = msg; t.className = "toast show " + type;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2500);
  }

  // === HERO BANNER CAROUSEL ===
  let heroIdx = 0, heroTimer = null;
  function heroGo(i) {
    const slides = document.querySelectorAll(".hero-slide");
    const dots = document.querySelectorAll(".hero-dot");
    if (!slides.length) return;
    heroIdx = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("active", k === heroIdx));
    dots.forEach((d, k) => d.classList.toggle("active", k === heroIdx));
  }
  function heroNext() { heroGo(heroIdx + 1); heroRestart(); }
  function heroPrev() { heroGo(heroIdx - 1); heroRestart(); }
  function heroRestart() { clearInterval(heroTimer); heroTimer = setInterval(() => heroGo(heroIdx + 1), 5000); }
  function filterCategory(cat) { selectCat(cat); scrollToProducts(); }
  setTimeout(heroRestart, 100);

  return {
    init, openProduct, addToCart, changeQty, back, selectCat, selectSub, selectSubFromHome, search,
    openModal, closeModal, switchTab, login, register, logout,
    changeCartQty, removeFromCart, checkout, toggleFav, setRating, submitReview,
    scrollToProducts, heroGo, heroNext, heroPrev, filterCategory,
    openAccount, openOrders,
  };
})();

document.addEventListener("DOMContentLoaded", App.init);

// === SIDE BANNER COUNTDOWN ===
(function () {
  const KEY = "rasa_promo_deadline";
  const HOURS = 24;
  let deadline = parseInt(localStorage.getItem(KEY) || "0", 10);
  if (!deadline || deadline < Date.now()) {
    deadline = Date.now() + HOURS * 3600 * 1000;
    localStorage.setItem(KEY, String(deadline));
  }
  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    const h = document.getElementById("cdH");
    const m = document.getElementById("cdM");
    const s = document.getElementById("cdS");
    if (!h) return;
    let diff = Math.max(0, deadline - Date.now());
    if (diff === 0) {
      deadline = Date.now() + HOURS * 3600 * 1000;
      localStorage.setItem(KEY, String(deadline));
      diff = deadline - Date.now();
    }
    const totalSec = Math.floor(diff / 1000);
    h.textContent = pad(Math.floor(totalSec / 3600));
    m.textContent = pad(Math.floor((totalSec % 3600) / 60));
    s.textContent = pad(totalSec % 60);
  }
  tick();
  setInterval(tick, 1000);
})();
