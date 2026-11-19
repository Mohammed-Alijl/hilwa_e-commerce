import type { ReactElement } from 'react';

type PreviewProps = {
    message: string;
};

/** Local-only walking-skeleton page that proves the Inertia and token pipeline end to end. */
export default function Preview({ message }: PreviewProps): ReactElement {
    return (
        <main className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
            <div className="rounded-xl border border-subtle bg-surface px-6 py-5">
                <h1 className="text-2xl font-semibold">{message}</h1>
            </div>
        </main>
    );
}
