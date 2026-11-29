import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CustomerDetail } from '@/types/customers';

type CustomerShowProps = {
    customer: CustomerDetail;
};

/** Read-only customer detail: contact info, status and addresses. */
const CustomersShow = Object.assign(
    function CustomersShowContent({ customer }: CustomerShowProps): ReactElement {
        const { t } = useTranslation();
        const { can } = usePermissions();

        return (
            <>
                <Head title={t('customers.show.title')} />
                <div className="mx-auto max-w-6xl space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <Link
                                href={route('customers.index')}
                                className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('customers.actions.backToCustomers')}
                            </Link>
                            <h1 className="mt-2 text-2xl font-semibold leading-tight text-foreground">
                                {customer.name}
                            </h1>
                            <p className="mt-1 text-sm text-muted">#{customer.id}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={customer.status ? 'success' : 'neutral'}>
                                {customer.status
                                    ? t('customers.status.active')
                                    : t('customers.status.inactive')}
                            </Badge>
                            {can('edit_customer') ? (
                                <Button asChild variant="outline">
                                    <Link href={route('customers.edit', customer.id)}>
                                        {t('customers.show.edit')}
                                    </Link>
                                </Button>
                            ) : null}
                        </div>
                    </header>

                    <div className="grid gap-4 lg:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('customers.show.summary')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                <dl className="space-y-2">
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('customers.show.name')}</dt>
                                        <dd>{customer.name}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('customers.show.email')}</dt>
                                        <dd>{customer.email}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">
                                            {t('customers.show.mobileNumber')}
                                        </dt>
                                        <dd>{customer.mobile_number}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('customers.show.status')}</dt>
                                        <dd>
                                            {customer.status
                                                ? t('customers.status.active')
                                                : t('customers.status.inactive')}
                                        </dd>
                                    </div>
                                </dl>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>{t('customers.show.addresses')}</CardTitle>
                                <CardDescription>
                                    {t('customers.show.addressCount', {
                                        count: customer.addresses.length,
                                    })}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {customer.addresses.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>{t('customers.show.address')}</TableHead>
                                                <TableHead>
                                                    {t('customers.show.district')}
                                                </TableHead>
                                                <TableHead>{t('customers.show.city')}</TableHead>
                                                <TableHead>{t('customers.show.status')}</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {customer.addresses.map((address) => (
                                                <TableRow key={address.id}>
                                                    <TableCell>{address.address_one}</TableCell>
                                                    <TableCell>{address.district}</TableCell>
                                                    <TableCell>{address.postal_code}</TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            tone={
                                                                address.status
                                                                    ? 'success'
                                                                    : 'neutral'
                                                            }
                                                        >
                                                            {address.status
                                                                ? t('customers.status.active')
                                                                : t('customers.status.inactive')}
                                                        </Badge>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <p className="text-sm text-muted">
                                        {t('customers.show.noAddresses')}
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default CustomersShow;
