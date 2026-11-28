import { PackageOpen, Plus } from 'lucide-react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Bar, BarChart, CartesianGrid, Tooltip as RechartsTooltip, XAxis, YAxis } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    ChartContainer,
    chartAxisProps,
    chartGridProps,
} from '@/components/ui/chart/chart-container';
import { ChartLegend } from '@/components/ui/chart/chart-legend';
import { ChartTooltip } from '@/components/ui/chart/chart-tooltip';
import { Checkbox } from '@/components/ui/checkbox';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { DateRangeMenu } from '@/components/ui/date-range-menu';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EmptyState } from '@/components/ui/empty-state';
import { FieldError } from '@/components/ui/field-error';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pagination } from '@/components/ui/pagination';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusPill } from '@/components/ui/status-pill';
import { Switch } from '@/components/ui/switch';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
    Toast,
    ToastClose,
    ToastDescription,
    ToastProvider,
    ToastTitle,
    ToastViewport,
} from '@/components/ui/toast';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { OrderStatus } from '@/types/models';

const CHART_DATA = [
    { month: 'jan', revenue: 8200 },
    { month: 'feb', revenue: 9600 },
    { month: 'mar', revenue: 7400 },
    { month: 'apr', revenue: 11200 },
    { month: 'may', revenue: 10400 },
    { month: 'jun', revenue: 12480 },
];

const ROWS: { id: string; customerKey: string; status: OrderStatus; total: number }[] = [
    { id: 'ORD-10482', customerKey: 'abdullah', status: 'delivered', total: 12480 },
    { id: 'ORD-10481', customerKey: 'noura', status: 'out_for_delivery', total: 8900 },
    { id: 'ORD-10480', customerKey: 'saad', status: 'pending', total: 4150 },
];

function Section({
    title,
    children,
    contentClassName = 'flex flex-wrap items-center gap-3',
}: {
    title: string;
    children: ReactNode;
    contentClassName?: string;
}): ReactElement {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent className={contentClassName}>{children}</CardContent>
        </Card>
    );
}

/** Local-only gallery where every primitive can be reviewed side by side. */
function Preview(): ReactElement {
    const { t } = useTranslation();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    const [range, setRange] = useState('month');

    const rangeOptions = [
        { value: 'month', label: t('preview.table.rangeMonth') },
        { value: 'quarter', label: t('preview.table.rangeQuarter') },
        { value: 'year', label: t('preview.table.rangeYear') },
    ];

    const chartData = CHART_DATA.map((entry) => ({
        ...entry,
        label: t(`preview.chart.months.${entry.month}`),
    }));

    return (
        <TooltipProvider>
            <ToastProvider swipeDirection="right">
                <div className="text-foreground">
                    <div className="mx-auto flex max-w-6xl flex-col gap-6">
                        <header className="flex flex-col gap-1">
                            <h1 className="text-2xl font-semibold">{t('preview.title')}</h1>
                            <p className="text-sm text-muted">{t('preview.description')}</p>
                        </header>

                        <Section title={t('preview.sections.buttons')}>
                            <Button>{t('preview.buttons.primary')}</Button>
                            <Button variant="secondary">{t('preview.buttons.secondary')}</Button>
                            <Button variant="outline">{t('preview.buttons.outline')}</Button>
                            <Button variant="ghost">{t('preview.buttons.ghost')}</Button>
                            <Button variant="danger">{t('preview.buttons.danger')}</Button>
                            <Button size="sm">{t('preview.buttons.small')}</Button>
                            <Button size="lg">{t('preview.buttons.large')}</Button>
                            <Button disabled>{t('preview.buttons.disabled')}</Button>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <IconButton aria-label={t('preview.buttons.icon')}>
                                        <Plus className="h-4 w-4" aria-hidden="true" />
                                    </IconButton>
                                </TooltipTrigger>
                                <TooltipContent>{t('preview.overlays.tooltip')}</TooltipContent>
                            </Tooltip>
                        </Section>

                        <Section
                            title={t('preview.sections.forms')}
                            contentClassName="grid gap-4 sm:grid-cols-2"
                        >
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="preview-name">{t('preview.forms.name')}</Label>
                                <Input
                                    id="preview-name"
                                    placeholder={t('preview.forms.namePlaceholder')}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="preview-email">{t('preview.forms.email')}</Label>
                                <Input
                                    id="preview-email"
                                    type="email"
                                    aria-invalid
                                    aria-describedby="preview-email-error"
                                    defaultValue={t('preview.forms.invalidEmail')}
                                />
                                <FieldError id="preview-email-error">
                                    {t('preview.forms.emailError')}
                                </FieldError>
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="preview-notes">{t('preview.forms.notes')}</Label>
                                <Textarea
                                    id="preview-notes"
                                    placeholder={t('preview.forms.notesPlaceholder')}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="preview-status">{t('preview.forms.status')}</Label>
                                <Select
                                    id="preview-status"
                                    placeholder={t('preview.forms.statusPlaceholder')}
                                    defaultValue="confirmed"
                                    options={[
                                        {
                                            value: 'pending',
                                            label: t('orders.status.pending'),
                                        },
                                        {
                                            value: 'confirmed',
                                            label: t('orders.status.confirmed'),
                                        },
                                    ]}
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <Checkbox id="preview-checkbox" defaultChecked />
                                <Label htmlFor="preview-checkbox">
                                    {t('preview.forms.checkbox')}
                                </Label>
                            </div>
                            <div className="flex items-center gap-2">
                                <Switch id="preview-switch" defaultChecked />
                                <Label htmlFor="preview-switch">{t('preview.forms.switch')}</Label>
                            </div>
                        </Section>

                        <Section title={t('preview.sections.badges')}>
                            <Badge tone="neutral">{t('preview.badges.neutral')}</Badge>
                            <Badge tone="info">{t('preview.badges.info')}</Badge>
                            <Badge tone="success">{t('preview.badges.success')}</Badge>
                            <Badge tone="warning">{t('preview.badges.warning')}</Badge>
                            <Badge tone="danger">{t('preview.badges.danger')}</Badge>
                            <StatusPill status="pending" />
                            <StatusPill status="out_for_delivery" />
                            <StatusPill status="delivered" />
                            <StatusPill status="cancelled" />
                            <StatusPill status="online_paid" />
                        </Section>

                        <Section title={t('preview.sections.overlays')}>
                            <Button onClick={() => setDialogOpen(true)}>
                                {t('preview.overlays.openDialog')}
                            </Button>
                            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                                {t('preview.overlays.openConfirm')}
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline">
                                        {t('preview.overlays.openMenu')}
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start">
                                    <DropdownMenuLabel>
                                        {t('preview.overlays.menuLabel')}
                                    </DropdownMenuLabel>
                                    <DropdownMenuItem>
                                        {t('preview.overlays.menuProfile')}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                        {t('preview.overlays.menuSettings')}
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem>
                                        {t('preview.overlays.menuSignOut')}
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Button variant="secondary" onClick={() => setToastOpen(true)}>
                                {t('preview.overlays.showToast')}
                            </Button>
                        </Section>

                        <Section
                            title={t('preview.sections.table')}
                            contentClassName="flex flex-col gap-4"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <Tabs defaultValue="all">
                                    <TabsList>
                                        <TabsTrigger value="all">
                                            {t('preview.table.tabAll')}
                                        </TabsTrigger>
                                        <TabsTrigger value="pending">
                                            {t('preview.table.tabPending')}
                                        </TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="all" className="sr-only">
                                        {t('preview.table.tabAll')}
                                    </TabsContent>
                                    <TabsContent value="pending" className="sr-only">
                                        {t('preview.table.tabPending')}
                                    </TabsContent>
                                </Tabs>
                                <DateRangeMenu
                                    value={range}
                                    options={rangeOptions}
                                    onChange={setRange}
                                    label={t('preview.table.rangeLabel')}
                                />
                            </div>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>{t('preview.table.order')}</TableHead>
                                        <TableHead>{t('preview.table.customer')}</TableHead>
                                        <TableHead>{t('preview.table.status')}</TableHead>
                                        <TableHead>{t('preview.table.total')}</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {ROWS.map((row) => (
                                        <TableRow key={row.id}>
                                            <TableCell className="tabular-nums">{row.id}</TableCell>
                                            <TableCell>
                                                {t(`preview.table.customers.${row.customerKey}`)}
                                            </TableCell>
                                            <TableCell>
                                                <StatusPill status={row.status} />
                                            </TableCell>
                                            <TableCell className="tabular-nums">
                                                {t('preview.table.amount', {
                                                    value: row.total.toLocaleString('en'),
                                                })}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <Pagination
                                links={[
                                    { url: null, label: '&laquo; Previous', active: false },
                                    { url: '/admin/preview?page=1', label: '1', active: true },
                                    { url: '/admin/preview?page=2', label: '2', active: false },
                                    { url: null, label: 'Next &raquo;', active: false },
                                ]}
                            />
                        </Section>

                        <Section
                            title={t('preview.sections.states')}
                            contentClassName="grid gap-4 md:grid-cols-2"
                        >
                            <EmptyState
                                icon={PackageOpen}
                                title={t('preview.states.emptyTitle')}
                                description={t('preview.states.emptyDescription')}
                                action={
                                    <Button size="sm">{t('preview.states.emptyAction')}</Button>
                                }
                            />
                            <div className="flex flex-col gap-3 rounded-lg border border-subtle p-4">
                                {[0, 1, 2].map((row) => (
                                    <div key={row} className="flex items-center gap-3">
                                        <Skeleton className="h-9 w-9 rounded-full" />
                                        <div className="flex flex-1 flex-col gap-2">
                                            <Skeleton className="h-3 w-2/5" />
                                            <Skeleton className="h-3 w-3/5" />
                                        </div>
                                        <Skeleton className="h-6 w-16 rounded-md" />
                                    </div>
                                ))}
                            </div>
                        </Section>

                        <Section
                            title={t('preview.sections.chart')}
                            contentClassName="flex flex-col gap-4"
                        >
                            <div className="flex flex-col gap-1">
                                <p className="text-sm font-medium text-foreground">
                                    {t('preview.chart.title')}
                                </p>
                                <p className="text-xs text-muted">
                                    {t('preview.chart.description')}
                                </p>
                            </div>
                            <ChartContainer height={240}>
                                <BarChart
                                    data={chartData}
                                    margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
                                >
                                    <CartesianGrid {...chartGridProps} />
                                    <XAxis dataKey="label" {...chartAxisProps} />
                                    <YAxis {...chartAxisProps} width={44} />
                                    <RechartsTooltip
                                        cursor={{ fill: 'var(--surface-muted)' }}
                                        content={<ChartTooltip kind="currency" />}
                                    />
                                    <Bar
                                        dataKey="revenue"
                                        name={t('preview.chart.revenue')}
                                        fill="var(--chart-1)"
                                        radius={[4, 4, 0, 0]}
                                    />
                                </BarChart>
                            </ChartContainer>
                            <ChartLegend items={[{ label: t('preview.chart.revenue') }]} />
                        </Section>
                    </div>
                </div>

                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogContent closeLabel={t('common.close')}>
                        <DialogHeader>
                            <DialogTitle>{t('preview.dialog.title')}</DialogTitle>
                            <DialogDescription>{t('preview.dialog.description')}</DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setDialogOpen(false)}>
                                {t('common.close')}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <ConfirmDialog
                    open={confirmOpen}
                    title={t('preview.confirm.title')}
                    description={t('preview.confirm.description')}
                    confirmLabel={t('preview.confirm.confirm')}
                    cancelLabel={t('common.cancel')}
                    destructive
                    onConfirm={() => setConfirmOpen(false)}
                    onOpenChange={setConfirmOpen}
                />

                <Toast open={toastOpen} onOpenChange={setToastOpen} duration={4000}>
                    <div className="flex flex-col gap-1">
                        <ToastTitle>{t('preview.toast.title')}</ToastTitle>
                        <ToastDescription>{t('preview.toast.description')}</ToastDescription>
                    </div>
                    <ToastClose closeLabel={t('common.close')} />
                </Toast>
                <ToastViewport />
            </ToastProvider>
        </TooltipProvider>
    );
}

export default Object.assign(Preview, {
    layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
});
