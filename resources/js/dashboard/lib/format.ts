export function formatDate(
    value: string | Date | null | undefined,
    locale: string,
    options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    },
): string {
    if (value === null || value === undefined || value === '') {
        return '—';
    }

    const date = value instanceof Date ? value : new Date(value);

    return Number.isNaN(date.getTime())
        ? '—'
        : new Intl.DateTimeFormat(locale, options).format(date);
}

export function formatDateRange(
    start: string | null | undefined,
    end: string | null | undefined,
    locale: string,
): string {
    return `${formatDate(start, locale)} – ${formatDate(end, locale)}`;
}

export function formatMoney(value: number | string, locale: string, currency = 'SAR'): string {
    const amount = typeof value === 'string' ? Number(value) : value;

    return Number.isFinite(amount)
        ? new Intl.NumberFormat(locale, {
              style: 'currency',
              currency,
              maximumFractionDigits: 2,
          }).format(amount)
        : '—';
}

export function formatNumber(value: number | string, locale: string): string {
    const number = typeof value === 'string' ? Number(value) : value;

    return Number.isFinite(number)
        ? new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(number)
        : '—';
}

/** Formats a Saudi mobile number stored as the eight digits after the 05 prefix. */
export function formatMobile(value: string): string {
    const digits = value.replace(/\D/g, '');

    return digits === '' ? '—' : `05${digits.slice(-8)}`;
}
