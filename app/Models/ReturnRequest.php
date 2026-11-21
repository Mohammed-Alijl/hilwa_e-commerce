<?php

namespace App\Models;

use App\Enums\ReturnStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReturnRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'reason',
        'status',
        'requested_at',
        'resolved_at',
    ];

    protected $casts = [
        'status' => ReturnStatus::class,
        'requested_at' => 'immutable_datetime',
        'resolved_at' => 'immutable_datetime',
    ];

    //=======================================================
    //==================RELATIONSHIPS========================
    //=======================================================
    public function order()
    {
        return $this->belongsTo(Order::class);
    }
}
