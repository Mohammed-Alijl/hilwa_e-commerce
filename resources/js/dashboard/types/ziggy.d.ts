import { route as routeFn } from 'ziggy-js';

declare global {
    // Set by the `@routes` Blade directive; types come from the vendored package.
    // eslint-disable-next-line no-var
    var route: typeof routeFn;
}

export {};
