/* ===== SHARED: wishlist toggle, add to cart, cart drawer ===== */
    function toggleWishlist(productId) {
      const idx = state.wishlist.indexOf(productId);
      if (idx === -1) { state.wishlist.push(productId); showToast("Saved to Wishlist"); }
      else { state.wishlist.splice(idx, 1); showToast("Removed from Wishlist"); }
      saveState();
      render();
    }

    function addToCart(productId, size, color) {
      const p = PRODUCTS.find(x => x.id === productId);
      if (!p) return;
      if (Number(p.stock ?? 10) <= 0) { showToast("Out of Stock"); return; }
      const chosenSize = size || p.sizes[1] || p.sizes[0];
      const chosenColor = color || p.colors[0];
      const key = `${productId}__${chosenSize}__${chosenColor}`;
      const existing = state.cart.find(item => item.key === key);
      if (existing) existing.qty += 1;
      else state.cart.push({ key, productId, name: p.name, image: p.image, price: p.price, size: chosenSize, color: chosenColor, qty: 1 });
      saveState();
      showToast("Added to Shopping Bag");
      openCartDrawer();
    }

    function updateCartQty(key, delta) {
      const idx = state.cart.findIndex(x => x.key === key);
      if (idx === -1) return;
      state.cart[idx].qty += delta;
      if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
      saveState();
      renderCartDrawer();
      if (state.route === "checkout") render();
    }

    function getCartTotals() {
      const totalItems = state.cart.reduce((s, i) => s + i.qty, 0);
      const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
      const shipping = totalItems === 0 ? 0 : (totalItems >= STORE_CONFIG.freeShippingMinItems ? 0 : STORE_CONFIG.singleItemShipping);
      return { totalItems, subtotal, shipping, total: subtotal + shipping };
    }

    function openCartDrawer() {
      renderCartDrawer();
      document.getElementById("cartOverlay").classList.add("open");
    }

    function closeCartDrawer() { document.getElementById("cartOverlay").classList.remove("open"); }

    function renderCartDrawer() {
      const sheet = document.getElementById("cartSheet");
      const { totalItems, subtotal, shipping, total } = getCartTotals();
      const needed = Math.max(0, STORE_CONFIG.freeShippingMinItems - totalItems);
      const progressPct = Math.min(100, (totalItems / STORE_CONFIG.freeShippingMinItems) * 100);

      sheet.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="font-size:24px;">Shopping Bag (${totalItems})</h3>
          <button class="icon-btn" onclick="closeCartDrawer()">✕</button>
        </div>

        <div class="offer-meter">
          ${needed === 0
            ? `<strong style="color:var(--success);">🎉 Unlocked! You get FREE Delivery on this order.</strong>`
            : `Add <strong>${needed} more kurti</strong> to unlock <strong>FREE Delivery</strong> (Save ₹${STORE_CONFIG.singleItemShipping})`}
          <div class="meter-track"><div class="meter-fill" style="width:${progressPct}%"></div></div>
        </div>

        ${state.cart.length === 0 ? `
          <div style="text-align:center; padding:34px 10px;">
            <p style="color:var(--muted); margin-bottom:14px;">Your shopping bag is currently empty.</p>
            <button class="cta-primary" onclick="closeCartDrawer(); navigate('kurtis')">Explore Kurtis</button>
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:12px; margin-bottom:16px;">
            ${state.cart.map(item => `
              <div style="display:flex; gap:12px; padding:10px; border:1px solid var(--border); border-radius:12px; background:var(--bg);">
                <img src="${resolveRealImageSrc(item.image)}" onerror="handleImgError(this, '${item.image}')" alt="${item.name}" style="width:62px; height:80px; object-fit:contain; background:#fff; border-radius:8px; padding:4px;" />
                <div style="flex:1;">
                  <div style="font-weight:600; font-size:13.5px; line-height:1.3;">${item.name}</div>
                  <div style="font-size:11.5px; color:var(--muted); margin-top:2px;">Size: ${item.size} • ${item.color}</div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
                    <span style="font-weight:700; font-size:14px;">₹${item.price * item.qty}</span>
                    <div style="display:flex; align-items:center; gap:8px; background:#fff; border:1px solid var(--border); border-radius:99px; padding:2px 8px;">
                      <button onclick="updateCartQty('${item.key}', -1)" style="font-weight:700; padding:2px 4px;">−</button>
                      <span style="font-size:12.5px; font-weight:600;">${item.qty}</span>
                      <button onclick="updateCartQty('${item.key}', 1)" style="font-weight:700; padding:2px 4px;">+</button>
                    </div>
                  </div>
                </div>
              </div>
            `).join("")}
          </div>

          <div style="border-top:1px solid var(--border); padding-top:12px; font-size:13.5px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;"><span style="color:var(--muted);">Subtotal</span><strong>₹${subtotal}</strong></div>
            <div style="display:flex; justify-content:space-between; margin-bottom:8px;"><span style="color:var(--muted);">Delivery Charge</span><strong style="color:${shipping === 0 ? 'var(--success)' : 'inherit'}">${shipping === 0 ? 'FREE (₹0)' : '₹' + shipping}</strong></div>
            <div style="display:flex; justify-content:space-between; font-size:16px; border-top:1px dashed var(--border); padding-top:8px; margin-bottom:14px;"><strong>Total Payable (Prepaid UPI)</strong><strong style="color:var(--accent);">₹${total}</strong></div>
            <button class="cta-accent" onclick="closeCartDrawer(); navigate('checkout')">Proceed to Prepaid Checkout →</button>
          </div>
        `}
      `;
    }
