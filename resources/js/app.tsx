import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const appName = import.meta.env.VITE_APP_NAME || 'Rock Entreprise and Partners';

createInertiaApp({
    // Studio first, page second — the tab names the practice before it names
    // where you are in it. Mirrored server-side in app.blade.php; the two have
    // to agree or the title reorders itself on hydration.
    title: (title) => (title ? `${appName} — ${title}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
    progress: {
        color: '#e0a63c',
        showSpinner: false,
    },
});
