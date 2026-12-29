<?php

declare(strict_types=1);

namespace TurboEdgePerf\Optimizer;

/**
 * HTML asset optimizer:
 * - Inlines above-the-fold Critical CSS into <head>
 * - Converts blocking stylesheets into non-blocking preload + onload swaps
 * - Adds intelligent defer or delay-on-interaction attributes to JavaScript
 * - Injects high-priority <link rel="preload"> hints for LCP hero images
 */
final class AssetPipeline
{
    /** @var list<string> */
    private array $delayPatterns;

    /** @var list<string> */
    private array $excludeDeferPatterns;

    /**
     * @param list<string> $delayPatterns
     * @param list<string> $excludeDeferPatterns
     */
    public function __construct(
        array $delayPatterns = ['analytics', 'gtag', 'pixel', 'chat-widget', 'intercom'],
        array $excludeDeferPatterns = ['wp-includes/js/dist/hooks']
    ) {
        $this->delayPatterns = $delayPatterns;
        $this->excludeDeferPatterns = $excludeDeferPatterns;
    }

    /**
     * @param array{critical_css?: string, hero_image?: string, hero_image_type?: string} $options
     */
    public function optimizeDocument(string $html, array $options = []): string
    {
        if (!empty($options['hero_image'])) {
            $html = $this->injectHeroPreload(
                $html,
                (string) $options['hero_image'],
                (string) ($options['hero_image_type'] ?? 'image/avif')
            );
        }

        if (!empty($options['critical_css'])) {
            $html = $this->inlineCriticalCss($html, (string) $options['critical_css']);
            $html = $this->makeStylesheetsNonBlocking($html);
        }

        $html = $this->rewriteScripts($html);

        return $html;
    }

    public function inlineCriticalCss(string $html, string $criticalCss): string
    {
        $minified = $this->minifyCss($criticalCss);
        if ($minified === '') {
            return $html;
        }

        $tag = '<style id="turbo-critical-css">' . $minified . '</style>';
        if (stripos($html, '</head>') !== false) {
            return (string) preg_replace('#</head>#i', $tag . "\n</head>", $html, 1);
        }

        return $tag . "\n" . $html;
    }

    public function makeStylesheetsNonBlocking(string $html): string
    {
        return (string) preg_replace_callback(
            '#<link\b([^>]*\brel=["\']stylesheet["\'][^>]*)>#i',
            static function (array $matches): string {
                $attrs = $matches[1];
                if (stripos($attrs, 'data-turbo-blocking') !== false) {
                    return $matches[0];
                }
                if (!preg_match('#\bhref=["\']([^"\']+)["\']#i', $attrs, $hrefMatch)) {
                    return $matches[0];
                }
                $href = htmlspecialchars($hrefMatch[1], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
                $preload = sprintf(
                    '<link rel="preload" as="style" href="%s" onload="this.onload=null;this.rel=\'stylesheet\'">',
                    $href
                );
                $noscript = sprintf('<noscript><link rel="stylesheet" href="%s"></noscript>', $href);
                return $preload . $noscript;
            },
            $html
        );
    }

    public function rewriteScripts(string $html): string
    {
        $hasDelayed = false;

        $rewritten = (string) preg_replace_callback(
            '#<script\b([^>]*\bsrc=["\']([^"\']+)["\'][^>]*)></script>#i',
            function (array $matches) use (&$hasDelayed): string {
                $attrs = $matches[1];
                $src = $matches[2];

                foreach ($this->excludeDeferPatterns as $pattern) {
                    if ($pattern !== '' && stripos($src, $pattern) !== false) {
                        return $matches[0];
                    }
                }

                foreach ($this->delayPatterns as $pattern) {
                    if ($pattern !== '' && stripos($src, $pattern) !== false) {
                        $hasDelayed = true;
                        $cleanAttrs = (string) preg_replace('#\bsrc=["\'][^"\']+["\']#i', '', $attrs);
                        $cleanAttrs = (string) preg_replace('#\btype=["\'][^"\']+["\']#i', '', $cleanAttrs);
                        $safeSrc = htmlspecialchars($src, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
                        return sprintf(
                            '<script type="turbo/delayed" data-turbo-src="%s"%s></script>',
                            $safeSrc,
                            trim($cleanAttrs) !== '' ? ' ' . trim($cleanAttrs) : ''
                        );
                    }
                }

                if (
                    preg_match('#\b(defer|async)\b#i', $attrs) === 1
                    || preg_match('#\btype=["\']module["\']#i', $attrs) === 1
                ) {
                    return $matches[0];
                }

                return '<script' . $attrs . ' defer></script>';
            },
            $html
        );

        if ($hasDelayed && stripos($rewritten, '</body>') !== false) {
            $loader = '<script id="turbo-delay-loader">(function(){var l=0;function r(){if(l)return;l=1;document.querySelectorAll("script[type=\'turbo/delayed\']").forEach(function(s){var n=document.createElement("script");n.src=s.getAttribute("data-turbo-src");n.async=true;s.parentNode.replaceChild(n,s);});}["pointerdown","keydown","scroll","touchstart"].forEach(function(e){window.addEventListener(e,r,{once:true,passive:true});});setTimeout(r,4500);})();</script>';
            $rewritten = (string) preg_replace('#</body>#i', $loader . "\n</body>", $rewritten, 1);
        }

        return $rewritten;
    }

    public function injectHeroPreload(string $html, string $imageUrl, string $mimeType = 'image/avif'): string
    {
        $safeUrl = htmlspecialchars($imageUrl, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $safeType = htmlspecialchars($mimeType, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $preload = sprintf(
            '<link rel="preload" as="image" href="%s" type="%s" fetchpriority="high">',
            $safeUrl,
            $safeType
        );

        if (stripos($html, '</head>') !== false) {
            return (string) preg_replace('#</head>#i', $preload . "\n</head>", $html, 1);
        }

        return $preload . "\n" . $html;
    }

    public function minifyCss(string $css): string
    {
        $css = (string) preg_replace('#/\*.*?\*/#s', '', $css);
        $css = (string) preg_replace('/\s+/', ' ', $css);
        $css = (string) preg_replace('/\s*([{}:;,])\s*/', '$1', $css);
        return trim(str_replace(';}', '}', $css));
    }
}
