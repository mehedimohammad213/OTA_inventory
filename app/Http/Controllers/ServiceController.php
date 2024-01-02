<?php

namespace App\Http\Controllers;

use App\Models\Vendor;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Client;
use Illuminate\Support\Facades\Http;

class ServiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Inertia::render('Service/Index');
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $clients=Client::all();
        $vendors=Vendor::all();
        $countryNames = [];
        try {
            $response = Http::get('https://navigatortourism.com:3000/visa/document');
            if ($response->successful()) {
                $data = $response->json();
                $countryList=$data['body'];
                $countryNames = collect($countryList)->unique('country_name')->map(function ($entry) {
                    return ['countryName' => $entry['country_name']];
                })->values()->toArray();
            } else {
                $countryNames=[];
            }
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
        return Inertia::render('Service/Add', ['clients'=>$clients, 'vendors'=> $vendors, 'countryList'=>$countryNames]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        dd($request);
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
        return Inertia::render('Service/Edit', ['id'=> $id]);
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
