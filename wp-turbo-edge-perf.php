<?php
/**
 * Plugin Name: WP Turbo Edge Perf
 * Plugin URI:  https://github.com/Arslan7866/wp-turbo-edge-perf
 * Description: Core Web Vitals performance optimizer, surrogate-key tag edge cache, and FR/EN/DE multilingual routing engine for modern WordPress sites.
 * Version:     1.2.0
 * Author:      Arsalan Akram
 * Author URI:  https://github.com/Arslan7866
 * License:     MIT
 * Requires PHP: 8.2
 * Text Domain: wp-turbo-edge-perf
 */

declare(strict_types=1);

if (!defined('TURBO_EDGE_PERF_FILE')) {
    define('TURBO_EDGE_PERF_FILE', __FILE__);
}

if (!defined('TURBO_EDGE_PERF_DIR')) {
    define('TURBO_EDGE_PERF_DIR', __DIR__);
}

if (!defined('TURBO_EDGE_PERF_VERSION')) {
    define('TURBO_EDGE_PERF_VERSION', '1.2.0');
}

// PSR-4 autoloader (uses Composer when present, with zero-dependency fallback).
$composerAutoload = __DIR__ . '/vendor/autoload.php';
if (is_file($composerAutoload)) {
    require_once $composerAutoload;
} else {
    spl_autoload_register(static function (string $class): void {
        $prefix = 'TurboEdgePerf\\';
        if (!str_starts_with($class, $prefix)) {
            return;
        }
        $relative = substr($class, strlen($prefix));
        $file = __DIR__ . '/src/' . str_replace('\\', '/', $relative) . '.php';
        if (is_file($file)) {
            require_once $file;
        }
    });
}

if (function_exists('add_action')) {
    add_action('plugins_loaded', static function (): void {
        $plugin = new \TurboEdgePerf\Plugin();
        $plugin->boot();
    });
}
