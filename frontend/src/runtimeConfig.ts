// SPDX-License-Identifier: Apache-2.0
// © Crown Copyright 2026. This work has been developed by the National Digital Twin Programme and is legally attributed to the UK's Department for Business, Innovation, Science and Trade (BIST) as the governing entity.

interface RuntimeConfig {
    MAPTILER_API_KEY: string;
}

let runtimeConfig: RuntimeConfig | undefined;

export const getMaptilerApiKey = (): string => runtimeConfig?.MAPTILER_API_KEY || import.meta.env.VITE_MAPTILER_API_KEY || '';

export const loadRuntimeConfig = async (): Promise<void> => {
    if (import.meta.env.DEV) return;

    try {
        const response = await fetch('/runtime-config.json', { cache: 'no-store' });
        if (!response.ok) throw new Error(`Runtime configuration request failed: ${response.status}`);

        const config: unknown = await response.json();
        if (
            typeof config !== 'object' ||
            config === null ||
            !('MAPTILER_API_KEY' in config) ||
            typeof config.MAPTILER_API_KEY !== 'string' ||
            !config.MAPTILER_API_KEY.trim()
        ) {
            throw new Error('Runtime configuration is missing MAPTILER_API_KEY');
        }

        runtimeConfig = { MAPTILER_API_KEY: config.MAPTILER_API_KEY };
    } catch (error) {
        // Vite preview serves static files without the Nginx runtime endpoint.
        if (!import.meta.env.VITE_MAPTILER_API_KEY) throw error;
    }
};
