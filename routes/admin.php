<?php

use App\Http\Controllers\Dashboard\AdminController;
use App\Http\Controllers\Dashboard\AttributeController;
use App\Http\Controllers\Dashboard\AttributeValueController;
use App\Http\Controllers\Dashboard\CategoryController;
use App\Http\Controllers\Dashboard\CityController;
use App\Http\Controllers\Dashboard\CouponController;
use App\Http\Controllers\Dashboard\CustomerAddressController;
use App\Http\Controllers\Dashboard\CustomerController;
use App\Http\Controllers\Dashboard\DriverController;
use App\Http\Controllers\Dashboard\FeaturedProductController;
use App\Http\Controllers\Dashboard\OrderController;
use App\Http\Controllers\Dashboard\ProductController;
use App\Http\Controllers\Dashboard\ReportsController;
use App\Http\Controllers\Dashboard\ReturnRequestController;
use App\Http\Controllers\Dashboard\RoleController;
use App\Http\Controllers\Dashboard\SettingController;
use App\Http\Controllers\Dashboard\StateController;
use App\Http\Controllers\Dashboard\StoreController;
use App\Http\Controllers\Dashboard\TimeslotController;
use App\Http\Controllers\Dashboard\UnitController;
use App\Http\Controllers\Dashboard\ZoneController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Admin Routes
|--------------------------------------------------------------------------
|
| Here is where you can register admin routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "web" middleware group. Make something great!
|
*/

Route::prefix('admin')->group(function () {
    Route::middleware(['auth:admin'])->group(function () {
        Route::resource('users', AdminController::class)->except(['show']);

        Route::resources([
            'customers' => CustomerController::class,
            'roles' => RoleController::class,
            'settings' => SettingController::class,
            'cities' => CityController::class,
            'zones' => ZoneController::class,
            'drivers' => DriverController::class,
            'timeslots' => TimeslotController::class,
            'units' => UnitController::class,
            'stores' => StoreController::class,
            'attributes' => AttributeController::class,
            'values' => AttributeValueController::class,
            'categories' => CategoryController::class,
            'coupons' => CouponController::class,
            'products' => ProductController::class,
            'return-requests' => ReturnRequestController::class,
        ]);

        Route::resource('featured-products', FeaturedProductController::class)
            ->except(['show']);

        Route::resource('addresses', CustomerAddressController::class)
            ->only(['index', 'show', 'destroy'])
            ->whereNumber('address');
        Route::resource('orders', OrderController::class)->except(['destroy']);
        Route::put('orders/{order}/driver', [OrderController::class, 'updateDriver'])->name('orders.driver.update');
        Route::post('orders/{order}/status', [OrderController::class, 'updateStatus'])->name('orders.status.update');
        Route::post('orders/{order}/cancel', [OrderController::class, 'cancel'])->name('orders.cancel');

        Route::get('/', [\App\Http\Controllers\Dashboard\DashboardController::class, 'index'])
            ->middleware('permission:view_dashboard')
            ->name('dashboard');

        Route::get('reports', [ReportsController::class, 'index'])
            ->middleware('permission:view_report')
            ->name('reports.index');

        if (app()->environment(['local', 'testing'])) {
            Route::get('preview', fn () => Inertia::render('Dashboard/Preview', ['message' => 'Inertia is wired up.']))->name('dashboard.preview');
        }

        //==========================================
        //==AJAX====================================
        //==========================================
        Route::get('state-cities/{id}', [StateController::class, 'getStateCities']);
        Route::get('city-lookup', [CityController::class, 'lookup'])->name('cities.lookup');
        Route::get('city-zones/{id}', [CityController::class, 'getCityZones']);
        Route::get('attribute-values/{id}', [AttributeController::class, 'getAttributeValues']);
        Route::get('unit-languages/{langId}/{unitId}', [UnitController::class, 'getUnitLanguages'])->name('unit-languages');
        Route::get('store-languages/{langId}/{storeId}', [StoreController::class, 'getStoreLanguages']);
        Route::get('category-languages/{langId}/{categoryId}', [CategoryController::class, 'getCategoryLanguages']);
        Route::get('attribute-languages/{langId}/{storeId}', [AttributeController::class, 'getAttributeLanguages']);
        Route::post('/zip-codes', [SettingController::class, 'addZipCode'])->name('zip-codes.store');
        Route::put('/static-settings', [SettingController::class, 'staticSetting'])->name('staticSetting.update');
        Route::get('/lookup-location', [CustomerController::class, 'lookupLocation'])->name('location');
        Route::post('/check-email', [AdminController::class, 'checkEmail']);
        Route::post('/check-mobile', [AdminController::class, 'checkMobile']);
        Route::post('/check-code', [AdminController::class, 'checkCode']);

        Route::get('categories/create/child/category/{id}', [CategoryController::class, 'createChild'])->name('categories.child.create');
    });

    require __DIR__.'/admin_auth.php';
});
