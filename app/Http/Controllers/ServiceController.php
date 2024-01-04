<?php

namespace App\Http\Controllers;

use App\Models\Vendor;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Client;
use App\Models\Service;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\DB;

class ServiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $user=Auth::user();
        if ($user->role === 'USER') {
            $services = Service::where('addedBy', Auth::id())->with('client', 'reviewer')->get();
        } else {
            $services = Service::with('client', 'addedBy')->get();
        }
        return Inertia::render('Service/Index',[
            'services'=>$services,
        ]);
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
        try{
            $request->validate([
                'service' => 'required|string',
                'client' => 'required|exists:clients,id',
                'issueDate' => 'required|date',
                'note' => 'nullable|string',
                'totalClientPay' => 'required|numeric',
                'totalProfit' => 'required|numeric',
                'previousDue' => 'required|numeric',
                'paidAmount' => 'required|numeric',
                'paymentMethod' => 'required|string',
                'present' => 'required|numeric',
            ]);
    
            $service = new Service();
            $service->service = $request->input('service');
            $service->client = $request->input('client');
            $service->issueDate = $request->input('issueDate');
            $service->details = json_encode($request->input('details'));
            $service->note = $request->input('note');
            $service->totalClientPay = $request->input('totalClientPay');
            $service->totalVendorPay = $request->input('totalVendorPay');
            $service->totalProfit = $request->input('totalProfit');
            $service->previousDue = $request->input('previousDue');
            $service->paidAmount = $request->input('paidAmount');
            $service->paymentMethod = $request->input('paymentMethod');
            $service->present = $request->input('present');
            $service->addedBy = Auth::id();
            $service->save();

            return redirect()->route('service.index')->with('success', 'Service created successfully');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            return redirect()->route('service.create')->with('errors', $errors);
        }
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
        $type = request('type', 'default');
        if($type!='show' && $type!='edit'){
            // Handle the case where the client with the given ID is not found
            abort(404, 'Vendor not found');
        }
        else{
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
            $service = Service::find($id);
            if (!$service) {
                abort(404, 'Service not found');
            }
            return Inertia::render('Service/Edit', ['service'=> $service, 'clients'=>$clients, 'vendors'=> $vendors, 'countryList'=>$countryNames, 'type'=>$type]);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        try {
            $request->validate([
                'service' => 'required|string',
                'client' => 'required|exists:clients,id',
                'issueDate' => 'required|date',
                'note' => 'nullable|string',
                'totalClientPay' => 'required|numeric',
                'totalProfit' => 'required|numeric',
                'previousDue' => 'required|numeric',
                'paidAmount' => 'required|numeric',
                'paymentMethod' => 'required|string',
                'present' => 'required|numeric',
            ]);
    
            $service = Service::findOrFail($id);
    
            // Update the service attributes
            $service->service = $request->input('service');
            $service->client = $request->input('client');
            $service->issueDate = $request->input('issueDate');
            $service->details = json_encode($request->input('details'));
            $service->note = $request->input('note');
            $service->totalClientPay = $request->input('totalClientPay');
            $service->totalVendorPay = $request->input('totalVendorPay');
            $service->totalProfit = $request->input('totalProfit');
            $service->previousDue = $request->input('previousDue');
            $service->paidAmount = $request->input('paidAmount');
            $service->paymentMethod = $request->input('paymentMethod');
            $service->present = $request->input('present');
    
            // Save the updated service
            $service->save();
    
            return redirect()->route('service.index')->with('success', 'Service updated successfully');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            return redirect()->route('service.edit', ['id' => $id])->with('errors', $errors);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request)
    {
        try {
            // Retrieve the client ID from the request
            $id = $request->input('serviceId');

            // Find the client by ID
            $service = Service::findOrFail($id);

            // Check if the user has permission to delete the client
            // Example: You might want to implement a policy or other authorization logic here

            // Delete the client
            $service->delete();

            // You can also return a success message or redirect as needed
            return redirect()->route('service.index')->with('success', 'Service deleted successfully');
        } catch (\Exception $e) {
            // Handle exceptions or errors, you might want to log them
            return redirect()->route('service.index')->with('error', 'Failed to delete service');
        }
    }

    public function approve(Request $request)
    {
        try {
            // Retrieve the client ID from the request
            $id = $request->input('serviceId');

            // Find the client by ID
            $service = Service::findOrFail($id);

            $service->status='APPROVED';
            $service->reviewedBy=Auth::id();
            $service->save();

            // You can also return a success message or redirect as needed
            return redirect()->route('service.index')->with('success', 'Service approved successfully');
        } catch (\Exception $e) {
            // Handle exceptions or errors, you might want to log them
            return redirect()->route('service.index')->with('error', 'Failed to approve service');
        }
    }

    public function reject(Request $request)
    {
        try {
            // Retrieve the client ID from the request
            $id = $request->input('serviceId');
            
            // Find the client by ID
            $service = Service::findOrFail($id);

            $service->status='REJECTED';
            $service->reviewedBy=Auth::id();
            $service->save();

            // You can also return a success message or redirect as needed
            return redirect()->route('service.index')->with('success', 'Service rejected successfully');
        } catch (\Exception $e) {
            // Handle exceptions or errors, you might want to log them
            return redirect()->route('service.index')->with('error', 'Failed to reject service');
        }
    }
}
