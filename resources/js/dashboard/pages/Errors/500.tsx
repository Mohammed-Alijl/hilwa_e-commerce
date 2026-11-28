import { ErrorScreen } from '@/components/errors/ErrorScreen';

/** Unexpected-server-error recovery screen. */
export default function ServerError() {
    return <ErrorScreen status={500} />;
}
