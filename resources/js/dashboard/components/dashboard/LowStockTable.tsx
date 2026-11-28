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
import { useTranslation } from 'react-i18next';
import type { ProductStock } from '@/types/dashboard';

export type LowStockTableProps = { products: ProductStock[] };

/** Lists products at or below their configured minimum quantity. */
export function LowStockTable({ products }: LowStockTableProps) {
    const { t } = useTranslation();

    return (
        <Card className="overflow-hidden">
            <CardHeader>
                <CardTitle>{t('dashboard.tables.lowStock')}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                {products.length === 0 ? (
                    <EmptyState title={t('dashboard.tables.emptyStock')} />
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t('dashboard.tables.product')}</TableHead>
                                <TableHead>{t('dashboard.tables.sku')}</TableHead>
                                <TableHead>{t('dashboard.tables.quantity')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {products.map((product) => (
                                <TableRow key={product.id}>
                                    <TableCell className="font-medium">{product.name}</TableCell>
                                    <TableCell className="text-muted">{product.sku}</TableCell>
                                    <TableCell>{product.quantity}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    );
}
