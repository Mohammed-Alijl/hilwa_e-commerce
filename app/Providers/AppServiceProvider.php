<?php

namespace App\Providers;

use App\Interfaces\ImageServiceInterface;
use App\Interfaces\UnitRepositoryInterface;
use App\Repositories\UnitRepository;
use App\Services\ImageService;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(ImageServiceInterface::class, ImageService::class);
        $this->app->bind(UnitRepositoryInterface::class, UnitRepository::class);
        $this->app->bind(\App\Interfaces\StateRepositoryInterface::class, \App\Repositories\StateRepository::class);
        $this->app->bind(\App\Interfaces\CityRepositoryInterface::class, \App\Repositories\CityRepository::class);
        $this->app->bind(\App\Interfaces\ZoneRepositoryInterface::class, \App\Repositories\ZoneRepository::class);
        $this->app->bind(\App\Interfaces\TimeslotRepositoryInterface::class, \App\Repositories\TimeslotRepository::class);
        $this->app->bind(\App\Interfaces\DayRepositoryInterface::class, \App\Repositories\DayRepository::class);
        $this->app->bind(\App\Interfaces\AttributeRepositoryInterface::class, \App\Repositories\AttributeRepository::class);
        $this->app->bind(\App\Interfaces\LanguageRepositoryInterface::class, \App\Repositories\LanguageRepository::class);
        $this->app->bind(\App\Interfaces\AttributeValueRepositoryInterface::class, \App\Repositories\AttributeValueRepository::class);
        $this->app->bind(\App\Interfaces\StoreRepositoryInterface::class, \App\Repositories\StoreRepository::class);
        $this->app->bind(\App\Interfaces\CategoryRepositoryInterface::class, \App\Repositories\CategoryRepository::class);
        $this->app->bind(\App\Interfaces\RoleRepositoryInterface::class, \App\Repositories\RoleRepository::class);
        $this->app->bind(\App\Interfaces\PermissionRepositoryInterface::class, \App\Repositories\PermissionRepository::class);
        $this->app->bind(\App\Interfaces\AdminRepositoryInterface::class, \App\Repositories\AdminRepository::class);
        $this->app->bind(\App\Interfaces\DriverRepositoryInterface::class, \App\Repositories\DriverRepository::class);
        $this->app->bind(\App\Interfaces\SettingRepositoryInterface::class, \App\Repositories\SettingRepository::class);
        $this->app->bind(\App\Interfaces\ZipCodeRepositoryInterface::class, \App\Repositories\ZipCodeRepository::class);
        $this->app->bind(\App\Interfaces\StaticSettingRepositoryInterface::class, \App\Repositories\StaticSettingRepository::class);
        $this->app->bind(\App\Interfaces\CustomerRepositoryInterface::class, \App\Repositories\CustomerRepository::class);
        $this->app->bind(\App\Interfaces\CustomerAddressRepositoryInterface::class, \App\Repositories\CustomerAddressRepository::class);
        $this->app->bind(\App\Interfaces\AddressTypeRepositoryInterface::class, \App\Repositories\AddressTypeRepository::class);
        $this->app->bind(\App\Interfaces\CountryRepositoryInterface::class, \App\Repositories\CountryRepository::class);
        $this->app->bind(\App\Interfaces\GoogleMapServiceInterface::class, \App\Services\GoogleMapService::class);
        $this->app->bind(\App\Interfaces\ProductRepositoryInterface::class, \App\Repositories\ProductRepository::class);
        $this->app->bind(\App\Interfaces\OrderRepositoryInterface::class, \App\Repositories\OrderRepository::class);
        $this->app->bind(\App\Interfaces\DashboardRepositoryInterface::class, \App\Repositories\DashboardRepository::class);
        $this->app->bind(\App\Interfaces\ReportRepositoryInterface::class, \App\Repositories\ReportRepository::class);
        $this->app->bind(\App\Interfaces\CouponRepositoryInterface::class, \App\Repositories\CouponRepository::class);
        $this->app->bind(\App\Interfaces\FeaturedProductRepositoryInterface::class, \App\Repositories\FeaturedProductRepository::class);
        $this->app->bind(\App\Interfaces\ReturnRequestRepositoryInterface::class, \App\Repositories\ReturnRequestRepository::class);
        $this->app->bind(\App\Interfaces\ReturnRequestRepositoryInterface::class, \App\Repositories\ReturnRequestRepository::class);
        $this->app->bind(\App\Interfaces\OrderItemRepositoryInterface::class, \App\Repositories\OrderItemRepository::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
