<?php

declare(strict_types=1);

require_once __DIR__ . '/../wp-turbo-edge-perf.php';

use TurboEdgePerf\Cache\TagCacheStore;
use TurboEdgePerf\I18n\MultilingualRouter;
use TurboEdgePerf\Optimizer\AssetPipeline;
use TurboEdgePerf\Optimizer\MediaPipeline;
use TurboEdgePerf\Rest\PerfLabController;

$passed = 0;
$failed = 0;

function assertTrue(bool $condition, string $label): void
{
    global $passed, $failed;
    if ($condition) {
        $passed++;
        echo "  [PASS] {$label}\n";
    } else {
        $failed++;
        echo "  [FAIL] {$label}\n";
    }
}

function assertSame(mixed $expected, mixed $actual, string $label): void
{
    assertTrue($expected === $actual, $label . ($expected === $actual ? '' : ' (expected ' . var_export($expected, true) . ', got ' . var_export($actual, true) . ')'));
}

echo "Running WP Turbo Edge Perf PHP Test Suite...\n\n";

echo "[Suite 1] TagCacheStore (Surrogate-Key & SWR)\n";
$tmpDir = sys_get_temp_dir() . '/turbo-edge-test-' . bin2hex(random_bytes(4));
$cache = new TagCacheStore($tmpDir, defaultTtl: 300, defaultSwr: 600);
$now = 1_700_000_000;

$cache->set('/fr/services/', '<html>FR Services</html>', ['post:42', 'locale:fr', 'term:news'], 300, 600, $now);
$cache->set('/en/services/', '<html>EN Services</html>', ['post:42', 'locale:en'], 300, 600, $now);
$cache->set('/de/kontakt/',  '<html>DE Kontakt</html>',  ['post:99', 'locale:de'], 300, 600, $now);

$hit = $cache->get('/fr/services/', $now + 60);
assertSame('HIT', $hit['status'], 'Fresh entry returns HIT');
assertSame('<html>FR Services</html>', $hit['payload'], 'Payload matches stored HTML');
assertTrue(str_contains($hit['headers']['Cache-Control'], 'stale-while-revalidate=600'), 'SWR Cache-Control header emitted');
assertTrue(str_contains($hit['headers']['Surrogate-Key'], 'post:42'), 'Surrogate-Key header contains post:42');

$stale = $cache->get('/fr/services/', $now + 450);
assertSame('STALE', $stale['status'], 'Entry inside SWR window returns STALE');

$purgedFr = $cache->purgeByTag('locale:fr');
assertSame(1, $purgedFr, 'Purging locale:fr invalidates exactly 1 entry');
assertSame('MISS', $cache->get('/fr/services/', $now + 60)['status'], 'Purged /fr/services/ is now MISS');
assertSame('HIT', $cache->get('/en/services/', $now + 60)['status'], 'Unrelated /en/services/ remains HIT');

$purgedPost42 = $cache->purgeByTag('post:42');
assertSame(1, $purgedPost42, 'Purging post:42 removes remaining /en/services/ entry');
assertSame('HIT', $cache->get('/de/kontakt/', $now + 60)['status'], 'Entry with post:99 remains intact');

$expired = $cache->get('/de/kontakt/', $now + 1200);
assertSame('MISS', $expired['status'], 'Entry past TTL+SWR expires to MISS');

$stats = $cache->stats();
assertTrue($stats['hits'] >= 3 && $stats['stale_hits'] === 1 && $stats['purges'] === 2, 'Telemetry counters track hits, stale_hits, and purges');

echo "\n[Suite 2] AssetPipeline (Critical CSS, Preload & Script Defer/Delay)\n";
$assets = new AssetPipeline();
$sampleHtml = <<<HTML
<!DOCTYPE html>
<html>
<head>
  <link rel="stylesheet" href="/wp-content/themes/agency/style.css">
  <script src="/wp-content/themes/agency/app.js"></script>
  <script src="/wp-content/plugins/analytics/gtag.js"></script>
  <script src="/wp-includes/js/dist/hooks.min.js"></script>
</head>
<body><h1>Hello</h1></body>
</html>
HTML;

$optHtml = $assets->optimizeDocument($sampleHtml, [
    'critical_css'    => '/* hero */ .hero { display: grid; gap: 16px; }',
    'hero_image'      => '/wp-content/uploads/hero.avif',
    'hero_image_type' => 'image/avif',
]);

assertTrue(str_contains($optHtml, '<style id="turbo-critical-css">.hero{display:grid;gap:16px}</style>'), 'Critical CSS is minified and inlined');
assertTrue(str_contains($optHtml, '<link rel="preload" as="style" href="/wp-content/themes/agency/style.css"'), 'Stylesheet converted to non-blocking preload swap');
assertTrue(str_contains($optHtml, '<link rel="preload" as="image" href="/wp-content/uploads/hero.avif" type="image/avif" fetchpriority="high">'), 'Hero image preload injected with fetchpriority=high');
assertTrue(str_contains($optHtml, '<script src="/wp-content/themes/agency/app.js" defer></script>'), 'Standard script receives defer attribute');
assertTrue(str_contains($optHtml, 'type="turbo/delayed" data-turbo-src="/wp-content/plugins/analytics/gtag.js"'), 'Analytics script delayed until first interaction');
assertTrue(str_contains($optHtml, 'id="turbo-delay-loader"'), 'Interaction delay loader script injected before </body>');
assertTrue(str_contains($optHtml, '<script src="/wp-includes/js/dist/hooks.min.js"></script>'), 'Excluded core script remains untouched');

echo "\n[Suite 3] MediaPipeline (AVIF/WebP <picture> & Zero-CLS Attributes)\n";
$media = new MediaPipeline([480, 960, 1440], 1200, 675);
$contentHtml = '<p><img src="/uploads/hero.jpg" alt="Hero"><img src="/uploads/card.png" alt="Card"></p>';
$optMedia = $media->optimizeHtml($contentHtml, [
    '/uploads/hero.jpg' => ['width' => 1440, 'height' => 810],
]);

assertTrue(str_contains($optMedia, '<source type="image/avif" srcset="/uploads/hero-480w.avif 480w, /uploads/hero-960w.avif 960w, /uploads/hero-1440w.avif 1440w"'), 'AVIF responsive srcset generated for hero');
assertTrue(str_contains($optMedia, '<source type="image/webp" srcset="/uploads/hero-480w.webp 480w, /uploads/hero-960w.webp 960w, /uploads/hero-1440w.webp 1440w"'), 'WebP responsive srcset generated for hero');
assertTrue(str_contains($optMedia, 'width="1440" height="810" fetchpriority="high" decoding="sync"'), 'LCP hero gets explicit dimensions + fetchpriority=high');
assertTrue(str_contains($optMedia, 'src="/uploads/card.png" alt="Card" width="1200" height="675" loading="lazy" decoding="async"'), 'Below-the-fold image gets default dimensions + loading=lazy');

echo "\n[Suite 4] MultilingualRouter (FR / EN / DE Hreflang & Parity Audit)\n";
$routes = MultilingualRouter::defaultRouteMap();
$routes['changelog'] = [
    'fr' => '/fr/notes-de-version/',
    'en' => '/en/release-notes/',
    'de' => '',
];
$router = new MultilingualRouter('https://stellarweb.solutions', 'fr', [
    'fr' => 'fr-FR',
    'en' => 'en-US',
    'de' => 'de-DE',
], $routes);

$resolvedDe = $router->resolve('/de/leistungen/');
assertSame('de', $resolvedDe['locale'], 'Resolves /de/leistungen/ to German locale');
assertSame('de-DE', $resolvedDe['hreflang'], 'Maps de locale to de-DE BCP-47 tag');
assertSame('services', $resolvedDe['route_key'], 'Matches localized German slug to services route key');
assertSame('locale:de', $resolvedDe['cache_tag'], 'Produces locale:de surrogate cache tag');

$headLinks = $router->renderHeadLinks('/fr/services/');
assertTrue(str_contains($headLinks, '<link rel="canonical" href="https://stellarweb.solutions/fr/services/">'), 'Emits canonical link for FR services');
assertTrue(str_contains($headLinks, 'hreflang="fr-FR" href="https://stellarweb.solutions/fr/services/"'), 'Emits fr-FR hreflang alternate');
assertTrue(str_contains($headLinks, 'hreflang="en-US" href="https://stellarweb.solutions/en/services/"'), 'Emits en-US hreflang alternate');
assertTrue(str_contains($headLinks, 'hreflang="de-DE" href="https://stellarweb.solutions/de/leistungen/"'), 'Emits de-DE hreflang alternate');
assertTrue(str_contains($headLinks, 'hreflang="x-default" href="https://stellarweb.solutions/fr/services/"'), 'Emits x-default pointing to FR default');

$audit = $router->auditParity();
assertSame(6, $audit['total_routes'], 'Parity audit counts all 6 routes');
assertSame(5, $audit['complete_routes'], 'Parity audit detects 5 complete routes');
assertSame(1, count($audit['missing']), 'Parity audit flags 1 missing translation');
assertSame('de', $audit['missing'][0]['locale'], 'Missing translation identified as de');

echo "\n[Suite 5] PerfLabController (Nonce Check & Tag Purge Endpoint)\n";
$controller = new PerfLabController($cache, $router);
assertSame(false, $controller->checkPermission(['headers' => []]), 'Rejects REST call without X-WP-Nonce header');
assertSame(true, $controller->checkPermission(['headers' => ['X-WP-Nonce' => 'a1b2c3d4e5']]), 'Accepts REST call with valid X-WP-Nonce');

$cache->set('/fr/contact/', '<html>FR Contact</html>', ['post:88', 'locale:fr'], 300, 600, $now);
$purgeRes = $controller->purgeCache(['body' => ['tags' => ['post:88']]]);
assertSame(true, $purgeRes['ok'], 'REST cache purge returns ok=true');
assertSame(1, $purgeRes['purged'], 'REST cache purge removes targeted tag entry');

$cache->purgeAll();
@rmdir($tmpDir . '/entries');
@rmdir($tmpDir . '/tags');
@rmdir($tmpDir);

echo "\nSummary: {$passed} passed, {$failed} failed.\n";
exit($failed === 0 ? 0 : 1);
