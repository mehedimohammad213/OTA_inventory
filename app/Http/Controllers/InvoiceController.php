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
            ->where('service_type', 'All')
            ->orderBy('id', 'desc')
            ->paginate(50)
            ->withQueryString();

        $transactions = DB::table('transactions')
            ->select('creditAmount', 'debitAmount', 'tagged_services', 'client', 'vendor')
            ->orderBy('id', 'desc')
            ->get();

        $invoicesData->getCollection()->transform(function ($invoice) use ($transactions) {
            $invoice->services->transform(function ($service) use ($transactions) {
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
    public function create(Request $request)
    {
        $clients = Client::orderBy('name')->select('id', 'name')->get();

        return Inertia::render('Invoice/Add', [
            'clients' => $clients,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'invoice_no'   => 'required|string|max:255|unique:invoices,invoice_no',
            'service_type' => 'required|string|max:100',
            'total'        => 'required|numeric|min:0',
            'selectedServiceIds' => 'required|array|min:1',
            'additional_info' => 'required|array',
        ]);
        $validated['name'] = data_get($request->input('additional_info'), 'client_details.name', '');
        $validated['payment_method'] = data_get($request->input('additional_info'), 'bank_details.bank_name', '');

        if (is_array($validated['additional_info'])) {
            $validated['additional_info'] = json_encode($validated['additional_info']);
        }

        try {
            $invoice = Invoice::create($validated);

            Service::whereIn('id', $request->input('selectedServiceIds'))
            ->update(['invoice_id' => $invoice->id]);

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
    public function edit(Request $request, $id)
    {
        $invoice = Invoice::with(['services.client', 'services.vendor', 'services.addedBy'])->findOrFail($id);
        $transactions = DB::table('transactions')
            ->select('creditAmount', 'debitAmount', 'tagged_services', 'client', 'vendor')
            ->orderBy('id', 'desc')
            ->get();

        $invoice->services->transform(function ($service) use ($transactions) {
            $clientTx = $transactions->first(function ($tx) use ($service) {
                $tagged = json_decode($tx->tagged_services ?? '[]', true);
                return in_array($service->id, $tagged ?? []) && $tx->client == $service->client;
            });

            $credit = $clientTx->creditAmount ?? 0;
            $service->payment_status = $credit >= $service->sale
                ? 'Paid'
                : ($credit > 0 ? 'Partial Paid' : 'Not Paid');
            $service->payment_amount = $credit;

            $vendorTx = $transactions->first(function ($tx) use ($service) {
                $tagged = json_decode($tx->tagged_services ?? '[]', true);
                return in_array($service->id, $tagged ?? []) && $tx->vendor == $service->vendor;
            });

            $debit = $vendorTx->debitAmount ?? 0;
            $service->payment_status_vendor = $debit >= $service->sale
                ? 'Paid'
                : ($debit > 0 ? 'Partial Paid' : 'Not Paid');
            $service->payment_amount_vendor = $debit;
            return $service;
        });

        $clients = Client::orderBy('name')->select('id', 'name')->get();

        return Inertia::render('Invoice/Edit', [
            'invoice' => $invoice,
            'clients' => $clients,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $invoice = Invoice::findOrFail($id);

        $validated = $request->validate([
            'invoice_no' => 'required|string|max:255|unique:invoices,invoice_no,' . $id,
            'service_type' => 'required|string|max:100',
            'total' => 'required|numeric|min:0',
            'selectedServiceIds' => 'required|array|min:1',
            'additional_info' => 'required|array',
        ]);

        $validated['name'] = data_get($request->input('additional_info'), 'client_details.name', '');
        $validated['payment_method'] = data_get($request->input('additional_info'), 'bank_details.bank_name', '');

        if (is_array($validated['additional_info'])) {
            $validated['additional_info'] = json_encode($validated['additional_info']);
        }

        try {
            $invoice->update($validated);

            Service::where('invoice_id', $invoice->id)->update(['invoice_id' => null]);
            Service::whereIn('id', $request->input('selectedServiceIds'))
                ->update(['invoice_id' => $invoice->id]);

            return redirect()->route('invoice.index')
                ->with('success', 'Invoice updated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withErrors(['error' => 'Failed to update invoice.'])
                ->withInput();
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request)
    {
        try {
            $id = $request->input('invoiceId');

            $invoice = Invoice::findOrFail($id);
            Service::where('invoice_id', $invoice->id)->update(['invoice_id' => null]);
            $invoice->forceDelete();

            return redirect()->route('invoice.index')->with('success', 'Invoice deleted successfully');
        } catch (\Exception $e) {
            return redirect()->route('invoice.index')->with('error', 'Failed to delete invoice');
        }
    }
}
