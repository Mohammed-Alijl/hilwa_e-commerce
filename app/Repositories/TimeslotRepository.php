<?php

namespace App\Repositories;

use App\Interfaces\TimeslotRepositoryInterface;
use App\Models\Timeslot;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class TimeslotRepository implements TimeslotRepositoryInterface
{
    public function paginate(array $filters): LengthAwarePaginator
    {
        return Timeslot::query()
            ->select('timeslots.*')
            ->leftJoin('days', 'days.id', '=', 'timeslots.day_id')
            ->with('day:id,name,delivery_available')
            ->when($filters['search'] ?? null, function (Builder $query, string $search): void {
                $query->where('days.name', 'like', '%'.$search.'%');
            })
            ->when($filters['day_id'] ?? null, fn (Builder $query, $dayId) => $query->where('timeslots.day_id', $dayId))
            ->orderBy('days.name')
            ->orderBy('timeslots.display_order')
            ->orderBy('timeslots.start_time')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->through(fn (Timeslot $timeslot): array => [
                'id' => $timeslot->id,
                'day_id' => $timeslot->day_id,
                'day_name' => $timeslot->day?->name,
                'start_time' => $timeslot->start_time,
                'end_time' => $timeslot->end_time,
                'total_order' => $timeslot->total_order,
                'display_order' => $timeslot->display_order,
            ]);
    }

    public function find(int $id): Timeslot
    {
        return Timeslot::with('day:id,name,delivery_available')->findOrFail($id);
    }

    public function create(array $data): Timeslot
    {
        return Timeslot::create($data);
    }

    public function update(int $id, array $data): Timeslot
    {
        $timeslot = Timeslot::findOrFail($id);
        $timeslot->update($data);

        return $timeslot;
    }

    public function delete(int $id): bool
    {
        return (bool) Timeslot::findOrFail($id)->delete();
    }
}
