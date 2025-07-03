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
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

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
    // public function index(Request $request)
    // {
    //     $query = Invoice::with(['services.client', 'services.vendor']); // eager load related data

    //     if ($request->has('searchKeyword') && $request->searchKeyword) {
    //         $query->where('name', 'like', '%' . $request->searchKeyword . '%');
    //     }

    //     $invoicesData = $query
    //         ->orderBy('id', 'desc')
    //         ->paginate(50)
    //         ->withQueryString();

    //     return Inertia::render('Invoice/Index', [
    //         'invoices' => $invoicesData,
    //         'searchKeyword' => $request->searchKeyword,
    //     ]);
    // }



    // public function index(Request $request)
    // {
    //     $query = Invoice::with([
    //         'services.client',
    //         'services.vendor',
    //         'services.addedBy' // ✅ Eager load addedBy (for added_by.name)
    //     ]);

    //     if ($request->has('searchKeyword') && $request->searchKeyword) {
    //         $query->where('name', 'like', '%' . $request->searchKeyword . '%');
    //     }

    //     $invoicesData = $query
    //         ->orderBy('id', 'desc')
    //         ->paginate(50)
    //         ->withQueryString();

    //     // ✅ Fetch all transactions once
    //     $transactions = DB::table('transactions')
    //         ->select('creditAmount', 'debitAmount', 'tagged_services', 'client', 'vendor')
    //         ->orderBy('id', 'desc')
    //         ->get();

    //     // ✅ Inject payment status into each service
    //     $invoicesData->getCollection()->transform(function ($invoice) use ($transactions) {
    //         $invoice->services->transform(function ($service) use ($transactions) {
    //             // 💵 Client-side payment status
    //             // $clientTx = $transactions->first(function ($tx) use ($service) {
    //             //     if ($tx->tagged_services) {
    //             //         $tagged = json_decode($tx->tagged_services, true);
    //             //         return is_array($tagged) &&
    //             //             in_array($service->id, $tagged) &&
    //             //             $tx->client == $service->client;
    //             //     }
    //             //     return false;
    //             // });

    //             // $credit = $clientTx->creditAmount ?? 0;

    //             // $service->payment_status = $credit >= $service->sale
    //             //     ? 'Paid'
    //             //     : ($credit > 0 ? 'Partial Paid' : 'Not Paid');
    //             // $service->payment_amount = $credit;
    //             // // 💰 Vendor-side payment status
    //             // $vendorTx = $transactions->first(function ($tx) use ($service) {
    //             //     if ($tx->tagged_services) {
    //             //         $tagged = json_decode($tx->tagged_services, true);
    //             //         return is_array($tagged) &&
    //             //             in_array($service->id, $tagged) &&
    //             //             $tx->vendor == $service->vendor;
    //             //     }
    //             //     return false;
    //             // });

    //             // $debit = $vendorTx->debitAmount ?? 0;

    //             // $service->payment_status_vendor = $debit >= $service->sale
    //             //     ? 'Paid'
    //             //     : ($debit > 0 ? 'Partial Paid' : 'Not Paid');
    //             // $service->payment_amount_vendor = $debit; // ✅ Add this
    //             $clientTxs = $transactions->filter(function ($tx) use ($service) {
    //                 if ($tx->tagged_services) {
    //                     $tagged = json_decode($tx->tagged_services, true);
    //                     return is_array($tagged) &&
    //                         in_array($service->id, $tagged) &&
    //                         $tx->client == $service->client;
    //                 }
    //                 return false;
    //             });

    //             $credit = $clientTxs->sum('creditAmount'); // 🔁 Sum all matching credit amounts
    //             $service->payment_status = $credit >= $service->sale
    //                 ? 'Paid'
    //                 : ($credit > 0 ? 'Partial Paid' : 'Not Paid');
    //             $service->payment_amount = $credit;

    //             // Vendor side
    //             $vendorTxs = $transactions->filter(function ($tx) use ($service) {
    //                 if ($tx->tagged_services) {
    //                     $tagged = json_decode($tx->tagged_services, true);
    //                     return is_array($tagged) &&
    //                         in_array($service->id, $tagged) &&
    //                         $tx->vendor == $service->vendor;
    //                 }
    //                 return false;
    //             });

    //             $debit = $vendorTxs->sum('debitAmount'); // 🔁 Sum all matching debit amounts
    //             $service->payment_status_vendor = $debit >= $service->sale
    //                 ? 'Paid'
    //                 : ($debit > 0 ? 'Partial Paid' : 'Not Paid');
    //             $service->payment_amount_vendor = $debit;
    //             return $service;
    //         });

    //         return $invoice;
    //     });

    //     return Inertia::render('Invoice/Index', [
    //         'invoices' => $invoicesData,
    //         'searchKeyword' => $request->searchKeyword,
    //     ]);
    // }
    public function index(Request $request)
    {
        $query = Invoice::with([
            'services.client',
            'services.vendor',
            'services.addedBy'
        ]);

        if ($request->has('searchKeyword') && $request->searchKeyword) {
            $query->where('name', 'like', '%' . $request->searchKeyword . '%');
        }

        $invoicesData = $query
            ->orderBy('id', 'desc')
            ->paginate(50)
            ->withQueryString();

        $transactions = DB::table('transactions')
            ->select('creditAmount', 'debitAmount', 'tagged_services', 'client', 'vendor')
            ->orderBy('id', 'desc')
            ->get();

        $invoicesData->getCollection()->transform(function ($invoice) use ($transactions) {
            $invoice->services->transform(function ($service) use ($transactions) {
                // Client transactions
                $clientTxs = $transactions->filter(function ($tx) use ($service) {
                    if ($tx->tagged_services) {
                        $tagged = json_decode($tx->tagged_services, true);
                        return is_array($tagged)
                            && in_array($service->id, $tagged)
                            && $tx->client == $service->client;
                    }
                    return false;
                });

                $credit = $clientTxs->sum('creditAmount');

                $service->payment_status = $credit >= $service->sale
                    ? 'Paid'
                    : ($credit > 0 ? 'Partial Paid' : 'Not Paid');
                $service->payment_amount = $credit;

                // Vendor transactions
                $vendorTxs = $transactions->filter(function ($tx) use ($service) {
                    if ($tx->tagged_services) {
                        $tagged = json_decode($tx->tagged_services, true);
                        return is_array($tagged)
                            && in_array($service->id, $tagged)
                            && $tx->vendor == $service->vendor;
                    }
                    return false;
                });

                $debit = $vendorTxs->sum('debitAmount');

                $service->payment_status_vendor = $debit >= $service->sale
                    ? 'Paid'
                    : ($debit > 0 ? 'Partial Paid' : 'Not Paid');
                $service->payment_amount_vendor = $debit;

                return $service;
            });

            return $invoice;
        });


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
    // public function create(Request $request)
    // {
    //     $user = Auth::user();

    //     $servicesQuery = Service::query()
    //         ->with(['client', 'vendor']) // eager load relations
    //         ->whereNull('invoice_id') // only untagged
    //         ->orderBy('id', 'desc');

    //     // Filter by user role
    //     if (in_array($user->role, ['USER', 'AGENT'])) {
    //         $servicesQuery->where(function ($q) use ($user) {
    //             $q->where('addedBy', $user->id)
    //                 ->orWhere('assigned_to', $user->id);
    //         });
    //     }

    //     // 🔍 Apply search filter
    //     if ($request->filled('searchKeyword')) {
    //         $kw = $request->searchKeyword;
    //         $servicesQuery->where(function ($query) use ($kw) {
    //             $query->where('id', 'like', "%{$kw}%")
    //                 ->orWhereHas('client', fn($q) => $q->where('name', 'like', "%{$kw}%"))
    //                 ->orWhereHas('vendor', fn($q) => $q->where('name', 'like', "%{$kw}%"))
    //                 ->orWhere('customerName', 'like', "%{$kw}%")
    //                 ->orWhere('passportNo', 'like', "%{$kw}%")
    //                 ->orWhere('mobileNo', 'like', "%{$kw}%");
    //         });
    //     }

    //     // 🧩 Apply dropdown filter (service type)
    //     if ($request->filled('filteredService') && $request->filteredService !== 'All') {
    //         $servicesQuery->where('service', $request->filteredService);
    //     }

    //     // 📦 Paginate after filters
    //     $services = $servicesQuery
    //         ->paginate(50)
    //         ->withQueryString(); // preserves query on page change

    //     return Inertia::render('Invoice/Add', [
    //         'services' => $services,
    //         'searchKeyword' => $request->searchKeyword,
    //         'filteredService' => $request->filteredService ?? 'All',
    //     ]);
    // }
    public function create(Request $request)
    {
        $user = Auth::user();

        // 🔍 Start query with relationships
        $servicesQuery = Service::query()
            ->with(['client', 'vendor', 'addedBy']) // ✅ addedBy is required
            ->whereNull('invoice_id') // Only services not attached to invoice
            ->orderBy('id', 'desc');

        // Filter by user role
        if (in_array($user->role, ['USER', 'AGENT'])) {
            $servicesQuery->where(function ($q) use ($user) {
                $q->where('addedBy', $user->id)
                    ->orWhere('assigned_to', $user->id);
            });
        }

        // 🔍 Keyword search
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

        // 🧩 Filter by service type
        if ($request->filled('filteredService') && $request->filteredService !== 'All') {
            $servicesQuery->where('service', $request->filteredService);
        }

        // 🧾 Get paginated data
        $services = $servicesQuery
            ->paginate(50)
            ->withQueryString();

        // 💳 Transactions to calculate payment status
        $transactions = DB::table('transactions')
            ->select('creditAmount', 'debitAmount', 'tagged_services', 'client', 'vendor')
            ->orderBy('id', 'desc')
            ->get();

        // 🧠 Transform each service with payment status and added_by
        $services->getCollection()->transform(function ($service) use ($transactions) {
            // 💰 Client-side payment
            $clientTx = $transactions->first(function ($tx) use ($service) {
                if ($tx->tagged_services) {
                    $tagged = json_decode($tx->tagged_services, true);
                    return is_array($tagged) &&
                        in_array($service->id, $tagged) &&
                        $tx->client == $service->client;
                }
                return false;
            });

            $credit = $clientTx->creditAmount ?? 0;

            $service->payment_status = $credit >= $service->sale
                ? 'Paid'
                : ($credit > 0 ? 'Partial Paid' : 'Not Paid');
            $service->payment_amount = $credit; // ✅ Add this
            // 💵 Vendor-side payment
            $vendorTx = $transactions->first(function ($tx) use ($service) {
                if ($tx->tagged_services) {
                    $tagged = json_decode($tx->tagged_services, true);
                    return is_array($tagged) &&
                        in_array($service->id, $tagged) &&
                        $tx->vendor == $service->vendor;
                }
                return false;
            });

            $debit = $vendorTx->debitAmount ?? 0;

            $service->payment_status_vendor = $debit >= $service->sale
                ? 'Paid'
                : ($debit > 0 ? 'Partial Paid' : 'Not Paid');
            $service->payment_amount_vendor = $debit; // ✅ Add this
            return $service;
        });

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
    // public function edit($id)
    // {
    //     $invoice = Invoice::findOrFail($id);
    //     return Inertia::render('Invoice/Edit', [
    //         'invoice' => $invoice,
    //     ]);
    // }

    // public function edit(Request $request, $id)
    // {
    //     $user = Auth::user();

    //     $invoice = Invoice::with('services')->findOrFail($id);

    //     $servicesQuery = Service::query()
    //         ->with(['client', 'vendor']) // eager load relations
    //         ->whereNull('invoice_id') // only untagged
    //         ->orderBy('id', 'desc');

    //     // Filter by user role
    //     if (in_array($user->role, ['USER', 'AGENT'])) {
    //         $servicesQuery->where(function ($q) use ($user) {
    //             $q->where('addedBy', $user->id)
    //                 ->orWhere('assigned_to', $user->id);
    //         });
    //     }

    //     // 🔍 Apply search filter
    //     if ($request->filled('searchKeyword')) {
    //         $kw = $request->searchKeyword;
    //         $servicesQuery->where(function ($query) use ($kw) {
    //             $query->where('id', 'like', "%{$kw}%")
    //                 ->orWhereHas('client', fn($q) => $q->where('name', 'like', "%{$kw}%"))
    //                 ->orWhereHas('vendor', fn($q) => $q->where('name', 'like', "%{$kw}%"))
    //                 ->orWhere('customerName', 'like', "%{$kw}%")
    //                 ->orWhere('passportNo', 'like', "%{$kw}%")
    //                 ->orWhere('mobileNo', 'like', "%{$kw}%");
    //         });
    //     }

    //     // 🧩 Apply dropdown filter (service type)
    //     if ($request->filled('filteredService') && $request->filteredService !== 'All') {
    //         $servicesQuery->where('service', $request->filteredService);
    //     }

    //     // 📦 Paginate after filters
    //     $services = $servicesQuery
    //         ->paginate(50)
    //         ->withQueryString();

    //     return Inertia::render('Invoice/Edit', [
    //         'invoice' => $invoice,
    //         'services' => $services,
    //         'searchKeyword' => $request->searchKeyword,
    //         'filteredService' => $request->filteredService ?? 'All',
    //     ]);
    // }

    public function edit(Request $request, $id)
    {
        $user = Auth::user();

        // 🧾 Get invoice with services and addedBy for those services
        $invoice = Invoice::with(['services.client', 'services.vendor', 'services.addedBy'])->findOrFail($id);

        // 🔍 Build query for available services not linked to any invoice
        $servicesQuery = Service::query()
            ->with(['client', 'vendor', 'addedBy']) // ✅ addedBy needed
            ->whereNull('invoice_id')
            ->orderBy('id', 'desc');

        // Filter by user role
        if (in_array($user->role, ['USER', 'AGENT'])) {
            $servicesQuery->where(function ($q) use ($user) {
                $q->where('addedBy', $user->id)
                    ->orWhere('assigned_to', $user->id);
            });
        }

        // 🔍 Search filter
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

        // 🧩 Dropdown filter
        if ($request->filled('filteredService') && $request->filteredService !== 'All') {
            $servicesQuery->where('service', $request->filteredService);
        }

        $services = $servicesQuery->paginate(50)->withQueryString();

        // 💳 Load all transactions to use in payment status calculation
        $transactions = DB::table('transactions')
            ->select('creditAmount', 'debitAmount', 'tagged_services', 'client', 'vendor')
            ->orderBy('id', 'desc')
            ->get();

        // ✅ Add payment status to each invoice service
        $invoice->services->transform(function ($service) use ($transactions) {
            // Client-side
            $clientTx = $transactions->first(function ($tx) use ($service) {
                $tagged = json_decode($tx->tagged_services ?? '[]', true);
                return in_array($service->id, $tagged ?? []) && $tx->client == $service->client;
            });

            $credit = $clientTx->creditAmount ?? 0;
            $service->payment_status = $credit >= $service->sale
                ? 'Paid'
                : ($credit > 0 ? 'Partial Paid' : 'Not Paid');
            $service->payment_amount = $credit; // ✅ Add this
            // Vendor-side
            $vendorTx = $transactions->first(function ($tx) use ($service) {
                $tagged = json_decode($tx->tagged_services ?? '[]', true);
                return in_array($service->id, $tagged ?? []) && $tx->vendor == $service->vendor;
            });

            $debit = $vendorTx->debitAmount ?? 0;
            $service->payment_status_vendor = $debit >= $service->sale
                ? 'Paid'
                : ($debit > 0 ? 'Partial Paid' : 'Not Paid');
            $service->payment_amount_vendor = $debit; // ✅ Add this
            return $service;
        });

        // ✅ Add payment status to available services
        $services->getCollection()->transform(function ($service) use ($transactions) {
            // Client-side
            $clientTx = $transactions->first(function ($tx) use ($service) {
                $tagged = json_decode($tx->tagged_services ?? '[]', true);
                return in_array($service->id, $tagged ?? []) && $tx->client == $service->client;
            });

            $credit = $clientTx->creditAmount ?? 0;
            $service->payment_status = $credit >= $service->sale
                ? 'Paid'
                : ($credit > 0 ? 'Partial Paid' : 'Not Paid');

            // Vendor-side
            $vendorTx = $transactions->first(function ($tx) use ($service) {
                $tagged = json_decode($tx->tagged_services ?? '[]', true);
                return in_array($service->id, $tagged ?? []) && $tx->vendor == $service->vendor;
            });

            $debit = $vendorTx->debitAmount ?? 0;
            $service->payment_status_vendor = $debit >= $service->sale
                ? 'Paid'
                : ($debit > 0 ? 'Partial Paid' : 'Not Paid');

            return $service;
        });

        return Inertia::render('Invoice/Edit', [
            'invoice' => $invoice,
            'services' => $services,
            'searchKeyword' => $request->searchKeyword,
            'filteredService' => $request->filteredService ?? 'All',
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
