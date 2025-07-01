<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\Transaction;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use App\Models\Service;

class InvoiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */


    // public function index(Request $request)
    // {
    //     $query = Invoice::query();

    //     // Apply search filter
    //     if ($request->has('searchKeyword') && $request->searchKeyword) {
    //         $query->where('name', 'like', '%' . $request->searchKeyword . '%');
    //     }

    //     $invoicesData = $query
    //         ->select('id', 'invoice_no', 'name', 'service_type', 'total')
    //         ->orderBy('id', 'desc')
    //         ->paginate(50)
    //         ->withQueryString();

    //     return Inertia::render('Invoice/Index', [
    //         'invoices' => $invoicesData,
    //         'searchKeyword' => $request->searchKeyword,
    //     ]);
    // }
    public function index(Request $request)
    {
        $query = Invoice::with(['services.client', 'services.vendor']); // eager load related data

        if ($request->has('searchKeyword') && $request->searchKeyword) {
            $query->where('name', 'like', '%' . $request->searchKeyword . '%');
        }

        $invoicesData = $query
            ->orderBy('id', 'desc')
            ->paginate(50)
            ->withQueryString();

        return Inertia::render('Invoice/Index', [
            'invoices' => $invoicesData,
            'searchKeyword' => $request->searchKeyword,
        ]);
    }


    /**
     * Show the form for creating a new resource.
     */
    // public function create()
    // {
    //     return Inertia::render('Invoice/Add');
    // }
 public function create(Request $request)
{
    $user = Auth::user();

    $servicesQuery = Service::query()
        ->with(['client', 'vendor']) // eager load relations
        ->whereNull('invoice_id') // only untagged
        ->orderBy('id', 'desc');

    // Filter by user role
    if (in_array($user->role, ['USER', 'AGENT'])) {
        $servicesQuery->where(function ($q) use ($user) {
            $q->where('addedBy', $user->id)
              ->orWhere('assigned_to', $user->id);
        });
    }

    // 🔍 Apply search filter
    if ($request->filled('searchKeyword')) {
        $kw = $request->searchKeyword;
        $servicesQuery->where(function ($query) use ($kw) {
            $query->where('id', 'like', "%{$kw}%")
                  ->orWhereHas('client', fn($q) => $q->where('name', 'like', "%{$kw}%"))
                  ->orWhereHas('vendor', fn($q) => $q->where('name', 'like', "%{$kw}%"))
                  ->orWhere('customerName', 'like', "%{$kw}%")
                  ->orWhere('passportNo', 'like', "%{$kw}%")
                  ->orWhere('mobileNo', 'like', "%{$kw}%");
        });
    }

    // 🧩 Apply dropdown filter (service type)
    if ($request->filled('filteredService') && $request->filteredService !== 'All') {
        $servicesQuery->where('service', $request->filteredService);
    }

    // 📦 Paginate after filters
    $services = $servicesQuery
        ->paginate(50)
        ->withQueryString(); // preserves query on page change

    return Inertia::render('Invoice/Add', [
        'services' => $services,
        'searchKeyword' => $request->searchKeyword,
        'filteredService' => $request->filteredService ?? 'All',
    ]);
}



    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'invoice_no'   => 'required|string|max:255|unique:invoices,invoice_no',
            'name'         => 'required|string|max:255',
            'service_type' => 'required|string|max:100',
            'total'        => 'required|numeric|min:0',
        ]);

        try {
            Invoice::create($validated);

            return redirect()->route('invoice.index')
                ->with('success', 'Invoice created successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withErrors(['error' => 'Failed to create invoice.'])
                ->withInput();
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
    public function edit($id)
    {
        $invoice = Invoice::findOrFail($id);
        return Inertia::render('Invoice/Edit', [
            'invoice' => $invoice,
        ]);
    }



    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $invoice = Invoice::findOrFail($id);

        $request->validate([
            'invoice_no'         => 'required|string|max:255',
            'name'         => 'required|string|max:255',
            'service_type' => 'required|string|max:255',
            'total'        => 'required|numeric',
        ]);

        $invoice->update($request->only('invoice_no', 'name', 'service_type', 'total'));

        return redirect()->route('invoice.index')
            ->with('success', 'Invoice updated successfully!');
    }


    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request)
    {
        try {
            $id = $request->input('invoiceId');

            $invoice = Invoice::findOrFail($id);

            $invoice->forceDelete();

            return redirect()->route('invoice.index')->with('success', 'Invoice deleted successfully');
        } catch (\Exception $e) {
            return redirect()->route('invoice.index')->with('error', 'Failed to delete invoice');
        }
    }
}
