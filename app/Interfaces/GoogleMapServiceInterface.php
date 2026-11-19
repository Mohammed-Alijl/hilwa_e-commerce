<?php

namespace App\Interfaces;

interface GoogleMapServiceInterface
{
    /**
     * Geocode a coordinate into location details, or an array with an `error` key.
     */
    public function geocode($latitude, $longitude): array;
}
