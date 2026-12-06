<?php

namespace App\Services;

use App\Interfaces\DayRepositoryInterface;
use App\Interfaces\TimeslotRepositoryInterface;
use App\Models\Timeslot;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

class TimeslotService
{
    public function __construct(
        private TimeslotRepositoryInterface $timeslots,
        private DayRepositoryInterface $days,
    ) {
    }

    public function indexData(array $filters = []): array
    {
        try {
            $page = $this->timeslots->paginate($filters);

            return [
                'timeslots' => $page->appends($filters)->toArray(),
                'days' => $this->dayOptions(),
                'filters' => [
                    'search' => $filters['search'] ?? '',
                    'day_id' => isset($filters['day_id']) ? (int) $filters['day_id'] : null,
                    'per_page' => $page->perPage(),
                    'page' => $page->currentPage(),
                ],
            ];
        } catch (Throwable $e) {
            Log::error('Timeslot index failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(): array
    {
        try {
            return ['days' => $this->dayOptions()];
        } catch (Throwable $e) {
            Log::error('Timeslot form data failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            return ['timeslot' => $this->payload($this->timeslots->find($id))];
        } catch (Throwable $e) {
            Log::error('Timeslot show failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function editData(int $id): array
    {
        try {
            return [
                'timeslot' => $this->payload($this->timeslots->find($id)),
                'days' => $this->dayOptions(),
            ];
        } catch (Throwable $e) {
            Log::error('Timeslot edit failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function create(array $data): Timeslot
    {
        try {
            return DB::transaction(function () use ($data) {
                $timeslot = $this->timeslots->create($data);
                $this->days->update((int) $data['day_id'], ['delivery_available' => 1]);

                return $timeslot;
            });
        } catch (Throwable $e) {
            Log::error('Timeslot creation failed', ['error' => $e->getMessage(), 'day_id' => $data['day_id'] ?? null]);
            throw $e;
        }
    }

    public function update(int $id, array $data): Timeslot
    {
        try {
            return DB::transaction(function () use ($id, $data) {
                $timeslot = $this->timeslots->update($id, $data);
                $this->days->update((int) $data['day_id'], ['delivery_available' => 1]);

                return $timeslot;
            });
        } catch (Throwable $e) {
            Log::error('Timeslot update failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            return DB::transaction(fn () => $this->timeslots->delete($id));
        } catch (Throwable $e) {
            Log::error('Timeslot deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    /** @return array<int, array{id:int,name:string}> */
    private function dayOptions(): array
    {
        return $this->days->list()
            ->map(fn ($day): array => ['id' => $day->id, 'name' => (string) $day->name])
            ->values()
            ->all();
    }

    /** @return array<string, mixed> */
    private function payload(Timeslot $timeslot): array
    {
        return [
            'id' => $timeslot->id,
            'day_id' => $timeslot->day_id,
            'day_name' => $timeslot->day?->name,
            'start_time' => substr((string) $timeslot->start_time, 0, 5),
            'end_time' => substr((string) $timeslot->end_time, 0, 5),
            'total_order' => $timeslot->total_order,
            'display_order' => $timeslot->display_order,
        ];
    }
}
