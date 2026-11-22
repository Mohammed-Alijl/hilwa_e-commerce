<?php

namespace App\Interfaces;

interface ReturnRequestRepositoryInterface
{
    /** Count return requests still awaiting a decision. */
    public function pendingCount(): int;
}
