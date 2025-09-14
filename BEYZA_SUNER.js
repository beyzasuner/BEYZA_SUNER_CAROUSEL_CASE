;(() => {
  "use strict";

  // basit ayarlar
  const API_URL = "https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json";
  const LS_PRODUCTS = "ebk_products_v1";
  const LS_FAVS = "ebk_favorites_v1";
  const ROOT_ID = "ebk-carousel-root";
  const HEADING_TEXT = "Beğenebileceğinizi düşündüklerimiz";

  // ufak yardımcılar
  const $ = (s) => document.querySelector(s);
// sadece ana sayfada çalışsın
  function isHome() {
    if ("__IS_HOME__" in window) return Boolean(window.__IS_HOME__);
    const p = ((location && location.pathname) || "/").replace(/\/+$/, "") + "/";
    return p === "/" || p === "/tr/" || p === "/tr-TR/" || p === "/en/" || p === "/en-US/";
  }
// fiyatları tek yerden formatlıyorum
  function tl(n) {
    return `${Number(n).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL`;
  }
// favorileri localStorage’ta tutuyorum
  function getFavs() {
    try {
      const raw = localStorage.getItem(LS_FAVS);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function setFavs(arr) {
    try { localStorage.setItem(LS_FAVS, JSON.stringify(arr)); } catch {}
  }
// ürünleri getir,önce cache’e bakıyorum, yoksa tek istekle çekip saklıyorum
  async function getProducts() {
    const raw = localStorage.getItem(LS_PRODUCTS);
    if (raw) {
      try {
        const cached = JSON.parse(raw);
        if (Array.isArray(cached) && cached.length) return cached;
      } catch {}
    }

    const res = await fetch(API_URL, { method: "GET" });
    if (!res.ok) throw new Error("http " + res.status);
    const list = await res.json();
    localStorage.setItem(LS_PRODUCTS, JSON.stringify(list));
    return list;
  }
//stiller
  function injectCSS() {
    if ($("#ebk-style")) return;
    const css = `
#${ROOT_ID} { max-width: 1240px; margin: 0 auto; padding: 0 16px; }

#${ROOT_ID} .ebk-title {
  font-family: Arial, Helvetica, sans-serif;
  font-weight: 600;
  font-size: 24px;
  color: #2b2f33;
  margin: 8px 0 16px;
}

/* oklar resme binmesin diye buraya yan boşluk koydum */
#${ROOT_ID} .ebk-view { position: relative; overflow: hidden; padding: 0 44px; }

#${ROOT_ID} .ebk-track {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding: 4px 0;
  scrollbar-width: none;
}
#${ROOT_ID} .ebk-track::-webkit-scrollbar { display: none; }

#${ROOT_ID} .ebk-card {
  box-sizing: border-box;
  flex: 0 0 calc(20% - 10px);
  border: 1px solid #EAECEF;
  border-radius: 12px;
  background: #fff;
  padding: 12px;
}

#${ROOT_ID} .ebk-cardLink { display: block; color: inherit; text-decoration: none; }

#${ROOT_ID} .ebk-figure { margin: 0 0 10px; position: relative; }

#${ROOT_ID} .ebk-img {
  width: 100%;
  height: 200px;   /* sabit yükseklik ,grid daha derli toplu dursun diye */
  object-fit: cover;
  border-radius: 10px;
  background: #fafafa;
  display: block;
}

#${ROOT_ID} .ebk-brand {
  font: 12px/1.4 Arial, Helvetica, sans-serif;
  color: #2b2f33;
  margin: 6px 0 8px;
  height: 34px;  /* iki satırı geçmesin, taşanı kırpıyorum */
  overflow: hidden;
}
#${ROOT_ID} .ebk-brand b { font-weight: 600; }

#${ROOT_ID} .ebk-price { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
#${ROOT_ID} .ebk-price strong { font-size: 18px; font-weight: 700; color: #2b2f33; }
#${ROOT_ID} .ebk-old { text-decoration: line-through; opacity: .6; }

#${ROOT_ID} .ebk-discount {
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 10px;
  background: #FFF3E0;
}
#${ROOT_ID} .ebk-pct {
  font-size: 12px;
  padding: 3px 8px;
  border-radius: 12px;
  background: #E6F8EA;
  color: #127A3A;
  white-space: nowrap;
}

/* metin kalp */
#${ROOT_ID} .ebk-heart {
  position: absolute;
  top: 10px;
  right: 10px;
  background: #fff;
  border-radius: 999px;
  padding: 6px;
  box-shadow: 0 1px 2px rgba(0,0,0,.06);
  font-size: 18px;
  line-height: 1;
  color: #999;
  cursor: pointer;
}
#${ROOT_ID} .ebk-heart.is-on { color: #FF6F00; }

/* okları artık içeride tuttum, yan padding içinde duruyorlar */
#${ROOT_ID} .ebk-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 38px;
  height: 38px;
  border-radius: 999px;
  background: #fff;
  border: 1px solid #EAECEF;
  display: grid;
  place-items: center;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
}
#${ROOT_ID} .ebk-prev { left: 8px; }
#${ROOT_ID} .ebk-next { right: 8px; }
#${ROOT_ID} .ebk-nav[disabled] { opacity: .4; pointer-events: none; }

@media (max-width: 1024px) {
  #${ROOT_ID} .ebk-card { flex: 0 0 calc(33.333% - 10px); }
  #${ROOT_ID} .ebk-img { height: 180px; }
}
@media (max-width: 768px) {
  #${ROOT_ID} .ebk-card { flex: 0 0 calc(50% - 8px); }
}
@media (max-width: 480px) {
  #${ROOT_ID} .ebk-card { flex: 0 0 100%; }
  #${ROOT_ID} .ebk-img { height: 170px; }
}
`;
    const s = document.createElement("style");
    s.id = "ebk-style";
    s.textContent = css;
    document.head.appendChild(s);
  }
// tek bir ürün kartını burada topladım görsel, başlık, fiyat, kalp hepsi bir arada
  function makeCard(item, favs) {
    const wrap = document.createElement("article");
    wrap.className = "ebk-card";

    const a = document.createElement("a");
    a.className = "ebk-cardLink";
    a.href = item.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";

    const fig = document.createElement("figure");
    fig.className = "ebk-figure";

    const img = document.createElement("img");
    img.className = "ebk-img";
    img.loading = "lazy";
    img.src = item.img;
    img.alt = item.name;
    img.onerror = () => {
      img.src = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3e%3crect width='100%25' height='100%25' fill='%23fafafa'/%3e%3c/svg%3e";
    };

// kalbe  basınca localStorage’taki listeyi güncelliyorum
    const heart = document.createElement("span");
    heart.className = "ebk-heart";
    heart.setAttribute("role", "button");
    heart.setAttribute("tabindex", "0");
    heart.setAttribute("aria-label", "Favori");
    const fav = favs.includes(item.id);
    heart.textContent = fav ? "♥" : "♡";
    if (fav) heart.classList.add("is-on");

    // klavye tuşlarıyla da favori değişsin
    heart.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const now = getFavs();
      const i = now.indexOf(item.id);
      if (i === -1) now.push(item.id); else now.splice(i, 1);
      setFavs(now);
      const on = i === -1;
      heart.textContent = on ? "♥" : "♡";
      heart.classList.toggle("is-on", on);
    });

    fig.append(img, heart);

    const title = document.createElement("div");
    title.className = "ebk-brand";
    const b = document.createElement("b");
    b.textContent = item.brand + " - ";
    const sp = document.createElement("span");
    sp.textContent = item.name;
    title.append(b, sp);

// fiyatlar
    const price = document.createElement("div");
    price.className = "ebk-price";

    if (item.original_price !== item.price) {
      const oldP = document.createElement("span");
      oldP.className = "ebk-old";
      oldP.textContent = tl(item.original_price);

      const newP = document.createElement("strong");
      newP.textContent = tl(item.price);

      const diff = document.createElement("span");
      diff.className = "ebk-discount";
      diff.textContent = `${tl(item.original_price - item.price)} indirim`;

      const pct = Math.round((1 - item.price / item.original_price) * 100);
      const badge = document.createElement("span");
      badge.className = "ebk-pct";
      badge.textContent = `%${pct}`;

      price.append(oldP, newP, diff, badge);
    } else {
      const only = document.createElement("strong");
      only.textContent = tl(item.price);
      price.appendChild(only);
    }

    a.append(fig, title, price);
    wrap.appendChild(a);
    return wrap;
  }
// ana carousel’i kuruyorum
  function build(list) {
    const root = document.createElement("section");
    root.id = ROOT_ID;

    const h2 = document.createElement("h2");
    h2.className = "ebk-title";
    h2.textContent = HEADING_TEXT;

    const view = document.createElement("div");
    view.className = "ebk-view";

    const track = document.createElement("div");
    track.className = "ebk-track";

// kartları basıyorum  favorileri ilk anda işaretli gelsin
    const favs = getFavs();
    list.forEach((p) => track.appendChild(makeCard(p, favs)));
    
// okları karakterle yaptım svg’ye gerek yok, daha hafif
    const prev = document.createElement("button");
    prev.className = "ebk-nav ebk-prev";
    prev.textContent = "‹"; 

    const next = document.createElement("button");
    next.className = "ebk-nav ebk-next";
    next.textContent = "›"; 

// her tıklamada tam bir kart kadar kaydırıyorum
    const step = () => {
      const c = track.querySelector(".ebk-card");
      return c ? (c.offsetWidth + 12) : 300;
    };

    prev.addEventListener("click", (e) => {
      e.preventDefault();
      track.scrollBy({ left: -step(), behavior: "smooth" });
    });
    next.addEventListener("click", (e) => {
      e.preventDefault();
      track.scrollBy({ left: step(), behavior: "smooth" });
    });

// okların aktiflik durumunu takip ediyorum
    const updateBtns = () => {
      const max = track.scrollWidth - track.clientWidth - 1;
      prev.toggleAttribute("disabled", track.scrollLeft <= 1);
      next.toggleAttribute("disabled", track.scrollLeft >= max);
    };
    track.addEventListener("scroll", updateBtns);
    setTimeout(updateBtns, 0);

    view.append(track, prev, next);
    root.append(h2, view);
    return root;
  }

//ana sayfa değilse “wrong page” 
  (async function init() {
    if (!isHome()) { console.log("wrong page"); return; }
    if ($("#" + ROOT_ID)) return;

    injectCSS();

// ürünleri alıyorum
    const products = await getProducts().catch(() => null);
    if (!products) return;

    // #hero varsa hemen altına koyuyorum yoksa body başına, böylece ilk bakışta görünüyor
    const hero = document.querySelector("#hero, .hero, [data-hero]");
    const ui = build(products);
    if (hero && hero.parentElement) {
      hero.insertAdjacentElement("afterend", ui);
    } else {
      document.body.insertAdjacentElement("afterbegin", ui);
    }
  })();

})();
