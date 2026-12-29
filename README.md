# WP Turbo Edge Perf — Maison Valmonté Storefront

**Bilingual (`FR / EN`) luxury WordPress / WooCommerce & Bricks Builder commercial storefront (`Maison Valmonté — Haute-Savoie`) in a Warm Editorial Color-Block aesthetic, paired with a strict PHP 8.2+ Core Web Vitals optimizer, surrogate-key tag edge cache, and multilingual `hreflang` routing plugin.**

I built `wp-turbo-edge-perf` to demonstrate how commercial French e-commerce storefronts can pair expressive modern editorial design (warm Clay Parchment `#EFE6D8`, Deep Botanical Forest `#162C22`, Burnt Terracotta `#C45736`, Botanical Sage `#D9E3D8`, and Honey Ochre `#D9A043`, set in `Fraunces` + `Plus Jakarta Sans`) with sub-second Core Web Vitals: atomic tag-based edge invalidation, zero-CLS responsive AVIF/WebP media rewriting, render-blocking asset elimination, and clean `FR / EN / DE` `hreflang` routing without plugin bloat.

---

## Live Storefront Showcase — Maison Valmonté (Warm Color-Block Mode)

The `demo/` directory contains a complete 4-page bilingual (`FR | EN`) luxury botanical apothecary storefront with live language switching, interactive category pill filters, product format & gallery selectors, botanical accordions, and an animated slide-out shopping bag drawer (`Panier`).

### 1. Home — Split Forest & Terracotta Editorial Hero
![Home Hero](docs/screenshots/01-home-hero.png)

### 2. Home — Signature Collection (Warm Clay-Parchment)
![Signature Collection](docs/screenshots/02-home-signature-collection.png)

### 3. Home — Alpine Extraction Story (Deep Botanical Forest)
![Botanical Story](docs/screenshots/03-home-botanical-story.png)

### 4. Home — 3-Step Daily Ritual (Botanical Sage) & Boutique Footer
![Daily Ritual & Footer](docs/screenshots/04-home-rituals-footer.png)

### 5. Boutique Catalog — Interactive Pill Filters & 8 Formulations
![Boutique Catalog](docs/screenshots/05-shop-catalog-top.png)

### 6. Boutique Catalog — Live Slide-Out Shopping Bag Drawer (`Panier`)
![Shopping Bag Drawer](docs/screenshots/06-shop-catalog-bag.png)

### 7. Product Detail — Sérum Alpin Régénérant (Gallery & Format Selector)
![Product Detail Hero](docs/screenshots/07-product-detail-hero.png)

### 8. Product Detail — Clinical Notes, Ingredients & Ritual Pairing
![Product Detail Clinical & Ritual](docs/screenshots/08-product-detail-ritual.png)

### 9. La Maison & Le Journal — Haute-Savoie Editorial Feature
![Journal Alpine Hero](docs/screenshots/09-journal-alpine-hero.png)

### 10. Carnets de Haute-Savoie & Annecy / Paris Flagship Boutiques
![Journal Essays & Boutiques](docs/screenshots/10-journal-essays-boutiques.png)

---

## PHP 8.2+ Plugin Architecture

- `src/Cache/TagCacheStore.php` — Surrogate-key tag-based edge cache store with atomic tag invalidation, stale-while-revalidate metadata, and hit/miss telemetry.
- `src/Optimizer/AssetPipeline.php` — Critical CSS inlining, non-critical stylesheet preloading, script `defer`/`module` rewriting, and resource hint injection.
- `src/Optimizer/MediaPipeline.php` — Zero-CLS `width`/`height` dimension enforcement, `<picture>` AVIF/WebP rewriting, and LCP `fetchpriority="high"` hero optimization.
- `src/I18n/MultilingualRouter.php` — Clean `FR / EN / DE` slug routing, canonical & `hreflang` alternate link generation, and `x-default` handling.
- `src/Rest/PerfLabController.php` — WordPress REST API endpoints for cache inspection, targeted tag purging, and Core Web Vitals telemetry.

---

## Verification & Automated Tests

```bash
php tests/run-tests.php
node tests/perf-lab.test.mjs
```

- **PHP Suite:** `40 / 40` unit & integration assertions passing (tag cache, asset pipeline, media pipeline, multilingual router, REST endpoints).
- **JavaScript Suite:** `6 / 6` Core Web Vitals engine assertions passing.

---

## License

MIT License — see `LICENSE`.
