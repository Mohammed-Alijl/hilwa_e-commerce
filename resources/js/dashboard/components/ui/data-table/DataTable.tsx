import type { ReactElement, ReactNode } from 'react';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

export type DataTableColumn<T> = {
    id: string;
    header: ReactNode;
    cell: (row: T) => ReactNode;
    className?: string;
};

export type DataTableProps<T> = {
    columns: DataTableColumn<T>[];
    rows: T[];
    rowKey: (row: T) => string;
    emptyTitle: string;
    emptyDescription?: string;
    emptyAction?: ReactNode;
    loading?: boolean;
};

/** Accessible generic list table for server-paginated dashboard domains. */
export function DataTable<T>({
    columns,
    rows,
    rowKey,
    emptyTitle,
    emptyDescription,
    emptyAction,
    loading = false,
}: DataTableProps<T>): ReactElement {
    if (!loading && rows.length === 0) {
        return (
            <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
        );
    }

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    {columns.map((column) => (
                        <TableHead key={column.id} className={column.className}>
                            {column.header}
                        </TableHead>
                    ))}
                </TableRow>
            </TableHeader>
            <TableBody>
                {loading
                    ? Array.from({ length: 5 }, (_, index) => (
                          <TableRow key={`loading-${index}`}>
                              {columns.map((column) => (
                                  <TableCell key={column.id}>
                                      <Skeleton className="h-4 w-full max-w-32" />
                                  </TableCell>
                              ))}
                          </TableRow>
                      ))
                    : rows.map((row) => (
                          <TableRow key={rowKey(row)}>
                              {columns.map((column) => (
                                  <TableCell key={column.id} className={column.className}>
                                      {column.cell(row)}
                                  </TableCell>
                              ))}
                          </TableRow>
                      ))}
            </TableBody>
        </Table>
    );
}
