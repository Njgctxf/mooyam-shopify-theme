(function () {
  /* Scroll progress + header + back-to-top */
  const bar = document.getElementById("mooyam-progress-bar");
  const header = document.querySelector(".m-header");
  const backTop = document.getElementById("mooyam-back-top");

  function onScroll() {
    const y = window.scrollY || 0;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + "%";
    if (header) header.classList.toggle("is-scrolled", y > 36);
    if (backTop) backTop.classList.toggle("show", y > 480);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backTop) {
    backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  /* Accordions */
  document.querySelectorAll(".m-acc-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".m-acc-item");
      if (item) item.classList.toggle("open");
    });
  });

  /* Hero Particles & 3D Tilt */
  const canvas = document.getElementById("mooyam-hero-particles");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const hero = canvas.closest(".m-hero");
    let w = 0, h = 0;
    const pts = [];
    function resize() {
      const r = hero.getBoundingClientRect();
      w = canvas.width = Math.max(300, r.width);
      h = canvas.height = Math.max(400, r.height);
    }
    resize();
    window.addEventListener("resize", resize);
    for (let i = 0; i < 22; i++) {
      pts.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.5 + Math.random() * 2.5,
        vy: -(0.2 + Math.random() * 0.35),
        alpha: 0.18 + Math.random() * 0.35,
        hue: Math.random() > 0.35 ? "40, 199, 102" : "246, 242, 228",
      });
    }
    function tick() {
      if (!document.hidden && (window.scrollY || 0) < 900) {
        ctx.clearRect(0, 0, w, h);
        for (const p of pts) {
          p.y += p.vy;
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
          g.addColorStop(0, `rgba(${p.hue}, ${p.alpha})`);
          g.addColorStop(1, `rgba(${p.hue}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* Shopify AJAX Add-to-Cart & Buy Now */
  const addCartBtn = document.getElementById("m-add-to-cart");
  const buyNowBtn = document.getElementById("m-buy-now");
  const variantInput = document.getElementById("m-variant-id");
  const qtyInput = document.getElementById("m-qty-input");

  async function addToShopifyCart(redirectCheckout) {
    if (!variantInput || !variantInput.value) {
      window.location.href = "/cart";
      return;
    }
    const id = parseInt(variantInput.value, 10);
    const quantity = parseInt(qtyInput ? qtyInput.value : "1", 10) || 1;
    if (redirectCheckout) {
      window.location.href = `/cart/${id}:${quantity}`;
      return;
    }
    try {
      const res = await fetch("/cart/add.js", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: [{ id, quantity }] }),
      });
      if (res.ok) {
        const cartRes = await fetch("/cart.js");
        const cart = await cartRes.json();
        document.querySelectorAll(".m-cart-count").forEach((el) => {
          el.textContent = cart.item_count;
        });
        if (addCartBtn) {
          const orig = addCartBtn.dataset.orig || addCartBtn.innerHTML;
          addCartBtn.dataset.orig = orig;
          addCartBtn.innerHTML = '<span>Ajouté au panier ✓</span><span class="m-btn-icon">✓</span>';
          setTimeout(() => { addCartBtn.innerHTML = orig; }, 2200);
        }
      }
    } catch (e) {
      window.location.href = "/cart";
    }
  }

  if (addCartBtn) addCartBtn.addEventListener("click", () => addToShopifyCart(false));
  if (buyNowBtn) buyNowBtn.addEventListener("click", () => addToShopifyCart(true));
})();
