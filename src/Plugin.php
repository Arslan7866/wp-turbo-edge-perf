<?php

declare(strict_types=1);

namespace TurboEdgePerf;

use TurboEdgePerf\Cache\TagCacheStore;
use TurboEdgePerf\I18n\MultilingualRouter;
use TurboEdgePerf\Optimizer\AssetPipeline;
use TurboEdgePerf\Optimizer\MediaPipeline;
use TurboEdgePerf\Rest\PerfLabController;

/**
 * Main plugin container wiring caching, asset/media optimization,
 * multilingual routing, and REST telemetry endpoints.
 */
final class Plugin
{
    private TagCacheStore $cache;
    private AssetPipeline $assets;
    private MediaPipeline $media;
    private MultilingualRouter $i18n;
    private PerfLabController $rest;

    public function __construct(
        ?TagCacheStore $cache = null,
        ?AssetPipeline $assets = null,
        ?MediaPipeline $media = null,
        ?MultilingualRouter $i18n = null
    ) {
        $cacheDir = defined('WP_CONTENT_DIR')
            ? WP_CONTENT_DIR . '/cache/turbo-edge'
            : sys_get_temp_dir() . '/wp-turbo-edge-cache';

        $this->cache = $cache ?? new TagCacheStore($cacheDir);
        $this->assets = $assets ?? new AssetPipeline();
        $this->media = $media ?? new MediaPipeline();
        $this->i18n = $i18n ?? new MultilingualRouter('https://stellarweb.solutions');
        $this->rest = new PerfLabController($this->cache, $this->i18n);
    }

    public function boot(): void
    {
        if (!function_exists('add_action')) {
            return;
        }

        add_action('rest_api_init', [$this->rest, 'registerRoutes']);
        add_action('save_post', [$this, 'onSavePost'], 10, 1);
        add_action('wp_head', [$this, 'renderHreflangTags'], 1);
        add_filter('the_content', [$this->media, 'optimizeHtml'], 20);
        add_action('admin_enqueue_scripts', [$this, 'enqueueLabAssets']);
    }

    public function onSavePost(int $postId): void
    {
        $this->cache->purgeByTag('post:' . $postId);
    }

    public function renderHreflangTags(): void
    {
        $path = $_SERVER['REQUEST_URI'] ?? '/';
        echo $this->i18n->renderHeadLinks((string) $path);
    }

    public function enqueueLabAssets(string $hookSuffix): void
    {
        if ($hookSuffix !== 'toplevel_page_turbo-edge-perf') {
            return;
        }
        if (!function_exists('wp_enqueue_style') || !function_exists('plugins_url')) {
            return;
        }

        wp_enqueue_style(
            'turbo-edge-perf-lab',
            plugins_url('assets/css/perf-lab.css', TURBO_EDGE_PERF_FILE),
            [],
            TURBO_EDGE_PERF_VERSION
        );
        wp_enqueue_script(
            'turbo-edge-perf-lab',
            plugins_url('assets/js/perf-lab.js', TURBO_EDGE_PERF_FILE),
            [],
            TURBO_EDGE_PERF_VERSION,
            true
        );
    }

    public function cache(): TagCacheStore
    {
        return $this->cache;
    }

    public function assets(): AssetPipeline
    {
        return $this->assets;
    }

    public function media(): MediaPipeline
    {
        return $this->media;
    }

    public function i18n(): MultilingualRouter
    {
        return $this->i18n;
    }

    public function rest(): PerfLabController
    {
        return $this->rest;
    }
}
