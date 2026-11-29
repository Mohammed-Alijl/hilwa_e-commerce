import {
    useState,
    type ChangeEvent,
    type DragEvent as ReactDragEvent,
    type ReactElement,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Upload, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form/FormField';
import { cn } from '@/lib/cn';

export type FileUploadProps = {
    id: string;
    label: string;
    accept?: string;
    multiple?: boolean;
    files: File[];
    error?: string;
    required?: boolean;
    onFilesChange: (files: File[]) => void;
};

/** Drag-and-drop file upload zone with click-to-browse fallback and file list. */
export function FileUpload({
    id,
    label,
    accept = '*',
    multiple = false,
    files,
    error,
    required = false,
    onFilesChange,
}: FileUploadProps): ReactElement {
    const { t } = useTranslation();
    const [isDragActive, setIsDragActive] = useState(false);

    function onDrop(event: ReactDragEvent<HTMLDivElement>): void {
        event.preventDefault();
        setIsDragActive(false);
        const dropped = Array.from(event.dataTransfer.files);
        onFilesChange([...files, ...dropped]);
    }

    function onDragOver(event: ReactDragEvent<HTMLDivElement>): void {
        event.preventDefault();
        setIsDragActive(true);
    }

    function onDragLeave(): void {
        setIsDragActive(false);
    }

    function onSelect(event: ChangeEvent<HTMLInputElement>): void {
        const selected = Array.from(event.currentTarget.files ?? []);
        onFilesChange(selected);
    }

    function removeFile(file: File): void {
        onFilesChange(files.filter((f) => f !== file));
    }

    return (
        <FormField name={id} label={label} error={error} required={required}>
            <div
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                className={cn(
                    'relative flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-4 text-center transition-colors',
                    isDragActive
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-subtle text-muted hover:border-primary hover:bg-surface',
                )}
            >
                <input
                    id={`${id}-file-input`}
                    type="file"
                    accept={accept}
                    multiple={multiple}
                    className="sr-only"
                    aria-label={label}
                    onChange={onSelect}
                    required={required}
                />
                <button
                    type="button"
                    onClick={() => document.getElementById(`${id}-file-input`)?.click()}
                    className={cn(
                        'inline-flex items-center gap-2 rounded-md border border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        isDragActive ? 'border-primary bg-primary/10 text-primary' : '',
                    )}
                    aria-label={t('common.browse')}
                >
                    <Upload className="h-3 w-3" aria-hidden="true" />
                    {t('common.clickToUpload')}
                </button>

                <p className="text-xs text-muted">{t('common.dragAndDrop', { accept })}</p>

                {files.length > 0 && (
                    <ul className="w-full max-w-xs space-y-1.5 mt-3">
                        {files.map((file) => (
                            <li
                                key={`${file.name}-${file.lastModified}`}
                                className="flex items-center justify-between gap-2 rounded-sm bg-surface-muted px-2.5 py-1.5 text-xs"
                            >
                                <span className="truncate" title={file.name}>
                                    {file.name}
                                </span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => removeFile(file)}
                                    aria-label={t('common.remove', { name: file.name })}
                                >
                                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <span id={`${id}-error`} hidden={!error}>
                {error}
            </span>
        </FormField>
    );
}
