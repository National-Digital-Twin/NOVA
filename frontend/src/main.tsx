// SPDX-License-Identifier: Apache-2.0
// © Crown Copyright 2026. This work has been developed by the National Digital Twin Programme and is legally attributed to the UK's Department for Business, Innovation, Science and Trade (BIST) as the governing entity.

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { loadRuntimeConfig } from './runtimeConfig';

const bootstrap = async () => {
    await loadRuntimeConfig();
    const { default: App } = await import('./App.tsx');

    createRoot(document.getElementById('root')!).render(
        <StrictMode>
            <App />
        </StrictMode>
    );
};

void bootstrap().catch((error: unknown) => {
    console.error('Unable to start NOVA:', error);
    document.getElementById('root')!.textContent = 'Unable to load application configuration. Please try again later.';
});
