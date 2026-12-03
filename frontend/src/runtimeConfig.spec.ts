// SPDX-License-Identifier: Apache-2.0
// © Crown Copyright 2026. This work has been developed by the National Digital Twin Programme and is legally attributed to the UK's Department for Business, Innovation, Science and Trade (BIST) as the governing entity.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('runtime configuration', () => {
    const fetchMock = vi.fn();

    beforeEach(() => {
        vi.resetModules();
        fetchMock.mockReset();
        vi.stubGlobal('fetch', fetchMock);
        vi.stubEnv('DEV', false);
        vi.stubEnv('VITE_MAPTILER_API_KEY', '');
    });

    afterEach(() => {
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });

    it('uses the runtime key ahead of the build-time key for styles and terrain', async () => {
        vi.stubEnv('VITE_MAPTILER_API_KEY', 'build-time-key');
        const key = 'runtime+key&value';
        fetchMock.mockResolvedValue({ ok: true, json: async () => ({ MAPTILER_API_KEY: key }) });
        const { loadRuntimeConfig, getMaptilerApiKey } = await import('./runtimeConfig');

        await loadRuntimeConfig();

        expect(fetchMock).toHaveBeenCalledWith('/runtime-config.json', { cache: 'no-store' });
        expect(getMaptilerApiKey()).toBe(key);
        const { MAP_STYLES, MAPTILER_TERRAIN_SOURCE_URL } = await import('./types/map');
        for (const url of [...Object.values(MAP_STYLES), MAPTILER_TERRAIN_SOURCE_URL]) {
            expect(new URL(url).searchParams.get('key')).toBe(key);
        }
    });

    it('uses the local key without fetching runtime configuration during development', async () => {
        vi.stubEnv('DEV', true);
        vi.stubEnv('VITE_MAPTILER_API_KEY', 'local-key');
        const { loadRuntimeConfig, getMaptilerApiKey } = await import('./runtimeConfig');

        await loadRuntimeConfig();

        expect(fetchMock).not.toHaveBeenCalled();
        expect(getMaptilerApiKey()).toBe('local-key');
    });

    it('supports Vite preview when the runtime endpoint returns HTML', async () => {
        vi.stubEnv('VITE_MAPTILER_API_KEY', 'preview-key');
        fetchMock.mockResolvedValue({
            ok: true,
            json: async () => {
                throw new SyntaxError('Unexpected token <');
            },
        });
        const { loadRuntimeConfig, getMaptilerApiKey } = await import('./runtimeConfig');

        await loadRuntimeConfig();

        expect(getMaptilerApiKey()).toBe('preview-key');
    });

    it('rejects a failed request when no local fallback is configured', async () => {
        fetchMock.mockResolvedValue({ ok: false, status: 503 });
        const { loadRuntimeConfig } = await import('./runtimeConfig');

        await expect(loadRuntimeConfig()).rejects.toThrow('Runtime configuration request failed: 503');
    });

    it.each([null, {}, { MAPTILER_API_KEY: 123 }, { MAPTILER_API_KEY: '' }, { MAPTILER_API_KEY: ' ' }])(
        'rejects invalid runtime configuration: %j',
        async (config) => {
            fetchMock.mockResolvedValue({ ok: true, json: async () => config });
            const { loadRuntimeConfig } = await import('./runtimeConfig');

            await expect(loadRuntimeConfig()).rejects.toThrow('Runtime configuration is missing MAPTILER_API_KEY');
        }
    );
});
