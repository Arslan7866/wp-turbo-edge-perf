<?php

declare(strict_types=1);

namespace TurboEdgePerf\Optimizer;

/**
 * Responsive media rewriter:
 * - Wraps JPEG/PNG images in <picture> with AVIF and WebP <source> elements
 * - Generates responsive srcset + sizes attributes
 * - Enforces explicit width/height attributes to eliminate Cumulative Layout Shift (CLS)
 * - Applies fetchpriority="high" + decoding="sync" on the first LCP image, and loading="lazy" below the fold
 */
final class MediaPipeline
{
    /** @var list<int> */
    private array $breakpoints;

    private int $defaultWidth;
    private int $defaultHeight;

    /**
     * @param list<int> $breakpoints
     */
    public function __construct(
        array $breakpoints = [480, 960, 1440],
        int $defaultWidth = 1200,
        int $defaultHeight = 675
    ) {
        $this->breakpoints = $breakpoints;
        $this->defaultWidth = $defaultWidth;
        $this->defaultHeight = $defaultHeight;
    }

    /**
     * @param array<string, array{width: int, height: int}> $dimensionMap
     */
    public function optimizeHtml(string $html, array $dimensionMap = []): string
    {
        $imgIndex = 0;

        return (string) preg_replace_callback(
            '/<img\b([^>]*)>/i',
            function (array $matches) use (&$imgIndex, $dimensionMap): string {
                $attrs = $matches[1];
                if (stripos($attrs, 'data-turbo-skip') !== false) {
                    return $matches[0];
                }

                if (!preg_match('/\bsrc=["\']([^"\']+)["\']/i', $attrs, $srcMatch)) {
                    return $matches[0];
                }

                $src = $srcMatch[1];
                $isLcp = ($imgIndex === 0) || stripos($attrs, 'data-lcp="true"') !== false;
                $imgIndex++;

                $hasWidth = preg_match('/\bwidth=["\']?\d+["\']?/i', $attrs) === 1;
                $hasHeight = preg_match('/\bheight=["\']?\d+["\']?/i', $attrs) === 1;
                $dims = $dimensionMap[$src] ?? ['width' => $this->defaultWidth, 'height' => $this->defaultHeight];

                if (!$hasWidth) {
                    $attrs .= sprintf(' width="%d"', $dims['width']);
                }
                if (!$hasHeight) {
                    $attrs .= sprintf(' height="%d"', $dims['height']);
                }

                if ($isLcp) {
                    if (stripos($attrs, 'fetchpriority=') === false) {
                        $attrs .= ' fetchpriority="high"';
                    }
                    if (stripos($attrs, 'decoding=') === false) {
                        $attrs .= ' decoding="sync"';
                    }
                } else {
                    if (stripos($attrs, 'loading=') === false) {
                        $attrs .= ' loading="lazy"';
                    }
                    if (stripos($attrs, 'decoding=') === false) {
                        $attrs .= ' decoding="async"';
                    }
                }

                $sizes = '(max-width: 768px) 100vw, 1200px';
                if (stripos($attrs, 'sizes=') === false) {
                    $attrs .= sprintf(' sizes="%s"', $sizes);
                }

                $ext = strtolower((string) pathinfo((string) parse_url($src, PHP_URL_PATH), PATHINFO_EXTENSION));
                if (!in_array($ext, ['jpg', 'jpeg', 'png'], true)) {
                    return '<img' . $attrs . '>';
                }

                $avifSrcset = $this->buildSrcset($src, 'avif');
                $webpSrcset = $this->buildSrcset($src, 'webp');
                $fallbackSrcset = $this->buildSrcset($src, $ext);

                if (stripos($attrs, 'srcset=') === false) {
                    $attrs .= sprintf(' srcset="%s"', htmlspecialchars($fallbackSrcset, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'));
                }

                return sprintf(
                    '<picture><source type="image/avif" srcset="%s" sizes="%s"><source type="image/webp" srcset="%s" sizes="%s"><img%s></picture>',
                    htmlspecialchars($avifSrcset, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
                    $sizes,
                    htmlspecialchars($webpSrcset, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
                    $sizes,
                    $attrs
                );
            },
            $html
        );
    }

    public function buildSrcset(string $src, string $targetExt): string
    {
        $base = (string) preg_replace('/\.[a-z0-9]+$/i', '', $src);
        $candidates = [];
        foreach ($this->breakpoints as $width) {
            $candidates[] = sprintf('%s-%dw.%s %dw', $base, $width, $targetExt, $width);
        }
        return implode(', ', $candidates);
    }
}
