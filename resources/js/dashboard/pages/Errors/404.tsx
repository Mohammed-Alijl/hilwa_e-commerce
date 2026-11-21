import { ErrorScreen } from '@/components/errors/ErrorScreen';

/** Missing-page recovery screen. */
export default function NotFound() {
    return <ErrorScreen status={404} />;
}
