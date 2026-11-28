import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { ReturnRequestFormData, ReturnRequestsFormProps } from '@/types/return-requests';
import type { ReturnStatus } from '@/types/models';

function initialValues(props: ReturnRequestsFormProps): ReturnRequestFormData {
    const request = props.returnRequest;
    return {
        orderId: request?.orderId ?? 0,
        reason: request?.reason ?? '',
        status: request?.status ?? 'pending',
    };
}

/** Return request create/edit form with order select, reason and status. */
export function ReturnRequestForm(props: ReturnRequestsFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = props.returnRequest !== undefined;
    const form = useForm<ReturnRequestFormData>(initialValues(props));

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { preserveScroll: true };

        if (editing && props.returnRequest) {
            form.put(route('return-requests.update', props.returnRequest.id), options);
        } else {
            form.post(route('return-requests.store'), options);
        }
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
                        name="orderId"
                        label={t('returnRequests.form.details.order')}
                        error={form.errors.orderId}
                        required
                    >
                        <Select
                            id="orderId"
                            options={props.orders.map((order) => ({
                                value: String(order.id),
                                label: order.orderNumber,
                            }))}
                            placeholder={t('returnRequests.form.details.selectOrder')}
                            value={String(form.data.orderId)}
                            onValueChange={(value) =>
                                form.setData('orderId', Number(value))
                            }
                        />
                        <span id="orderId-error" hidden>
                            {form.errors.orderId}
                        </span>
                    </FormField>
                    <FormField
                        name="reason"
                        label={t('returnRequests.form.details.reason')}
                        error={form.errors.reason}
                        required
                    >
                        <Input
                            id="reason"
                            value={form.data.reason}
                            required
                            aria-invalid={Boolean(form.errors.reason)}
                            aria-describedby="reason-error"
                            onChange={(event) =>
                                form.setData('reason', event.currentTarget.value)
                            }
                        />
                        <span id="reason-error" hidden>{form.errors.reason}</span>
                    </FormField>
                    <FormField
                        name="status"
                        label={t('returnRequests.form.details.status')}
                        error={form.errors.status}
                        required
                    >
                        <Select
                            id="status"
                            options={[
                                { value: 'pending', label: t('returnRequests.status.pending') },
                                { value: 'approved', label: t('returnRequests.status.approved') },
                                { value: 'rejected', label: t('returnRequests.status.rejected') },
                                { value: 'completed', label: t('returnRequests.status.completed') },
                            ]}
                            placeholder={t('returnRequests.form.details.selectStatus')}
                            value={form.data.status}
                            onValueChange={(value) =>
                                form.setData('status', value as ReturnStatus)
                            }
                        />
                        <span id="status-error" hidden>{form.errors.status}</span>
                    </FormField>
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
