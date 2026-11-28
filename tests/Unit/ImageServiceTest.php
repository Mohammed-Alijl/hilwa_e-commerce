<?php

namespace Tests\Unit;

use App\Interfaces\ImageServiceInterface;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class ImageServiceTest extends TestCase
{
    private string $basePath;

    private ImageServiceInterface $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->basePath = sys_get_temp_dir().'/image-service-test-'.uniqid();
        $this->service = app(ImageServiceInterface::class);
    }

    protected function tearDown(): void
    {
        if (is_dir($this->basePath)) {
            foreach (glob("$this->basePath/*") ?: [] as $file) {
                unlink($file);
            }
            rmdir($this->basePath);
        }
        parent::tearDown();
    }

    public function test_save_stores_file_and_returns_generated_name(): void
    {
        $file = UploadedFile::fake()->create('photo.jpg');

        $name = $this->service->save($file, $this->basePath);

        $this->assertMatchesRegularExpression('/^\d{10}\d{2,4}\.jpg$/', $name);
        $this->assertFileExists($this->basePath.'/'.$name);
    }

    public function test_delete_removes_existing_file(): void
    {
        $file = UploadedFile::fake()->create('photo.png');
        $name = $this->service->save($file, $this->basePath);

        $deleted = $this->service->delete($this->basePath.'/'.$name);

        $this->assertTrue($deleted);
        $this->assertFileDoesNotExist($this->basePath.'/'.$name);
    }

    public function test_delete_missing_file_returns_false_without_throwing(): void
    {
        $deleted = $this->service->delete($this->basePath.'/ghost.png');

        $this->assertFalse($deleted);
    }

    public function test_is_image_recognizes_image_extensions_only(): void
    {
        $this->assertTrue($this->service->isImage('a.jpg'));
        $this->assertTrue($this->service->isImage('B.PNG'));
        $this->assertTrue($this->service->isImage('c.webp'));
        $this->assertFalse($this->service->isImage('d.pdf'));
        $this->assertFalse($this->service->isImage('e.docx'));
    }
}
