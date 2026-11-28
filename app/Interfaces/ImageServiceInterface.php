<?php

namespace App\Interfaces;

use Illuminate\Http\UploadedFile;

interface ImageServiceInterface
{
    /**
     * Store the uploaded file under $path and return the generated file name.
     */
    public function save(UploadedFile $file, string $path): string;

    /**
     * Delete the file at the given path. Returns false when the file does not exist.
     */
    public function delete(string $path): bool;

    /**
     * Whether the file name has an image extension.
     */
    public function isImage(string $fileName): bool;
}
