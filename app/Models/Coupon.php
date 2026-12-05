<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    protected $fillable = [
        'code',
        'product_id',
        'start_date',
        'end_date',
        'discount_type',
        'discount_value',
    ];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
