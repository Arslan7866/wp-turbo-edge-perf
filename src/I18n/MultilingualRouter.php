<?php

declare(strict_types=1);

namespace TurboEdgePerf\I18n;

/**
 * Multilingual FR / EN / DE router:
 * - Resolves locale from URL path prefix (/fr/, /en/, /de/) or Accept-Language
 * - Emits valid <link rel="alternate" hreflang="..."> and x-default tags
 * - Enforces clean canonical URLs
 * - Audits translation parity across locales to surface missing slugs
 */
final class MultilingualRouter
{
    private string $siteOrigin;
    private string $defaultLocale;

    /** @var array<string, string> */
    private array $locales;

    /** @var array<string, array<string, string>> */
    private array $routeMap;

    /**
     * @param array<string, string> $locales
     * @param array<string, array<string, string>> $routeMap
     */
    public function __construct(
        string $siteOrigin = 'https://stellarweb.solutions',
        string $defaultLocale = 'fr',
        array $locales = [
            'fr' => 'fr-FR',
            'en' => 'en-US',
            'de' => 'de-DE',
        ],
        array $routeMap = []
    ) {
        $this->siteOrigin = rtrim($siteOrigin, '/');
        $this->defaultLocale = $defaultLocale;
        $this->locales = $locales;
        $this->routeMap = $routeMap !== [] ? $routeMap : self::defaultRouteMap();
    }

    /**
     * @return array{locale: string, hreflang: string, route_key: ?string, canonical: string, cache_tag: string}
     */
    public function resolve(string $requestPath, string $acceptLanguage = ''): array
    {
        $cleanPath = '/' . ltrim((string) parse_url($requestPath, PHP_URL_PATH), '/');
        $cleanPath = $cleanPath === '/' ? '/' : rtrim($cleanPath, '/') . '/';

        $locale = $this->extractLocaleFromPath($cleanPath);
        if ($locale === null) {
            $locale = $this->negotiateAcceptLanguage($acceptLanguage) ?? $this->defaultLocale;
        }

        $routeKey = $this->matchRouteKey($cleanPath);
        $canonicalPath = $cleanPath;

        if ($routeKey !== null && isset($this->routeMap[$routeKey][$locale])) {
            $canonicalPath = $this->routeMap[$routeKey][$locale];
        } elseif (!str_starts_with($cleanPath, '/' . $locale . '/')) {
            $canonicalPath = '/' . $locale . ($cleanPath === '/' ? '/' : $cleanPath);
        }

        return [
            'locale'    => $locale,
            'hreflang'  => $this->locales[$locale] ?? $locale,
            'route_key' => $routeKey,
            'canonical' => $this->siteOrigin . $canonicalPath,
            'cache_tag' => 'locale:' . $locale,
        ];
    }

    /**
     * @return list<array{hreflang: string, href: string, locale: string}>
     */
    public function getHreflangAlternates(string $routeKeyOrPath): array
    {
        $routeKey = isset($this->routeMap[$routeKeyOrPath])
            ? $routeKeyOrPath
            : $this->matchRouteKey($routeKeyOrPath);

        if ($routeKey === null || !isset($this->routeMap[$routeKey])) {
            return [];
        }

        $alternates = [];
        $translations = $this->routeMap[$routeKey];

        foreach ($this->locales as $locale => $bcp47) {
            if (!isset($translations[$locale]) || $translations[$locale] === '') {
                continue;
            }
            $alternates[] = [
                'hreflang' => $bcp47,
                'href'     => $this->siteOrigin . $translations[$locale],
                'locale'   => $locale,
            ];
        }

        if (isset($translations[$this->defaultLocale]) && $translations[$this->defaultLocale] !== '') {
            $alternates[] = [
                'hreflang' => 'x-default',
                'href'     => $this->siteOrigin . $translations[$this->defaultLocale],
                'locale'   => $this->defaultLocale,
            ];
        }

        return $alternates;
    }

    public function renderHeadLinks(string $requestPath): string
    {
        $resolved = $this->resolve($requestPath);
        $lines = [
            sprintf(
                '<link rel="canonical" href="%s">',
                htmlspecialchars($resolved['canonical'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')
            ),
        ];

        $alternates = $this->getHreflangAlternates($resolved['route_key'] ?? $requestPath);
        foreach ($alternates as $alt) {
            $lines[] = sprintf(
                '<link rel="alternate" hreflang="%s" href="%s">',
                htmlspecialchars($alt['hreflang'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
                htmlspecialchars($alt['href'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')
            );
        }

        return implode("\n", $lines) . "\n";
    }

    /**
     * @return array{total_routes: int, complete_routes: int, parity_score: float, missing: list<array{route: string, locale: string}>, per_locale: array<string, array{translated: int, total: int, coverage: float}>}
     */
    public function auditParity(): array
    {
        $totalRoutes = count($this->routeMap);
        $completeRoutes = 0;
        $missing = [];
        $perLocaleCounts = array_fill_keys(array_keys($this->locales), 0);

        foreach ($this->routeMap as $routeKey => $translations) {
            $allPresent = true;
            foreach (array_keys($this->locales) as $locale) {
                if (isset($translations[$locale]) && trim($translations[$locale]) !== '') {
                    $perLocaleCounts[$locale]++;
                } else {
                    $allPresent = false;
                    $missing[] = ['route' => $routeKey, 'locale' => $locale];
                }
            }
            if ($allPresent) {
                $completeRoutes++;
            }
        }

        $totalSlots = $totalRoutes * count($this->locales);
        $filledSlots = array_sum($perLocaleCounts);
        $parityScore = $totalSlots > 0 ? round(($filledSlots / $totalSlots) * 100, 1) : 100.0;

        $perLocale = [];
        foreach ($perLocaleCounts as $locale => $count) {
            $perLocale[$locale] = [
                'translated' => $count,
                'total'      => $totalRoutes,
                'coverage'   => $totalRoutes > 0 ? round(($count / $totalRoutes) * 100, 1) : 100.0,
            ];
        }

        return [
            'total_routes'    => $totalRoutes,
            'complete_routes' => $completeRoutes,
            'parity_score'    => $parityScore,
            'missing'         => $missing,
            'per_locale'      => $perLocale,
        ];
    }

    private function extractLocaleFromPath(string $path): ?string
    {
        if (preg_match('#^/([a-z]{2})(?:/|$)#i', $path, $m) === 1) {
            $candidate = strtolower($m[1]);
            if (isset($this->locales[$candidate])) {
                return $candidate;
            }
        }
        return null;
    }

    private function negotiateAcceptLanguage(string $header): ?string
    {
        if (trim($header) === '') {
            return null;
        }
        foreach (explode(',', $header) as $part) {
            $lang = strtolower(substr(trim(explode(';', $part)[0]), 0, 2));
            if (isset($this->locales[$lang])) {
                return $lang;
            }
        }
        return null;
    }

    private function matchRouteKey(string $path): ?string
    {
        $normalized = '/' . ltrim($path, '/');
        $normalized = $normalized === '/' ? '/' : rtrim($normalized, '/') . '/';

        foreach ($this->routeMap as $routeKey => $translations) {
            foreach ($translations as $localizedPath) {
                $target = $localizedPath === '/' ? '/' : rtrim($localizedPath, '/') . '/';
                if ($target === $normalized) {
                    return $routeKey;
                }
            }
        }
        return null;
    }

    /**
     * @return array<string, array<string, string>>
     */
    public static function defaultRouteMap(): array
    {
        return [
            'home' => [
                'fr' => '/fr/',
                'en' => '/en/',
                'de' => '/de/',
            ],
            'services' => [
                'fr' => '/fr/services/',
                'en' => '/en/services/',
                'de' => '/de/leistungen/',
            ],
            'performance-audit' => [
                'fr' => '/fr/audit-performance/',
                'en' => '/en/performance-audit/',
                'de' => '/de/performance-audit/',
            ],
            'case-studies' => [
                'fr' => '/fr/etudes-de-cas/',
                'en' => '/en/case-studies/',
                'de' => '/de/fallstudien/',
            ],
            'contact' => [
                'fr' => '/fr/contact/',
                'en' => '/en/contact/',
                'de' => '/de/kontakt/',
            ],
        ];
    }
}
