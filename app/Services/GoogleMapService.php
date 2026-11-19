<?php

namespace App\Services;

use App\Interfaces\GoogleMapServiceInterface;
use Illuminate\Support\Facades\Http;

class GoogleMapService implements GoogleMapServiceInterface
{
    public function geocode($latitude, $longitude): array
    {
        $apiKey = env('GOOGLE_MAP_API_KEY');
        $apiUrl = "https://maps.googleapis.com/maps/api/geocode/json?latlng={$latitude},{$longitude}&key={$apiKey}";
        $response = Http::get($apiUrl);
        if ($response->successful()) {
            $data = $response->json();
            if ($data['status'] === 'OK' && count($data['results']) > 0) {
                $addressComponents = $data['results'][0]['address_components'];
                $country = $this->extractAddressComponent($addressComponents, 'country');

                // Validate if the country is Saudi Arabia
                if (strcasecmp($country, 'Saudi Arabia') === 0) {
                    return [
                        'postal_code' => $this->extractAddressComponent($addressComponents, 'postal_code'),
                        'address' => $data['results'][0]['formatted_address'],
                        'district' => $this->extractAddressComponent($addressComponents, 'sublocality_level_1'),
                        'street' => $this->extractAddressComponent($addressComponents, 'route'),
                        'state' => $this->extractAddressComponent($addressComponents, 'administrative_area_level_1'),
                        'city' => $this->extractAddressComponent($addressComponents, 'administrative_area_level_2'),
                    ];
                }

                return ['error' => 'The provided location is not within Saudi Arabia.'];
            }
        }

        return ['error' => 'Location not found'];
    }

    private function extractAddressComponent(array $addressComponents, string $type): string
    {
        foreach ($addressComponents as $component) {
            if (in_array($type, $component['types'])) {
                return $component['long_name'];
            }
        }

        return '';
    }
}
