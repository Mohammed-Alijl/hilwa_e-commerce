import type { ReactNode } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { ClientErrorFallback } from './ClientErrorFallback';

/** Catch render errors around the Inertia app. */
export function AppErrorBoundary({ children }: { children: ReactNode }) {
    return <ErrorBoundary FallbackComponent={ClientErrorFallback}>{children}</ErrorBoundary>;
}
