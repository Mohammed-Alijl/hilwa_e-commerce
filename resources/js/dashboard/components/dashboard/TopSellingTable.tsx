import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { TopSellingProduct } from '@/types/dashboard';

export type TopSellingTableProps = { products: TopSellingProduct[] };

/** Lists the highest-selling products in the selected date range. */
export function TopSellingTable({ products }: TopSellingTableProps) {
    const { t, i18n } = useTranslation();

    return (
        <Card className="overflow-hidden">
            <CardHeader>
                <CardTitle>{t('dashboard.tables.topSelling')}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                {products.length === 0 ? (
                    <EmptyState title={t('dashboard.tables.emptySales')} />
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t('dashboard.tables.product')}</TableHead>
                                <TableHead>{t('dashboard.tables.units')}</TableHead>
                                <TableHead>{t('dashboard.tables.revenue')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {products.map((product) => (
                                <TableRow key={product.id}>
                                    <TableCell className="font-medium">{product.name}</TableCell>
                                    <TableCell>{product.unitsSold}</TableCell>
                                    <TableCell>
                                        {new Intl.NumberFormat(i18n.language, {
                                            style: 'currency',
                                            currency: 'SAR',
                                            maximumFractionDigits: 0,
                                        }).format(product.revenue)}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    );
}
