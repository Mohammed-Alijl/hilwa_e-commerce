import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { FileUpload } from '@/components/ui/file-upload';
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

/** Product image picker with existing thumbnails and drag-and-drop file upload. */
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

            <FileUpload
                id={id}
                label={label}
                accept="image/jpeg,image/png,image/svg+xml"
                multiple
                files={files}
                error={error}
                required={required}
                onFilesChange={onFilesChange}
            />
        </div>
    );
}
