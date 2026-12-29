(() => {
  'use strict';

  const PRODUCTS = {
    'serum-alpin': { id: 'serum-alpin', name: { fr: 'Sérum Alpin Régénérant', en: 'Regenerating Alpine Serum' }, notes: { fr: 'Édelweiss Bio · Argousier', en: 'Organic Edelweiss · Sea Buckthorn' }, vol: '50 ml', price: 94, img: 'assets/img/prod-serum-alpin.jpg', category: 'serums' },
    'creme-edelweiss': { id: 'creme-edelweiss', name: { fr: 'Crème Édelweiss Velours', en: 'Velvet Edelweiss Cream' }, notes: { fr: 'Gentiane Jaune · Karité Brut', en: 'Yellow Gentian · Raw Shea' }, vol: '50 ml', price: 115, img: 'assets/img/prod-creme-edelweiss.jpg', category: 'visage' },
    'huile-cimes': { id: 'huile-cimes', name: { fr: 'Huile Sèche des Cimes', en: 'Summit Dry Botanical Oil' }, notes: { fr: 'Pin Cembro · Arnica Alpin', en: 'Swiss Pine · Alpine Arnica' }, vol: '50 ml', price: 68, img: 'assets/img/prod-huile-cimes.jpg', category: 'corps' },
    'brume-glacier': { id: 'brume-glacier', name: { fr: 'Brume des Glaciers', en: 'Glacier Botanical Mist' }, notes: { fr: 'Eau Thermale · Mélisse', en: 'Thermal Water · Wild Melissa' }, vol: '100 ml', price: 52, img: 'assets/img/prod-brume-glacier.jpg', category: 'visage' },
    'elixir-terracotta': { id: 'elixir-terracotta', name: { fr: 'Élixir Nuit Réparateur', en: 'Restorative Night Elixir' }, notes: { fr: 'Rose Musquée · Immortelle', en: 'Wild Rosehip · Immortelle' }, vol: '30 ml', price: 86, img: 'assets/img/prod-elixir-terracotta.jpg', category: 'serums' },
    'emulsion-lactee': { id: 'emulsion-lactee', name: { fr: 'Émulsion Lactée Douce', en: 'Gentle Milky Cleanser' }, notes: { fr: 'Avoine Alpine · Camomille', en: 'Alpine Oat · Chamomile' }, vol: '120 ml', price: 48, img: 'assets/img/prod-emulsion-lactee.jpg', category: 'visage' },
    'coffret-rituel': { id: 'coffret-rituel', name: { fr: 'Coffret Rituel d’Altitude', en: 'High-Altitude Ritual Set' }, notes: { fr: 'Sérum · Crème · Huile Sèche', en: 'Serum · Cream · Dry Oil' }, vol: '3 Soins', price: 185, img: 'assets/img/hero-apothecary.jpg', category: 'coffrets' },
    'baume-corps': { id: 'baume-corps', name: { fr: 'Baume Corps Cèdre & Pin', en: 'Cedar & Pine Body Balm' }, notes: { fr: 'Cèdre de l’Atlas · Cire Bio', en: 'Atlas Cedar · Organic Wax' }, vol: '150 ml', price: 64, img: 'assets/img/editorial-extraction.jpg', category: 'corps' }
  };

  const I18N = {
    fr: {
      announce: 'Livraison offerte dès 85 € · Formulé à froid en Haute-Savoie · Flacons verre ambré rechargeables',
      nav_home: 'Accueil', nav_shop: 'Boutique', nav_pdp: 'Sérum Alpin', nav_journal: 'Journal', bag_label: 'Panier',
      hero_pill: 'Récolte d’Altitude · Haute-Savoie',
      hero_t1: 'L’Apothicaire', hero_em: 'des Cimes.',
      hero_lead: 'Soins botaniques pressés à froid à partir de plantes alpines cueillies à la main en Haute-Savoie. Flaconnés en petites séries numérotées.',
      hero_cta1: 'Découvrir la Boutique', hero_cta2: 'Explorer le Sérum Alpin',
      m1: 'Origine naturelle', m2: 'Macération lente', m3: 'Ateliers Annecy & Paris',
      sig_eyebrow: 'Collection Signature', sig_title: 'Quatre essentiels', sig_em: 'd’altitude',
      sig_desc: 'Des formulations concentrées en actifs alpins bruts, conçues pour apaiser, réparer et illuminer durablement.',
      sig_all: 'Voir les 8 soins', quick_add: '+ Ajouter au panier',
      story_eyebrow: 'Extraction Botanique', story_t1: 'Macération lente à', story_em: '1 650 mètres', story_t2: 'd’altitude.',
      story_p: 'Dans notre laboratoire d’Annecy-le-Vieux, fleurs d’édelweiss, aiguilles de pin cembro et baies d’argousier macèrent 28 jours à froid, préservant 100 % des polyphénols sans aucun solvant synthétique.',
      story_cta: 'Lire le Journal de la Maison',
      rit_eyebrow: 'Rituel Quotidien', rit_title: 'Trois gestes', rit_em: 'essentiels',
      bag_title: 'Votre Panier', bag_subtotal: 'Sous-total', bag_checkout: 'Valider la commande',
      bag_free_ok: 'Livraison offerte débloquée — expédition sous 24 h depuis Annecy.',
      bag_samples: 'Inclus : 2 échantillons botaniques + pochon lin réutilisable'
    },
    en: {
      announce: 'Complimentary shipping over €85 · Cold-formulated in Haute-Savoie · Refillable amber glass',
      nav_home: 'Home', nav_shop: 'Boutique', nav_pdp: 'Alpine Serum', nav_journal: 'Journal', bag_label: 'Bag',
      hero_pill: 'Alpine Harvest · Haute-Savoie',
      hero_t1: 'The Alpine', hero_em: 'Apothecary.',
      hero_lead: 'Cold-pressed botanical skincare crafted from wild alpine flora hand-harvested in Haute-Savoie. Bottled in numbered small batches.',
      hero_cta1: 'Explore the Boutique', hero_cta2: 'Discover Alpine Serum',
      m1: 'Natural origin', m2: 'Cold maceration', m3: 'Annecy & Paris Ateliers',
      sig_eyebrow: 'Signature Collection', sig_title: 'Four high-altitude', sig_em: 'essentials',
      sig_desc: 'Concentrated botanical formulas rich in raw alpine extracts, designed to calm, repair, and restore lasting radiance.',
      sig_all: 'View all 8 formulas', quick_add: '+ Add to bag',
      story_eyebrow: 'Botanical Extraction', story_t1: 'Slow maceration at', story_em: '1,650 meters', story_t2: 'altitude.',
      story_p: 'Inside our Annecy-le-Vieux laboratory, organic edelweiss blossoms, Swiss pine needles, and sea buckthorn berries macerate cold for 28 days, preserving 100% of active polyphenols.',
      story_cta: 'Read the Maison Journal',
      rit_eyebrow: 'Daily Ritual', rit_title: 'Three essential', rit_em: 'steps',
      bag_title: 'Your Shopping Bag', bag_subtotal: 'Subtotal', bag_checkout: 'Proceed to Checkout',
      bag_free_ok: 'Complimentary express shipping unlocked — dispatched within 24h.',
      bag_samples: 'Included: 2 botanical samples + reusable linen pouch'
    }
  };

  let lang = localStorage.getItem('mv_lang') || 'fr';
  let bag = JSON.parse(localStorage.getItem('mv_bag') || 'null') || [
    { id: 'serum-alpin', vol: '50 ml', price: 94, qty: 1 },
    { id: 'creme-edelweiss', vol: '50 ml', price: 115, qty: 1 }
  ];

  const saveBag = () => localStorage.setItem('mv_bag', JSON.stringify(bag));

  function showToast(msg) {
    let t = document.getElementById('mv-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'mv-toast';
      t.className = 'bag-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function renderBag() {
    const countEl = document.querySelectorAll('.bag-count');
    const totalQty = bag.reduce((s, i) => s + i.qty, 0);
    countEl.forEach(el => { el.textContent = String(totalQty); });

    const itemsWrap = document.getElementById('bag-items');
    const subEl = document.getElementById('bag-subtotal');
    const shipText = document.getElementById('bag-ship-text');
    const shipFill = document.getElementById('bag-ship-fill');
    if (!itemsWrap) return;

    const subtotal = bag.reduce((s, i) => s + i.price * i.qty, 0);
    if (subEl) subEl.textContent = subtotal + ' €';
    const pct = Math.min(100, Math.round((subtotal / 85) * 100));
    if (shipFill) shipFill.style.width = pct + '%';
    if (shipText) {
      if (subtotal >= 85) {
        shipText.textContent = I18N[lang].bag_free_ok;
      } else {
        const diff = 85 - subtotal;
        shipText.textContent = lang === 'fr'
          ? `Plus que ${diff} € pour la livraison offerte.`
          : `Add €${diff} more for complimentary shipping.`;
      }
    }

    itemsWrap.innerHTML = bag.map((item, idx) => {
      const p = PRODUCTS[item.id] || PRODUCTS['serum-alpin'];
      return `
        <div class="bag-item">
          <img src="${p.img}" alt="${p.name[lang]}">
          <div>
            <div class="bag-item-title">${p.name[lang]}</div>
            <div class="bag-item-sub">${item.vol} · ${p.notes[lang]}</div>
            <div class="bag-item-controls">
              <div class="qty-box">
                <button type="button" data-qty="${idx}" data-delta="-1" aria-label="Decrease">−</button>
                <span>${item.qty}</span>
                <button type="button" data-qty="${idx}" data-delta="1" aria-label="Increase">+</button>
              </div>
              <span class="bag-item-price">${item.price * item.qty} €</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    itemsWrap.querySelectorAll('[data-qty]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-qty'));
        const delta = Number(btn.getAttribute('data-delta'));
        bag[idx].qty += delta;
        if (bag[idx].qty <= 0) bag.splice(idx, 1);
        saveBag();
        renderBag();
      });
    });
  }

  function openBag() {
    document.getElementById('bag-overlay')?.classList.add('open');
    document.getElementById('bag-drawer')?.classList.add('open');
    renderBag();
  }

  function closeBag() {
    document.getElementById('bag-overlay')?.classList.remove('open');
    document.getElementById('bag-drawer')?.classList.remove('open');
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (I18N[lang] && I18N[lang][k]) el.textContent = I18N[lang][k];
    });
    renderBag();
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        lang = btn.dataset.lang;
        localStorage.setItem('mv_lang', lang);
        applyLang();
      });
    });

    document.querySelectorAll('[data-open-bag]').forEach(el => el.addEventListener('click', openBag));
    document.querySelectorAll('[data-close-bag]').forEach(el => el.addEventListener('click', closeBag));

    document.querySelectorAll('[data-add-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-add-id');
        const p = PRODUCTS[id];
        if (!p) return;
        const vol = btn.getAttribute('data-add-vol') || p.vol;
        const price = Number(btn.getAttribute('data-add-price') || p.price);
        const existing = bag.find(i => i.id === id && i.vol === vol);
        if (existing) existing.qty += 1;
        else bag.push({ id, vol, price, qty: 1 });
        saveBag();
        renderBag();
        showToast((lang === 'fr' ? 'Ajouté au panier : ' : 'Added to bag: ') + p.name[lang]);
        openBag();
      });
    });

    // Shop category pill filters
    const pills = document.querySelectorAll('.filter-pill');
    const cards = document.querySelectorAll('[data-cat]');
    const countLabel = document.getElementById('catalog-count');
    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const filter = pill.dataset.filter;
        let visible = 0;
        cards.forEach(c => {
          const match = filter === 'all' || c.dataset.cat === filter;
          c.style.display = match ? '' : 'none';
          if (match) visible += 1;
        });
        if (countLabel) {
          countLabel.textContent = visible + (lang === 'fr' ? ' formulations affichées' : ' formulas shown');
        }
      });
    });

    // PDP gallery thumbnails
    const mainImg = document.getElementById('pdp-main-img');
    document.querySelectorAll('.pdp-thumb').forEach(th => {
      th.addEventListener('click', () => {
        document.querySelectorAll('.pdp-thumb').forEach(t => t.classList.remove('active'));
        th.classList.add('active');
        if (mainImg && th.dataset.src) mainImg.src = th.dataset.src;
      });
    });

    // PDP volume selector
    const pdpPrice = document.getElementById('pdp-price-val');
    const pdpAddBtn = document.getElementById('pdp-add-btn');
    document.querySelectorAll('.vol-btn').forEach(vb => {
      vb.addEventListener('click', () => {
        document.querySelectorAll('.vol-btn').forEach(v => v.classList.remove('active'));
        vb.classList.add('active');
        if (pdpPrice) pdpPrice.textContent = vb.dataset.price + ' €';
        if (pdpAddBtn) {
          pdpAddBtn.setAttribute('data-add-vol', vb.dataset.vol);
          pdpAddBtn.setAttribute('data-add-price', vb.dataset.price);
        }
      });
    });

    // Accordions
    document.querySelectorAll('.accordion-trigger').forEach(tr => {
      tr.addEventListener('click', () => {
        tr.closest('.accordion-item')?.classList.toggle('open');
      });
    });

    // Support ?bag=open for automated showcase or direct deep-link
    if (new URLSearchParams(window.location.search).get('bag') === 'open') {
      openBag();
    }

    applyLang();
  });
})();
