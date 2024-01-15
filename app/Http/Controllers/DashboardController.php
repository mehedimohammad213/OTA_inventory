<?php

namespace App\Http\Controllers;
use Inertia\Inertia;
use App\Models\Client;
use App\Models\Vendor;
use App\Models\Service;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $totalClientCount = Client::count();
        $totalVendorCount = Vendor::count();
        $totalProfit = Service::selectRaw('SUM(sale) - SUM(cost) AS profit')->first()->profit;

        return Inertia::render('Dashboard', ['totalClient'=>$totalClientCount,'totalVendor'=>$totalVendorCount, 'totalProfit'=>$totalProfit]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
