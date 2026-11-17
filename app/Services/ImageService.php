<?php

namespace App\Services;

use App\Interfaces\ImageServiceInterface;
use Illuminate\Http\UploadedFile;

class ImageService implements ImageServiceInterface
{
    public function save(UploadedFile $file, string $path): string
    {
        $name = time().rand(10, 1000).'.'.$file->getClientOriginalExtension();
        $file->move($path, $name);

        return $name;
    }

    public function delete(string $path): bool
    {
        if (! file_exists($path)) {
            return false;
        }

        return unlink($path);
    }

    public function isImage(string $fileName): bool
    {
        $extension = pathinfo($fileName, PATHINFO_EXTENSION);

        return match ($extension) {
            // Original AttachmentTrait list contained dot-prefixed arms ('.png')
            // that can never match a pathinfo() extension — only jpg ever worked.
            'jpg', 'JPG', 'jpeg', 'JPEG', 'png', 'PNG', 'gif', 'GIF', 'svg', 'SVG', 'jfif', 'JFIF', 'pjpeg', 'PJPEG', 'pjp', 'PJP', 'webp', 'WEBP', 'avif', 'AVIF' => true,
            default => false,
        };
    }
}
