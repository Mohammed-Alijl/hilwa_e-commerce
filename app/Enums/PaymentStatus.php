<?php

namespace App\Enums;

enum PaymentStatus: string
{
    case Unpaid = 'unpaid';
    case CashOnDelivery = 'cash_on_delivery';
    case OnlinePaid = 'online_paid';
    case Refunded = 'refunded';
}
