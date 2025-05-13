<?php

namespace App\Http\Controllers;

use App\Models\Vendor;
use App\Models\Transaction;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class VendorController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // $vendorsData = $vendors->map(function ($vendor) {
        //     $totalDebit = $vendor->transactions->sum('debitAmount');
        //     $totalCredit = $vendor->transactions->sum('creditAmount');
        //     $balance = $totalDebit - $totalCredit;

        //     return [
        //         'id' => $vendor->id,
        //         'name' => $vendor->name,
        //         'category' => $vendor->category,
        //         'debit' => $totalDebit,
        //         'credit' => $totalCredit,
        //         'balance' => $vendor->balance+$balance,
        //     ];
        // });

        // $vendorsData = Vendor::select('vendors.id', 'vendors.name as name', 'vendors.category')
        //     ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
        //     ->groupBy('vendors.id', 'vendors.name', 'vendors.category')
        //     ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
        //     ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
        //     ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
        //     ->paginate(50);
        $query = Vendor::select('vendors.id', 'vendors.name as name', 'vendors.category')
        ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
        ->groupBy('vendors.id', 'vendors.name', 'vendors.category')
        ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
        ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
        ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance');

    // ✅ Apply search BEFORE pagination
    if ($request->has('searchKeyword') && $request->searchKeyword) {
        $query->where('vendors.name', 'like', '%' . $request->searchKeyword . '%');
    }

    $vendorsData = $query->paginate(50);

    return Inertia::render('Vendor/Index', [
        'vendors' => $vendorsData,
        'searchKeyword' => $request->searchKeyword, // so frontend can retain it
    ]);
    
        // return Inertia::render('Vendor/Index', [
        //     'vendors' => $vendorsData,
        // ]);
        
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Vendor/Add');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            $request->validate([
                'name' => 'required',
                'balance' => 'required',
                'category' => 'required',

            ]);

            $vendor = new Vendor();
            $vendor->name = $request->input('name');
            $vendor->balance = $request->input('balance');
            $vendor->contactPerson = json_encode($request->input('contactPerson'));
            $vendor->address = $request->input('address');
            $vendor->category = $request->input('category');
            $vendor->addedBy = Auth::id();
            $vendor->save();

            return redirect()->route('vendor.index')->with('success', 'Vendor created successfully');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            return redirect()->route('vendor.add')->with('errors', $errors);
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
        $vendor = Vendor::find($id);
        if (!$vendor) {
            // Handle the case where the client with the given ID is not found
            abort(404, 'Vendor not found');
        }

        return Inertia::Render('Vendor/Edit', ['vendor' => $vendor]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        try {
            $request->validate([
                'name' => 'required',
                'balance' => 'required',
                'category' => 'required',

            ]);

            $vendor = Vendor::find($id);

            if (!$vendor) {
                return response()->json(['error' => 'Vendor not found'], 404);
            }

            $vendor->name = $request->input('name');
            $vendor->balance = $request->input('balance');
            $vendor->contactPerson = json_encode($request->input('contactPerson'));
            $vendor->address = $request->input('address');
            $vendor->category = $request->input('category');

            $vendor->save();

            return redirect()->route('vendor.index')->with('success', 'Vendor updated successfully');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            return redirect()->route('vendor.edit', ['id' => $id])->with('errors', $errors);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request)
    { {
            try {
                // Retrieve the client ID from the request
                $id = $request->input('vendorId');

                // Find the client by ID
                $vendor = Vendor::findOrFail($id);

                // Check if the user has permission to delete the client
                // Example: You might want to implement a policy or other authorization logic here

                // Delete the client
                $vendor->delete();

                // You can also return a success message or redirect as needed
                return redirect()->route('vendor.index')->with('success', 'Vendor deleted successfully');
            } catch (\Exception $e) {
                // Handle exceptions or errors, you might want to log them
                return redirect()->route('vendor.index')->with('error', 'Failed to delete vendor');
            }
        }
    }

    public function statement(string $id)
    {
        $transactions = Transaction::where('vendor', $id)->with('service', 'service')
            ->paginate(50);
        if (!$transactions) {
            abort(404, 'Transactions not found');
        }

        return Inertia::Render('Vendor/Statement', ['statements' => $transactions, 'vendorId' => $id,]);
    }
}
