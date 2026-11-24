import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import type { ProductImage } from '@/types/products';

export type ImageUploaderProps = {
    id: string;
    label: string;
    existing?: ProductImage[];
    files: File[];
    error?: string;
    required?: boolean;
    onFilesChange: (files: File[]) => void;
};

/** Product image picker with existing thumbnails and the selected file names. */
export function ImageUploader({
    id,
    label,
    existing = [],
    files,
    error,
    required = false,
    onFilesChange,
}: ImageUploaderProps): ReactElement {
    const { t } = useTranslation();

    return (
        <div className="space-y-3">
            {existing.length > 0 ? (
                <ul className="flex flex-wrap gap-3" aria-label={t('products.form.currentImages')}>
                    {existing.map((image) => (
                        <li key={image.id}>
                            <img
                                src={image.url}
                                alt={image.name}
                                className="h-16 w-16 rounded-lg border border-subtle object-cover"
                            />
                        </li>
                    ))}
                </ul>
            ) : null}

            <FormField name={id} label={label} error={error} required={required}>
                <Input
                    id={id}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/svg+xml"
                    required={required}
                    aria-invalid={Boolean(error)}
                    aria-describedby={`${id}-error`}
                    onChange={(event) => onFilesChange(Array.from(event.currentTarget.files ?? []))}
                />
            </FormField>

            {files.length > 0 ? (
                <ul className="space-y-1 text-xs text-muted">
                    {files.map((file) => (
                        <li key={`${file.name}-${file.lastModified}`}>{file.name}</li>
                    ))}
                </ul>
            ) : null}
        </div>
    );
}
