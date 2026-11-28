import { ErrorScreen } from '@/components/errors/ErrorScreen';

/** Permission-denied recovery page. */
export default function Forbidden() {
    return <ErrorScreen status={403} />;
}
