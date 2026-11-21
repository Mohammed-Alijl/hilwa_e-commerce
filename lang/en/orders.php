<?php

return [
    'errors' => [
        'invalid_transition' => 'This order status change is not allowed.',
        'not_editable' => 'An order cannot be edited after dispatch or closure.',
        'invalid_customer' => 'The selected account must be a customer.',
        'invalid_driver' => 'The selected account must be a driver.',
        'driver_required' => 'An assigned order must have a driver.',
        'driver_locked' => 'The driver cannot be changed after dispatch or closure.',
        'negative_total' => 'The discount cannot exceed the subtotal and delivery fee.',
        'money_precision' => 'Amounts must have at most two decimal places.',
        'money_overflow' => 'The order amount exceeds the supported limit.',
    ],
];
