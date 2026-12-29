<?php

declare(strict_types=1);

namespace TurboEdgePerf\Cache;

/**
 * High-speed tag-based page and fragment cache with surrogate-key invalidation
 * (e.g. post:42, locale:fr, term:news) and Stale-While-Revalidate (SWR) headers.
 */
final class TagCacheStore
{
    private string $baseDir;
    private int $defaultTtl;
    private int $defaultSwr;
    private int $hits = 0;
    private int $misses = 0;
    private int $staleHits = 0;
    private int $purges = 0;

    public function __construct(
        string $baseDir,
        int $defaultTtl = 3600,
        int $defaultSwr = 86400
    ) {
        $this->baseDir = rtrim($baseDir, '/');
        $this->defaultTtl = max(1, $defaultTtl);
        $this->defaultSwr = max(0, $defaultSwr);
        $this->ensureDirectories();
    }

    /**
     * Store a cache payload associated with one or more surrogate tags.
     *
     * @param list<string> $tags
     */
    public function set(
        string $key,
        string $payload,
        array $tags = [],
        ?int $ttl = null,
        ?int $swr = null,
        ?int $now = null
    ): void {
        $now = $now ?? time();
        $ttl = $ttl ?? $this->defaultTtl;
        $swr = $swr ?? $this->defaultSwr;
        $normalizedTags = $this->normalizeTags($tags);
        $hash = $this->hashKey($key);

        $entry = [
            'key'         => $key,
            'hash'        => $hash,
            'tags'        => $normalizedTags,
            'created_at'  => $now,
            'expires_at'  => $now + $ttl,
            'stale_until' => $now + $ttl + $swr,
            'ttl'         => $ttl,
            'swr'         => $swr,
            'bytes'       => strlen($payload),
            'payload'     => $payload,
        ];

        $this->atomicWrite($this->entryPath($hash), (string) json_encode($entry, JSON_UNESCAPED_SLASHES));

        foreach ($normalizedTags as $tag) {
            $this->indexTag($tag, $hash);
        }
    }

    /**
     * Retrieve a cached entry with explicit HIT / STALE / MISS status.
     *
     * @return array{status: 'HIT'|'STALE'|'MISS', payload: ?string, tags: list<string>, age: int, headers: array<string, string>}
     */
    public function get(string $key, ?int $now = null): array
    {
        $now = $now ?? time();
        $hash = $this->hashKey($key);
        $path = $this->entryPath($hash);

        if (!is_file($path)) {
            $this->misses++;
            return [
                'status'  => 'MISS',
                'payload' => null,
                'tags'    => [],
                'age'     => 0,
                'headers' => ['X-Turbo-Cache' => 'MISS'],
            ];
        }

        $raw = file_get_contents($path);
        $entry = is_string($raw) ? json_decode($raw, true) : null;
        if (!is_array($entry) || !isset($entry['payload'], $entry['expires_at'], $entry['stale_until'])) {
            $this->misses++;
            return [
                'status'  => 'MISS',
                'payload' => null,
                'tags'    => [],
                'age'     => 0,
                'headers' => ['X-Turbo-Cache' => 'MISS'],
            ];
        }

        $age = max(0, $now - (int) $entry['created_at']);
        $tags = array_values(array_map('strval', (array) ($entry['tags'] ?? [])));

        if ($now <= (int) $entry['expires_at']) {
            $this->hits++;
            return [
                'status'  => 'HIT',
                'payload' => (string) $entry['payload'],
                'tags'    => $tags,
                'age'     => $age,
                'headers' => $this->buildEdgeHeaders('HIT', $tags, (int) $entry['ttl'], (int) $entry['swr'], $age),
            ];
        }

        if ($now <= (int) $entry['stale_until']) {
            $this->staleHits++;
            return [
                'status'  => 'STALE',
                'payload' => (string) $entry['payload'],
                'tags'    => $tags,
                'age'     => $age,
                'headers' => $this->buildEdgeHeaders('STALE', $tags, (int) $entry['ttl'], (int) $entry['swr'], $age),
            ];
        }

        @unlink($path);
        $this->misses++;

        return [
            'status'  => 'MISS',
            'payload' => null,
            'tags'    => [],
            'age'     => 0,
            'headers' => ['X-Turbo-Cache' => 'MISS'],
        ];
    }

    public function purgeByTag(string $tag): int
    {
        $normalized = $this->normalizeTag($tag);
        if ($normalized === '') {
            return 0;
        }

        $tagFile = $this->tagIndexPath($normalized);
        if (!is_file($tagFile)) {
            return 0;
        }

        $raw = file_get_contents($tagFile);
        $hashes = is_string($raw) ? json_decode($raw, true) : [];
        if (!is_array($hashes)) {
            $hashes = [];
        }

        $removed = 0;
        foreach ($hashes as $hash) {
            if (!is_string($hash)) {
                continue;
            }
            $entryPath = $this->entryPath($hash);
            if (is_file($entryPath) && @unlink($entryPath)) {
                $removed++;
            }
        }

        @unlink($tagFile);
        $this->purges += $removed;

        return $removed;
    }

    /**
     * @param list<string> $tags
     */
    public function purgeByTags(array $tags): int
    {
        $total = 0;
        foreach ($this->normalizeTags($tags) as $tag) {
            $total += $this->purgeByTag($tag);
        }
        return $total;
    }

    public function purgeAll(): int
    {
        $removed = 0;
        foreach (glob($this->baseDir . '/entries/*.json') ?: [] as $file) {
            if (@unlink($file)) {
                $removed++;
            }
        }
        foreach (glob($this->baseDir . '/tags/*.json') ?: [] as $file) {
            @unlink($file);
        }
        $this->purges += $removed;
        return $removed;
    }

    /**
     * @param list<string> $tags
     * @return array<string, string>
     */
    public function buildEdgeHeaders(string $status, array $tags, int $ttl, int $swr, int $age = 0): array
    {
        $headers = [
            'X-Turbo-Cache' => $status,
            'Cache-Control' => sprintf(
                'public, max-age=%d, s-maxage=%d, stale-while-revalidate=%d',
                min(300, $ttl),
                $ttl,
                $swr
            ),
            'Age'           => (string) max(0, $age),
            'Vary'          => 'Accept-Encoding, Accept',
        ];

        if ($tags !== []) {
            $headers['Surrogate-Key'] = implode(' ', $tags);
            $headers['Cache-Tag'] = implode(',', $tags);
        }

        return $headers;
    }

    /**
     * @return array{hits: int, stale_hits: int, misses: int, purges: int, hit_ratio: float, entries: int, tags: int}
     */
    public function stats(): array
    {
        $total = $this->hits + $this->staleHits + $this->misses;
        $ratio = $total > 0 ? round((($this->hits + $this->staleHits) / $total) * 100, 2) : 0.0;

        return [
            'hits'       => $this->hits,
            'stale_hits' => $this->staleHits,
            'misses'     => $this->misses,
            'purges'     => $this->purges,
            'hit_ratio'  => $ratio,
            'entries'    => count(glob($this->baseDir . '/entries/*.json') ?: []),
            'tags'       => count(glob($this->baseDir . '/tags/*.json') ?: []),
        ];
    }

    private function ensureDirectories(): void
    {
        foreach ([$this->baseDir, $this->baseDir . '/entries', $this->baseDir . '/tags'] as $dir) {
            if (!is_dir($dir)) {
                mkdir($dir, 0775, true);
            }
        }
    }

    private function hashKey(string $key): string
    {
        return hash('sha256', $key);
    }

    private function entryPath(string $hash): string
    {
        return $this->baseDir . '/entries/' . $hash . '.json';
    }

    private function tagIndexPath(string $tag): string
    {
        return $this->baseDir . '/tags/' . hash('sha256', $tag) . '.json';
    }

    /**
     * @param list<string> $tags
     * @return list<string>
     */
    private function normalizeTags(array $tags): array
    {
        $clean = [];
        foreach ($tags as $tag) {
            $t = $this->normalizeTag((string) $tag);
            if ($t !== '') {
                $clean[$t] = true;
            }
        }
        return array_keys($clean);
    }

    private function normalizeTag(string $tag): string
    {
        $tag = strtolower(trim($tag));
        return (string) preg_replace('/[^a-z0-9:_-]/', '', $tag);
    }

    private function indexTag(string $tag, string $hash): void
    {
        $path = $this->tagIndexPath($tag);
        $existing = [];
        if (is_file($path)) {
            $raw = file_get_contents($path);
            $decoded = is_string($raw) ? json_decode($raw, true) : null;
            if (is_array($decoded)) {
                $existing = $decoded;
            }
        }
        if (!in_array($hash, $existing, true)) {
            $existing[] = $hash;
            $this->atomicWrite($path, (string) json_encode($existing));
        }
    }

    private function atomicWrite(string $path, string $data): void
    {
        $tmp = $path . '.' . bin2hex(random_bytes(4)) . '.tmp';
        file_put_contents($tmp, $data, LOCK_EX);
        rename($tmp, $path);
    }
}
