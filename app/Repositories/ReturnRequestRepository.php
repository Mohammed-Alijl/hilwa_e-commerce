<?php

namespace App\Repositories;

use App\Enums\ReturnStatus;
use App\Interfaces\ReturnRequestRepositoryInterface;
use App\Models\ReturnRequest;

class ReturnRequestRepository implements ReturnRequestRepositoryInterface
{
    public function pendingCount(): int
    {
        return ReturnRequest::where('status', ReturnStatus::Pending)->count();
    }
}
