import { useForm, usePage } from '@inertiajs/react';
import { Minus, Plus } from 'lucide-react';
import { useMemo, useState, type FormEvent, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FieldError } from '@/components/ui/field-error';
import { Input } from '@/components/ui/input';
import { Select, type SelectOption } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { OrderDetail } from '@/types/models';
import type { SharedData } from '@/types/inertia';
import type { OrderFormData, OrderFormProps } from '@/types/orders';

const EMPTY_FORM: OrderFormData = {
    customer_id: null,
    driver_id: null,
    payment_status: 'unpaid',
    delivery_fee: '0.00',
    discount_total: '0.00',
    notes: '',
    items: [],
};

function toCents(value: string): number {
    const [whole = '0', fraction = ''] = value.split('.');
    return Number(whole) * 100 + Number(fraction.padEnd(2, '0').slice(0, 2));
}

function initialValues(order?: OrderDetail): OrderFormData {
    if (!order) return EMPTY_FORM;

    return {
        customer_id: order.customer_id,
        driver_id: order.driver_id,
        payment_status: order.payment_status,
        delivery_fee: order.delivery_fee,
        discount_total: order.discount_total,
        notes: order.notes ?? '',
        items: order.items.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
        })),
    };
}

/** Shared order editor for creating an order and replacing its editable details. */
export function OrderForm({
    customers,
    drivers,
    products,
    payments,
    order,
}: OrderFormProps): ReactElement {
    const { t, i18n } = useTranslation();
    const editing = order !== undefined;
    const { currency } = usePage<SharedData>().props;
    const [productSearch, setProductSearch] = useState('');
    const form = useForm<OrderFormData>(initialValues(order));
    const money = useMemo(
        () =>
            new Intl.NumberFormat(i18n.language, {
                style: 'currency',
                currency,
                maximumFractionDigits: 2,
            }),
        [currency, i18n.language],
    );
    const filteredProducts = products.filter((product) => {
        const query = productSearch.trim().toLocaleLowerCase(i18n.language);
        return `${product.name} ${product.sku}`.toLocaleLowerCase(i18n.language).includes(query);
    });
    const subtotal = form.data.items.reduce(
        (total, item) => total + toCents(item.unit_price) * item.quantity,
        0,
    );
    const delivery = toCents(form.data.delivery_fee || '0');
    const discount = toCents(form.data.discount_total || '0');
    const total = subtotal + delivery - discount;
    const customerOptions = customers.map((customer) => ({
        value: String(customer.id),
        label: customer.name,
    }));
    const driverOptions: SelectOption[] = [
        { value: 'none', label: t('orders.form.noDriver') },
        ...drivers.map((driver) => ({ value: String(driver.id), label: driver.name })),
    ];
    const paymentOptions = payments.map((payment) => ({
        value: payment,
        label: t(`payments.status.${payment}`),
    }));

    function addItem(): void {
        form.setData('items', [
            ...form.data.items,
            { product_id: null, quantity: 1, unit_price: '0.00' },
        ]);
    }

    function updateItem(index: number, changes: Partial<OrderFormData['items'][number]>): void {
        form.setData(
            'items',
            form.data.items.map((item, row) => (row === index ? { ...item, ...changes } : item)),
        );
    }

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        form.transform((data) => ({ ...data, driver_id: data.driver_id || null }));
        if (editing) {
            form.put(route('orders.update', order.id));
            return;
        }
        form.post(route('orders.store'));
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{t('orders.form.details')}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <label
                            htmlFor="order-customer"
                            className="text-sm font-medium text-foreground"
                        >
                            {t('orders.form.customer')}
                        </label>
                        <Select
                            id="order-customer"
                            aria-label={t('orders.form.customer')}
                            aria-invalid={Boolean(form.errors.customer_id)}
                            aria-describedby="order-customer-error"
                            value={
                                form.data.customer_id === null
                                    ? undefined
                                    : String(form.data.customer_id)
                            }
                            options={customerOptions}
                            placeholder={t('orders.form.selectCustomer')}
                            onValueChange={(value) => form.setData('customer_id', Number(value))}
                        />
                        <FieldError id="order-customer-error">{form.errors.customer_id}</FieldError>
                    </div>
                    <div className="space-y-1.5">
                        <label
                            htmlFor="order-driver"
                            className="text-sm font-medium text-foreground"
                        >
                            {t('orders.form.driver')}
                        </label>
                        <Select
                            id="order-driver"
                            aria-label={t('orders.form.driver')}
                            aria-invalid={Boolean(form.errors.driver_id)}
                            aria-describedby="order-driver-error"
                            value={
                                form.data.driver_id === null ? 'none' : String(form.data.driver_id)
                            }
                            options={driverOptions}
                            placeholder={t('orders.form.noDriver')}
                            onValueChange={(value) =>
                                form.setData('driver_id', value === 'none' ? null : Number(value))
                            }
                        />
                        <FieldError id="order-driver-error">{form.errors.driver_id}</FieldError>
                    </div>
                    <div className="space-y-1.5">
                        <label
                            htmlFor="order-payment"
                            className="text-sm font-medium text-foreground"
                        >
                            {t('orders.form.payment')}
                        </label>
                        <Select
                            id="order-payment"
                            aria-label={t('orders.form.payment')}
                            aria-invalid={Boolean(form.errors.payment_status)}
                            aria-describedby="order-payment-error"
                            value={form.data.payment_status}
                            options={paymentOptions}
                            placeholder={t('orders.form.selectPayment')}
                            onValueChange={(value) => {
                                const payment = payments.find((option) => option === value);
                                if (payment) form.setData('payment_status', payment);
                            }}
                        />
                        <FieldError id="order-payment-error">
                            {form.errors.payment_status}
                        </FieldError>
                    </div>
                    <div className="space-y-1.5">
                        <label
                            htmlFor="order-notes"
                            className="text-sm font-medium text-foreground"
                        >
                            {t('orders.form.notes')}
                        </label>
                        <Textarea
                            id="order-notes"
                            value={form.data.notes}
                            aria-invalid={Boolean(form.errors.notes)}
                            aria-describedby="order-notes-error"
                            onChange={(event) => form.setData('notes', event.currentTarget.value)}
                        />
                        <FieldError id="order-notes-error">{form.errors.notes}</FieldError>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex-row items-center justify-between">
                    <CardTitle>{t('orders.form.items')}</CardTitle>
                    <Button type="button" variant="outline" size="sm" onClick={addItem}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        {t('orders.form.addItem')}
                    </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="max-w-md space-y-1.5">
                        <label
                            htmlFor="product-search"
                            className="text-sm font-medium text-foreground"
                        >
                            {t('orders.form.searchProducts')}
                        </label>
                        <Input
                            id="product-search"
                            type="search"
                            value={productSearch}
                            onChange={(event) => setProductSearch(event.currentTarget.value)}
                            placeholder={t('orders.form.searchProductsPlaceholder')}
                        />
                    </div>
                    {form.data.items.map((item, index) => {
                        const productError = form.errors[`items.${index}.product_id`];
                        const quantityError = form.errors[`items.${index}.quantity`];
                        const priceError = form.errors[`items.${index}.unit_price`];
                        const itemOptions = filteredProducts.map((product) => ({
                            value: String(product.id),
                            label: `${product.name} · ${product.sku}`,
                        }));
                        const selectedProduct = products.find(
                            (product) => product.id === item.product_id,
                        );
                        if (
                            item.product_id !== null &&
                            selectedProduct &&
                            !filteredProducts.includes(selectedProduct)
                        ) {
                            itemOptions.unshift({
                                value: String(item.product_id),
                                label: `${selectedProduct.name} · ${selectedProduct.sku}`,
                            });
                        } else if (item.product_id !== null && !selectedProduct) {
                            itemOptions.unshift({
                                value: String(item.product_id),
                                label: t('orders.form.unavailableProduct'),
                            });
                        }

                        return (
                            <div
                                key={index}
                                className="grid gap-3 rounded-lg border border-subtle p-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_minmax(5rem,0.7fr)_minmax(7rem,1fr)_auto]"
                            >
                                <div className="space-y-1.5">
                                    <label
                                        htmlFor={`order-product-${index}`}
                                        className="text-sm font-medium text-foreground"
                                    >
                                        {t('orders.form.product')}
                                    </label>
                                    <Select
                                        id={`order-product-${index}`}
                                        aria-label={t('orders.form.product')}
                                        aria-invalid={Boolean(productError)}
                                        aria-describedby={`order-product-${index}-error`}
                                        value={
                                            item.product_id === null
                                                ? undefined
                                                : String(item.product_id)
                                        }
                                        options={itemOptions}
                                        placeholder={t('orders.form.selectProduct')}
                                        onValueChange={(value) => {
                                            const product = products.find(
                                                (option) => option.id === Number(value),
                                            );
                                            if (product)
                                                updateItem(index, {
                                                    product_id: product.id,
                                                    unit_price: product.price,
                                                });
                                        }}
                                    />
                                    <FieldError id={`order-product-${index}-error`}>
                                        {productError}
                                    </FieldError>
                                </div>
                                <div className="space-y-1.5">
                                    <label
                                        htmlFor={`order-quantity-${index}`}
                                        className="text-sm font-medium text-foreground"
                                    >
                                        {t('orders.form.quantity')}
                                    </label>
                                    <Input
                                        id={`order-quantity-${index}`}
                                        aria-label={t('orders.form.quantity')}
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={item.quantity}
                                        aria-invalid={Boolean(quantityError)}
                                        aria-describedby={`order-quantity-${index}-error`}
                                        onChange={(event) =>
                                            updateItem(index, {
                                                quantity: Number(event.currentTarget.value),
                                            })
                                        }
                                    />
                                    <FieldError id={`order-quantity-${index}-error`}>
                                        {quantityError}
                                    </FieldError>
                                </div>
                                <div className="space-y-1.5">
                                    <label
                                        htmlFor={`order-price-${index}`}
                                        className="text-sm font-medium text-foreground"
                                    >
                                        {t('orders.form.unitPrice')}
                                    </label>
                                    <Input
                                        id={`order-price-${index}`}
                                        aria-label={t('orders.form.unitPrice')}
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={item.unit_price}
                                        aria-invalid={Boolean(priceError)}
                                        aria-describedby={`order-price-${index}-error`}
                                        onChange={(event) =>
                                            updateItem(index, {
                                                unit_price: event.currentTarget.value,
                                            })
                                        }
                                    />
                                    <FieldError id={`order-price-${index}-error`}>
                                        {priceError}
                                    </FieldError>
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={t('orders.form.removeItem')}
                                    onClick={() =>
                                        form.setData(
                                            'items',
                                            form.data.items.filter((_, row) => row !== index),
                                        )
                                    }
                                >
                                    <Minus className="h-4 w-4" aria-hidden="true" />
                                </Button>
                            </div>
                        );
                    })}
                    <FieldError id="order-items-error">{form.errors.items}</FieldError>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{t('orders.form.totals')}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <p className="flex items-center justify-between text-sm">
                        <span>{t('orders.form.subtotal')}</span>
                        <span>{money.format(subtotal / 100)}</span>
                    </p>
                    <div className="space-y-1.5">
                        <label
                            htmlFor="order-delivery-fee"
                            className="text-sm font-medium text-foreground"
                        >
                            {t('orders.form.deliveryFee')}
                        </label>
                        <Input
                            id="order-delivery-fee"
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.data.delivery_fee}
                            aria-invalid={Boolean(form.errors.delivery_fee)}
                            aria-describedby="order-delivery-fee-error"
                            onChange={(event) =>
                                form.setData('delivery_fee', event.currentTarget.value)
                            }
                        />
                        <FieldError id="order-delivery-fee-error">
                            {form.errors.delivery_fee}
                        </FieldError>
                    </div>
                    <div className="space-y-1.5">
                        <label
                            htmlFor="order-discount"
                            className="text-sm font-medium text-foreground"
                        >
                            {t('orders.form.discount')}
                        </label>
                        <Input
                            id="order-discount"
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.data.discount_total}
                            aria-invalid={Boolean(form.errors.discount_total)}
                            aria-describedby="order-discount-error"
                            onChange={(event) =>
                                form.setData('discount_total', event.currentTarget.value)
                            }
                        />
                        <FieldError id="order-discount-error">
                            {form.errors.discount_total}
                        </FieldError>
                    </div>
                    <p className="flex items-center justify-between font-semibold">
                        <span>{t('orders.form.total')}</span>
                        <span>{money.format(total / 100)}</span>
                    </p>
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button type="submit" disabled={form.processing || form.data.items.length === 0}>
                    {form.processing ? t('orders.form.saving') : t('orders.form.save')}
                </Button>
            </div>
        </form>
    );
}
