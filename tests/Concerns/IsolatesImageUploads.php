<?php

namespace Tests\Concerns;

use Illuminate\Filesystem\Filesystem;
use Illuminate\Http\UploadedFile;

trait IsolatesImageUploads
{
    private string $originalWorkingDirectory;

    private string $uploadTestDirectory;

    protected function setUp(): void
    {
        parent::setUp();
        $this->originalWorkingDirectory = getcwd();
        $this->uploadTestDirectory = '/tmp/opencode/hilwa-uploads-'.bin2hex(random_bytes(8));
        $this->assertTrue(mkdir($this->uploadTestDirectory));
        $this->assertTrue(chdir($this->uploadTestDirectory));
    }

    protected function tearDown(): void
    {
        try {
            chdir($this->originalWorkingDirectory);
            (new Filesystem)->deleteDirectory($this->uploadTestDirectory);
        } finally {
            parent::tearDown();
        }
    }

    protected function pngUpload(string $name = 'image.png'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, base64_decode(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aXioAAAAASUVORK5CYII='
        ));
    }
}
