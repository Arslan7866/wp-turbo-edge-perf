(() => {
  'use strict';
  const PRODUCTS = {
    'serum-alpin': { id: 'serum-alpin', name: { fr: 'Sérum Alpin Régénérant', en: 'Regenerating Alpine Serum' }, notes: { fr: 'Édelweiss Bio · Argousier', en: 'Organic Edelweiss · Sea Buckthorn' }, vol: '50 ml', price: 94, img: 'assets/img/prod-serum-alpin.jpg', category: 'serums' },
    'huile-cimes': { id: 'huile-cimes', name: { fr: 'Huile Sèche des Cimes', en: 'Summit Dry Botanical Oil' }, notes: { fr: 'Pin Cembro · Arnica des Montagnes', en: 'Swiss Pine · Mountain Arnica' }, vol: '50 ml', price: 68, img: 'assets/img/prod-huile-cimes.jpg', category: 'corps' },
    'creme-edelweiss': { id: 'creme-edelweiss', name: { fr: 'Crème Édelweiss Velours', en: 'Velvet Edelweiss Cream' }, notes: { fr: 'Gentiane Jaune · Beurre de Karité', en: 'Yellow Gentian · Raw Shea Butter' }, vol: '50 ml', price: 115, img: 'assets/img/prod-creme-edelweiss.jpg', category: 'visage' },
    'brume-glacier': { id: 'brume-glacier', name: { fr: 'Brume des Glaciers', en: 'Glacier Botanical Mist' }, notes: { fr: 'Eau Thermale · Mélisse Sauvage', en: 'Thermal Spring Water · Wild Melissa' }, vol: '100 ml', price: 52, img: 'assets/img/prod-brume-glacier.jpg', category: 'visage' },
    'elixir-terracotta': { id: 'elixir-terracotta', name: { fr: 'Élixir Nuit Réparateur', en: 'Restorative Night Elixir' }, notes: { fr: 'Rose Musquée · Immortelle', en: 'Wild Rosehip · Immortelle' }, vol: '30 ml', price: 86, img: 'assets/img/prod-elixir-terracotta.jpg', category: 'serums' },
    'emulsion-lactee': { id: 'emulsion-lactee', name: { fr: 'Émulsion Lactée Douce', en: 'Gentle Milky Cleanser' }, notes: { fr: 'Avoine Alpine · Camomille Romaine', en: 'Alpine Oat · Roman Chamomile' }, vol: '120 ml', price: 48, img: 'assets/img/prod-emulsion-lactee.jpg', category: 'visage' },
    'coffret-rituel': { id: 'coffret-rituel', name: { fr: 'Coffret Rituel d’Altitude', en: 'High-Altitude Ritual Set' }, notes: { fr: 'Sérum 30 ml · Crème 50 ml · Huile 30 ml', en: 'Serum 30 ml · Cream 50 ml · Oil 30 ml' }, vol: '3 Soins', price: 185, img: 'assets/img/hero-apothecary.jpg', category: 'coffrets' },
    'baume-corps': { id: 'baume-corps', name: { fr: 'Baume Corps Cèdre & Pin', en: 'Cedar & Pine Body Balm' }, notes: { fr: 'Cèdre de l’Atlas · Cire d’Abeille', en: 'Atlas Cedar · Alpine Beeswax' }, vol: '150 ml', price: 64, img: 'assets/img/editorial-extraction.jpg', category: 'corps' }
  };

  const I18N = {
    fr: {
      announcement: 'Livraison offerte dès 85 € · Formulé et mis en flacon en Haute-Savoie',
      nav_shop: 'Boutique', nav_rituals: 'Rituels', nav_journal: 'Journal', nav_maison: 'La Maison', bag_label: 'Panier',
      hero_eyebrow: 'Apothicaire Botanique · Haute-Savoie', hero_title_1: 'L’Apothicaire', hero_title_em: 'des Cimes.',
      hero_lead: 'Soins botaniques formulés à froid à partir de plantes alpines récoltées à la main en Haute-Savoie. Flaconnés en verre ambré rechargeable.',
      hero_cta_primary: 'Découvrir la Collection', hero_cta_secondary: 'Explorer le Sérum Alpin',
      hero_meta_1: '100 % Origine Naturelle', hero_meta_2: 'Macération 28 Jours', hero_meta_3: 'Annecy · Paris',
      sig_eyebrow: 'Collection Signature', sig_title: 'Quatre essentiels d’altitude',
      sig_desc: 'Chaque formulation associe des extraits alpins pressés à froid à des textures sensorielles d’une pureté remarquable.',
      sig_view_all: 'Voir toute la boutique', quick_add: '+ Ajouter au panier',
      story_eyebrow: 'Notre Savoir-Faire', story_title_1: 'Macération lente à', story_title_em: '1 650 mètres', story_title_2: 'd’altitude.',
      story_p: 'Dans notre laboratoire d’Annecy-le-Vieux, chaque fleur d’édelweiss, aiguille de pin cembro et racine de gentiane macère lentement durant vingt-huit jours sans chauffage excessif, préservant l’intégralité des actifs antioxydants.',
      fact_1_label: 'Ingrédients naturels', fact_2_label: 'Jours de macération', fact_3_label: 'Verre rechargeable', story_cta: 'Lire notre histoire',
      pillar_1_t: 'Cueillette Raisonnée', pillar_1_p: 'Nos plantes sont récoltées à la main entre juin et septembre auprès de producteurs biologiques de Haute-Savoie et du Valais.',
      pillar_2_t: 'Verre Ambré Protecteur', pillar_2_p: 'Chaque flacon filtre naturellement les rayons UV pour préserver la vitalité des huiles végétales sans conservateurs synthétiques.',
      pillar_3_t: 'Petites Séries Numérotées', pillar_3_p: 'Nous produisons par lots de 400 unités afin de garantir une fraîcheur irréprochable de la récolte jusqu’à votre salle de bain.',
      journal_eyebrow: 'Le Journal Botanique', journal_title: 'Carnets de Haute-Savoie', journal_all: 'Lire le journal',
      footer_desc: 'Apothicaire botanique fondé en Haute-Savoie. Des soins sobres, sensoriels et durables, formulés en petites séries.',
      footer_col_1: 'Boutique', footer_col_2: 'La Maison', footer_col_3: 'Lettre Botanique',
      footer_news_p: 'Recevez nos carnets de récolte saisonniers et invitations aux comptoirs d’Annecy et Paris.', footer_news_btn: 'S’inscrire',
      bag_title: 'Votre Panier', bag_free_ok: 'Livraison offerte débloquée — 2 échantillons botaniques inclus.', bag_subtotal: 'Sous-total', bag_checkout: 'Passer la commande', toast_added: 'Ajouté au panier',
      shop_title: 'La Collection Botanique', shop_sub: 'Huit formulations essentielles pensées comme un rituel sobre et complet pour le visage et le corps.',
      tab_all: 'Tout', tab_serums: 'Sérums', tab_visage: 'Soins Visage', tab_corps: 'Corps', tab_coffrets: 'Coffrets',
      pdp_eyebrow: 'Sérum Visage · Haute-Savoie', pdp_stock: 'En stock · Expédié sous 24 h',
      pdp_desc: 'Un sérum huileux d’une finesse exceptionnelle, concentré en édelweiss biologique des Alpes et en baies d’argousier pressées à froid. Il restaure la barrière lipidique, apaise les peaux exposées au froid et révèle un éclat calme et durable.',
      pdp_vol_label: 'Choisir le format', pdp_add: 'Ajouter au panier',
      acc_1_t: 'Ingrédients Clés & Origine', acc_1_p: 'Extrait d’Édelweiss bio (Haute-Savoie), huile de baies d’Argousier pressée à froid (Valais), squalane d’olive et vitamine E naturelle. 99,6 % d’origine naturelle, vegan et sans parfum de synthèse.',
      acc_2_t: 'Rituel d’Application', acc_2_p: 'Matin et soir, chauffez trois à quatre gouttes au creux des paumes puis appliquez par pressions lentes sur peau légèrement humide après la Brume des Glaciers.',
      acc_3_t: 'Livraison, Échantillons & Retours', acc_3_p: 'Livraison Colissimo neutre en carbone offerte dès 85 €. Deux fioles d’échantillons glissées dans chaque commande. Retours gratuits sous 30 jours.',
      pair_title: 'Compléter le Rituel', journal_hero_t: 'La Maison & Le Journal',
      journal_hero_p: 'Récits de cueillette en Haute-Savoie, savoir-faire d’extraction lente et architecture de nos comptoirs.',
      boutiques_eyebrow: 'Nos Comptoirs', boutiques_title: 'Rencontrer la Maison'
    },
    en: {
      announcement: 'Complimentary shipping from €85 · Formulated & bottled in Haute-Savoie, France',
      nav_shop: 'Shop', nav_rituals: 'Rituals', nav_journal: 'Journal', nav_maison: 'Maison', bag_label: 'Bag',
      hero_eyebrow: 'Botanical Apothecary · Haute-Savoie', hero_title_1: 'The Alpine', hero_title_em: 'Apothecary.',
      hero_lead: 'Cold-infused botanical skincare crafted from hand-harvested alpine plants in Haute-Savoie. Bottled in refillable amber glass.',
      hero_cta_primary: 'Explore the Collection', hero_cta_secondary: 'Discover Alpine Serum',
      hero_meta_1: '100% Natural Origin', hero_meta_2: '28-Day Maceration', hero_meta_3: 'Annecy · Paris',
      sig_eyebrow: 'Signature Collection', sig_title: 'Four high-altitude essentials',
      sig_desc: 'Each formulation pairs cold-pressed alpine extracts with quiet, sensory textures of remarkable purity.',
      sig_view_all: 'View full catalog', quick_add: '+ Quick Add',
      story_eyebrow: 'Our Craft', story_title_1: 'Slow maceration at', story_title_em: '1,650 metres', story_title_2: 'elevation.',
      story_p: 'Inside our Annecy-le-Vieux studio, every edelweiss blossom, Swiss pine needle and gentian root infuses slowly over twenty-eight days without excess heat, preserving full antioxidant potency.',
      fact_1_label: 'Natural origin', fact_2_label: 'Days maceration', fact_3_label: 'Refillable glass', story_cta: 'Read our story',
      pillar_1_t: 'Mindful Wildcrafting', pillar_1_p: 'Our botanicals are hand-harvested between June and September with certified organic growers across Haute-Savoie and Valais.',
      pillar_2_t: 'Protective Amber Glass', pillar_2_p: 'Every apothecary bottle naturally filters UV light to safeguard botanical oils without synthetic preservatives.',
      pillar_3_t: 'Numbered Small Batches', pillar_3_p: 'We compound in batches of 400 units to preserve peak freshness from mountain harvest to your daily ritual.',
      journal_eyebrow: 'Botanical Journal', journal_title: 'Notes from Haute-Savoie', journal_all: 'Read the journal',
      footer_desc: 'Botanical apothecary founded in Haute-Savoie. Unhurried, tactile skincare formulated in numbered small batches.',
      footer_col_1: 'Shop', footer_col_2: 'The Maison', footer_col_3: 'Botanical Letter',
      footer_news_p: 'Receive seasonal harvest notes and invitations to our Annecy and Paris apothecary spaces.', footer_news_btn: 'Subscribe',
      bag_title: 'Your Bag', bag_free_ok: 'Complimentary shipping unlocked — 2 botanical samples included.', bag_subtotal: 'Subtotal', bag_checkout: 'Proceed to Checkout', toast_added: 'Added to your bag',
      shop_title: 'The Botanical Collection', shop_sub: 'Eight essential formulations conceived as a calm, complete daily ritual for face and body.',
      tab_all: 'All', tab_serums: 'Serums', tab_visage: 'Face Care', tab_corps: 'Body', tab_coffrets: 'Gift Sets',
      pdp_eyebrow: 'Facial Serum · Haute-Savoie', pdp_stock: 'In stock · Dispatches within 24h',
      pdp_desc: 'An extraordinarily fine botanical oil serum concentrated in organic alpine edelweiss and cold-pressed sea buckthorn berries. Restores the lipid barrier, calms wind-exposed skin, and leaves a quiet, lasting radiance.',
      pdp_vol_label: 'Select volume', pdp_add: 'Add to Bag',
      acc_1_t: 'Key Ingredients & Origin', acc_1_p: 'Organic Edelweiss extract (Haute-Savoie), cold-pressed Sea Buckthorn berry oil (Valais), olive squalane and natural vitamin E. 99.6% natural origin, certified vegan and free from synthetic fragrance.',
      acc_2_t: 'Application Ritual', acc_2_p: 'Morning and evening, warm three to four drops between your palms and press gently onto damp skin immediately following Glacier Botanical Mist.',
      acc_3_t: 'Shipping, Samples & Returns', acc_3_p: 'Carbon-neutral shipping complimentary on orders over €85. Two glass sample vials included with every order. Free 30-day returns.',
      pair_title: 'Complete the Ritual', journal_hero_t: 'The Maison & Journal',
      journal_hero_p: 'Field notes from Haute-Savoie harvests, slow cold-extraction craft, and the architecture of our boutiques.',
      boutiques_eyebrow: 'Our Boutiques', boutiques_title: 'Visit the Maison'
    }
  };

  let lang = localStorage.getItem('valmonte_lang') || 'fr';
  let bag = JSON.parse(localStorage.getItem('valmonte_bag') || 'null') || [{ id: 'serum-alpin', vol: '50 ml', price: 94, qty: 1 }];
  function saveBag() { localStorage.setItem('valmonte_bag', JSON.stringify(bag)); }
  function formatPrice(val) { return lang === 'fr' ? (val + ' €') : ('€' + val); }

  function applyLang(nextLang) {
    lang = nextLang;
    localStorage.setItem('valmonte_lang', lang);
    document.documentElement.lang = lang;
    document.querySelectorAll('.lang-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.lang === lang));
    const dict = I18N[lang];
    document.querySelectorAll('[data-i18n]').forEach((el) => { if (dict[el.dataset.i18n]) el.textContent = dict[el.dataset.i18n]; });
    document.querySelectorAll('[data-prod-name]').forEach((el) => { const p = PRODUCTS[el.dataset.prodName]; if (p) el.textContent = p.name[lang]; });
    document.querySelectorAll('[data-prod-notes]').forEach((el) => { const p = PRODUCTS[el.dataset.prodNotes]; if (p) el.textContent = p.notes[lang]; });
    document.querySelectorAll('[data-price-eur]').forEach((el) => { el.textContent = formatPrice(Number(el.dataset.priceEur)); });
    renderBag();
  }

  function showToast(msg) {
    let t = document.getElementById('vm-toast');
    if (!t) { t = document.createElement('div'); t.id = 'vm-toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._timer); t._timer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  function addToBag(id, vol, price, qty) {
    const p = PRODUCTS[id]; if (!p) return;
    const targetVol = vol || p.vol; const targetPrice = price || p.price; const addQty = qty || 1;
    const existing = bag.find((it) => it.id === id && it.vol === targetVol);
    if (existing) existing.qty += addQty; else bag.push({ id: id, vol: targetVol, price: targetPrice, qty: addQty });
    saveBag(); renderBag(); showToast(I18N[lang].toast_added + ' · ' + p.name[lang]);
  }

  function renderBag() {
    const totalQty = bag.reduce((s, i) => s + i.qty, 0);
    const totalEur = bag.reduce((s, i) => s + i.price * i.qty, 0);
    document.querySelectorAll('.bag-count').forEach((el) => { el.textContent = '(' + totalQty + ')'; });
    const sub = document.getElementById('bag-subtotal-val'); if (sub) sub.textContent = formatPrice(totalEur);
    const list = document.getElementById('bag-items'); if (!list) return;
    list.innerHTML = bag.map((item, idx) => {
      const p = PRODUCTS[item.id] || PRODUCTS['serum-alpin'];
      return '<div class="bag-item"><img src="' + p.img + '" alt="' + p.name[lang] + '"><div>' +
        '<div class="bag-item-title">' + p.name[lang] + '</div>' +
        '<div class="bag-item-meta">' + item.vol + ' · ' + p.notes[lang] + '</div>' +
        '<div class="bag-item-row"><div class="bag-qty"><button type="button" data-bag-dec="' + idx + '">−</button><span>' + item.qty + '</span><button type="button" data-bag-inc="' + idx + '">+</button></div><strong>' + formatPrice(item.price * item.qty) + '</strong></div>' +
        '</div></div>';
    }).join('');
  }

  function toggleDrawer(open) {
    const d = document.getElementById('bag-drawer'); const b = document.getElementById('drawer-backdrop');
    if (!d || !b) return; d.classList.toggle('open', open); b.classList.toggle('open', open);
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.lang-btn').forEach((btn) => btn.addEventListener('click', () => applyLang(btn.dataset.lang)));
    document.querySelectorAll('.bag-trigger').forEach((btn) => btn.addEventListener('click', () => toggleDrawer(true)));
    const closeBtn = document.getElementById('bag-close'); if (closeBtn) closeBtn.addEventListener('click', () => toggleDrawer(false));
    const backdrop = document.getElementById('drawer-backdrop'); if (backdrop) backdrop.addEventListener('click', () => toggleDrawer(false));
    document.addEventListener('click', (e) => {
      const inc = e.target.closest('[data-bag-inc]'); const dec = e.target.closest('[data-bag-dec]'); const quick = e.target.closest('[data-quick-add]');
      if (inc) { bag[Number(inc.dataset.bagInc)].qty += 1; saveBag(); renderBag(); }
      else if (dec) { const i = Number(dec.dataset.bagDec); bag[i].qty -= 1; if (bag[i].qty <= 0) bag.splice(i, 1); saveBag(); renderBag(); }
      else if (quick) { e.preventDefault(); addToBag(quick.dataset.quickAdd); }
    });
    const tabs = document.querySelectorAll('.filter-tab');
    tabs.forEach((tab) => tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active')); tab.classList.add('active');
      const cat = tab.dataset.filter; let visible = 0;
      document.querySelectorAll('[data-product-cat]').forEach((card) => { const m = cat === 'all' || card.dataset.productCat === cat; card.style.display = m ? '' : 'none'; if (m) visible += 1; });
      const cnt = document.getElementById('catalog-count'); if (cnt) cnt.textContent = visible + ' formulations';
    }));
    const mainImg = document.getElementById('pdp-main-photo');
    document.querySelectorAll('.pdp-thumb').forEach((thumb) => thumb.addEventListener('click', () => {
      document.querySelectorAll('.pdp-thumb').forEach((t) => t.classList.remove('active')); thumb.classList.add('active');
      if (mainImg) mainImg.src = thumb.dataset.src;
    }));
    let selectedVol = '50 ml'; let selectedPrice = 94; let pdpQty = 1;
    document.querySelectorAll('.vol-btn').forEach((btn) => btn.addEventListener('click', () => {
      document.querySelectorAll('.vol-btn').forEach((b) => b.classList.remove('active')); btn.classList.add('active');
      selectedVol = btn.dataset.vol; selectedPrice = Number(btn.dataset.price);
      const pEl = document.getElementById('pdp-live-price'); if (pEl) { pEl.dataset.priceEur = String(selectedPrice); pEl.textContent = formatPrice(selectedPrice); }
    }));
    const qv = document.getElementById('pdp-qty-val'); const qd = document.getElementById('pdp-qty-dec'); const qi = document.getElementById('pdp-qty-inc');
    if (qd && qi && qv) {
      qd.addEventListener('click', () => { pdpQty = Math.max(1, pdpQty - 1); qv.textContent = String(pdpQty); });
      qi.addEventListener('click', () => { pdpQty += 1; qv.textContent = String(pdpQty); });
    }
    const pdpAdd = document.getElementById('pdp-add-btn');
    if (pdpAdd) pdpAdd.addEventListener('click', () => { addToBag('serum-alpin', selectedVol, selectedPrice, pdpQty); toggleDrawer(true); });
    document.querySelectorAll('.accordion-trigger').forEach((tr) => tr.addEventListener('click', () => tr.closest('.accordion-item').classList.toggle('open')));
    applyLang(lang);
  });
})();