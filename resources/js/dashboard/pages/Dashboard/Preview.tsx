import type { ReactElement } from 'react';

type PreviewProps = {
    message: string;
};

/** Local-only walking-skeleton page that proves the Inertia pipeline end to end. */
export default function Preview({ message }: PreviewProps): ReactElement {
    return (
        <main className="flex min-h-screen items-center justify-center p-6">
            <h1 className="text-2xl font-semibold">{message}</h1>
        </main>
    );
}
