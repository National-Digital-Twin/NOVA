// SPDX-License-Identifier: Apache-2.0
// © Crown Copyright 2026. This work has been developed by the National Digital Twin Programme and is legally attributed to the UK's Department for Business, Innovation, Science and Trade (BIST) as the governing entity.

import { screen, waitFor } from '@testing-library/react';
import { act } from 'react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { loadRuntimeConfig } from './runtimeConfig';

vi.mock('./runtimeConfig', () => ({ loadRuntimeConfig: vi.fn() }));

vi.mock('./App', () => ({
    default: () => (
        <div>
            <header role="banner">
                <img alt="NOVA Logo" src="logo.svg" />
            </header>
            <div data-testid="map">Map Component</div>
        </div>
    ),
}));

describe('main', () => {
    beforeAll(() => {
        const root = document.createElement('div');
        root.id = 'root';
        document.body.appendChild(root);
    });

    afterAll(() => {
        const root = document.getElementById('root');
        if (root) {
            document.body.removeChild(root);
        }
    });

    it('waits for runtime configuration before rendering the app', async () => {
        let resolveConfig!: () => void;
        vi.mocked(loadRuntimeConfig).mockReturnValueOnce(
            new Promise<void>((resolve) => {
                resolveConfig = resolve;
            })
        );

        await act(async () => {
            await import('./main');
        });

        expect(loadRuntimeConfig).toHaveBeenCalledOnce();
        expect(screen.queryByTestId('map')).not.toBeInTheDocument();

        await act(async () => {
            resolveConfig();
        });

        await waitFor(() => {
            expect(screen.getByRole('banner')).toBeInTheDocument();
            expect(screen.getByAltText('NOVA Logo')).toBeInTheDocument();
            expect(screen.getByTestId('map')).toBeInTheDocument();
        });
    });

    it('mounts the app to the DOM', async () => {
        await act(async () => {
            await import('./main');
        });

        await waitFor(() => {
            expect(screen.getByRole('banner')).toBeInTheDocument();
            expect(screen.getByAltText('NOVA Logo')).toBeInTheDocument();
            expect(screen.getByTestId('map')).toBeInTheDocument();
        });
    });
});
