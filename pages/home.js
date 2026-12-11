/* ===== PAGE 1 - HOME (Interactive Rack) ===== */
    let rackScrollTimer = null;

    function selectRackItem(index) {
      const R = rackItems();
      if (!R.length) return;
      state.activeRackIndex = (index + R.length) % R.length;
      updateSpotlightOnly();
      requestAnimationFrame(() => {
        const activeEl = document.getElementById(`rack-slot-${state.activeRackIndex}`);
        if (activeEl) activeEl.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      });
    }

    function handleRackScroll(trackEl) {
      clearTimeout(rackScrollTimer);
      rackScrollTimer = setTimeout(() => {
        const slots = Array.from(trackEl.querySelectorAll(".hanger-slot"));
        if (!slots.length) return;
        const centerX = trackEl.getBoundingClientRect().left + trackEl.offsetWidth / 2;
        let closestIdx = 0, minDist = Infinity;
        slots.forEach((slot, idx) => {
          const rect = slot.getBoundingClientRect();
          const dist = Math.abs(centerX - (rect.left + rect.width / 2));
          if (dist < minDist) { minDist = dist; closestIdx = idx; }
        });
        if (closestIdx !== state.activeRackIndex) { state.activeRackIndex = closestIdx; updateSpotlightOnly(); }
      }, 90);
    }

    function updateSpotlightOnly() {
      const R = rackItems();
      const activeProduct = R[state.activeRackIndex] || R[0];
      document.querySelectorAll(".hanger-slot").forEach((el, idx) => el.classList.toggle("active", idx === state.activeRackIndex));
      const spotEl = document.getElementById("spotlightContainer");
      if (spotEl && activeProduct) spotEl.innerHTML = buildSpotlightHTML(activeProduct, state.activeRackIndex);
    }

    function buildSpotlightHTML(activeProduct, idx) {
      const gIdx = PRODUCTS.findIndex(x => x.id === activeProduct.id);
      const stk = Number(activeProduct.stock ?? 10);
      return `
        <div class="spotlight-bar">
          <div class="spotlight-info" onclick="openBigModal(${gIdx})">
            <h3>${activeProduct.name}</h3>
            <div class="spotlight-meta">${activeProduct.fabric} • ${activeProduct.sizes.map(s => s.split(' ')[0]).join(', ')}</div>
            <div class="spotlight-price">
              <span>₹${activeProduct.price} <span class="price-mrp">₹${activeProduct.mrp}</span></span>
              <span class="stock-pill ${stk <= 0 ? 'out' : (stk <= 4 ? 'low' : '')}">${stk <= 0 ? 'Sold Out' : `${stk} in stock`}</span>
            </div>
          </div>
          <div class="spotlight-controls">
            <button class="arrow-circle" onclick="selectRackItem(${idx - 1})" aria-label="Previous">‹</button>
            <button class="arrow-circle" onclick="selectRackItem(${idx + 1})" aria-label="Next">›</button>
            <button class="cta-primary" onclick="openBigModal(${gIdx})">Zoom View</button>
          </div>
        </div>
      `;
    }

    function renderHome() {
      const R = rackItems();
      if (state.activeRackIndex >= R.length) state.activeRackIndex = 0;
      const activeProduct = R[state.activeRackIndex] || R[0];
      return `
        <section class="rack-hero">
          <div class="rack-header">
            <div class="rack-eyebrow">${STORE_CONFIG.rackEyebrow || 'Curated Ethnic Wardrobe'}</div>
            <h1 class="rack-title">${STORE_CONFIG.rackHeading || 'Ladies Kurtis & Tops Rack'}</h1>
            <div class="rack-hint">Tap any kurti on the hanger to view big &amp; zoom</div>
          </div>

          <div class="rack-stage">
            <div class="rod-cap-left"></div>
            <div class="steel-rod"></div>
            <div class="rod-cap-right"></div>

            <div class="hangers-track" onscroll="handleRackScroll(this)">
              ${R.map((p, idx) => `
                <div id="rack-slot-${idx}" class="hanger-slot ${idx === state.activeRackIndex ? 'active' : ''}" onclick="openBigModal(${PRODUCTS.findIndex(x => x.id === p.id)})">
                  <div class="garment-wrap">
                    <img src="${resolveRealImageSrc(p.image)}" onerror="handleImgError(this, '${p.image}')" alt="${p.name}" />
                    ${Number(p.stock ?? 10) <= 0 ? `<span class="sold-out-ribbon">Out of Stock</span>` : ''}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>

          <div id="spotlightContainer">${activeProduct ? buildSpotlightHTML(activeProduct, state.activeRackIndex) : ''}</div>

          <div class="marquee-bar">
            <div class="marquee-inner">
              ${STORE_CONFIG.marqueeText} &nbsp;•&nbsp;
              ${STORE_CONFIG.marqueeText} &nbsp;•&nbsp;
            </div>
          </div>
        </section>

        <div class="container">
          <div class="trust-grid">
            <div class="trust-card"><strong>Buy ${STORE_CONFIG.freeShippingMinItems} Free Delivery</strong><span>₹${STORE_CONFIG.singleItemShipping} for 1 • ₹0 on ${STORE_CONFIG.freeShippingMinItems}+</span></div>
            <div class="trust-card"><strong>Prepaid UPI</strong><span>Instant WhatsApp slip</span></div>
            <div class="trust-card"><strong>Easy Exchange</strong><span>Size / wrong item</span></div>
          </div>

          <div class="section-head">
            <h2>Our Kurti Collection</h2>
            <button class="link-subtle" onclick="navigate('collections')">View All →</button>
          </div>
          <div class="product-grid">${PRODUCTS.map(renderProductCard).join("")}</div>
        </div>
      `;
    }
