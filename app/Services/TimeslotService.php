<?php

namespace App\Services;

use App\Interfaces\DayRepositoryInterface;
use App\Interfaces\TimeslotRepositoryInterface;
use App\Models\Timeslot;
use Illuminate\Support\Collection;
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

    public function days(): Collection
    {
        try {
            return $this->days->list();
        } catch (Throwable $e) {
            Log::error('Timeslot days lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function editData(int $dayId): array
    {
        try {
            return ['day' => $this->days->find($dayId), 'days' => $this->days->list()];
        } catch (Throwable $e) {
            Log::error('Timeslot edit lookup failed', ['error' => $e->getMessage(), 'day_id' => $dayId]);
            throw $e;
        }
    }

    public function create(array $data): Timeslot
    {
        try {
            return DB::transaction(function () use ($data) {
                $timeslot = $this->timeslots->create($data);
                $this->days->update($data['day_id'], ['delivery_available' => 1]);

                return $timeslot;
            });
        } catch (Throwable $e) {
            Log::error('Timeslot creation failed', ['error' => $e->getMessage(), 'day_id' => $data['day_id']]);
            throw $e;
        }
    }

    public function update(array $data): void
    {
        try {
            DB::transaction(function () use ($data) {
                foreach ($data['start_time'] as $index => $startTime) {
                    $this->timeslots->update($data['timeslot_id'][$index], [
                        'start_time' => $startTime,
                        'end_time' => $data['end_time'][$index],
                        'total_order' => $data['total_order'][$index],
                        'display_order' => $data['display_order'][$index],
                    ]);
                }
            });
        } catch (Throwable $e) {
            Log::error('Timeslot update failed', ['error' => $e->getMessage(), 'timeslot_ids' => $data['timeslot_id']]);
            throw $e;
        }
    }
}
