import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { ReturnRequestFormData, ReturnRequestsFormProps } from '@/types/return-requests';

function initialValues(props: ReturnRequestsFormProps): ReturnRequestFormData {
    const request = props.returnRequest;
    return {
        order_id: request?.order_id ?? '',
        reason: request?.reason ?? '',
        status: request?.status ?? 'pending',
    };
}

/** Return request create/edit form. */
export function ReturnRequestForm(props: ReturnRequestsFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = props.returnRequest !== undefined;
    const form = useForm<ReturnRequestFormData>(initialValues(props));

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { preserveScroll: true };
        if (editing && props.returnRequest)
            form.put(route('return-requests.update', props.returnRequest.id), options);
        else form.post(route('return-requests.store'), options);
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>
                        {editing
                            ? t('returnRequests.form.edit.title')
                            : t('returnRequests.form.create.title')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="order_id"
                        label={t('returnRequests.form.details.order')}
                        error={form.errors.order_id}
                        required
                    >
                        <Select
                            id="order_id"
                            options={props.orders.map((order) => ({
                                value: String(order.id),
                                label: order.order_number ?? `#${order.id}`,
                            }))}
                            placeholder={t('returnRequests.form.details.selectOrder')}
                            value={
                                form.data.order_id === '' ? undefined : String(form.data.order_id)
                            }
                            onValueChange={(value) => form.setData('order_id', Number(value))}
                        />
                        <span id="order_id-error" hidden>
                            {form.errors.order_id}
                        </span>
                    </FormField>
                    {editing ? (
                        <FormField
                            name="status"
                            label={t('returnRequests.form.details.status')}
                            error={form.errors.status}
                            required
                        >
                            <Select
                                id="status"
                                options={['pending', 'approved', 'rejected', 'completed'].map(
                                    (status) => ({
                                        value: status,
                                        label: t(`returnRequests.status.${status}`),
                                    }),
                                )}
                                placeholder={t('returnRequests.form.details.status')}
                                value={form.data.status}
                                onValueChange={(value) =>
                                    form.setData('status', value as ReturnRequestFormData['status'])
                                }
                            />
                            <span id="status-error" hidden>
                                {form.errors.status}
                            </span>
                        </FormField>
                    ) : null}
                    <div className="sm:col-span-2">
                        <FormField
                            name="reason"
                            label={t('returnRequests.form.details.reason')}
                            error={form.errors.reason}
                            required
                        >
                            <Textarea
                                id="reason"
                                value={form.data.reason}
                                rows={4}
                                required
                                aria-invalid={Boolean(form.errors.reason)}
                                aria-describedby="reason-error"
                                onChange={(event) =>
                                    form.setData('reason', event.currentTarget.value)
                                }
                            />
                            <span id="reason-error" hidden>
                                {form.errors.reason}
                            </span>
                        </FormField>
                    </div>
                </CardContent>
            </Card>
            <div className="flex justify-end gap-2">
                <Button type="button" asChild>
                    <Link href={route('return-requests.index')}>
                        {t('returnRequests.form.cancel')}
                    </Link>
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('returnRequests.form.saving')
                        : editing
                          ? t('returnRequests.form.saveChanges')
                          : t('returnRequests.form.createReturnRequest')}
                </Button>
            </div>
        </form>
    );
}
