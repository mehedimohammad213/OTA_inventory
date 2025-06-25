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

class InvoiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // $invoices = Invoice::with('transactions')->get();

        // // Calculate totals for each invoice
        // $invoicesData = $invoices->map(function ($invoice) {
        //     $totalDebit = $invoice->transactions->sum('debitAmount');
        //     $totalCredit = $invoice->transactions->sum('creditAmount');
        //     $balance = $totalDebit - $totalCredit;

        //     return [
        //         'id' => $invoice->id,
        //         'name' => $invoice->name,
        //         'debit' => $totalDebit,
        //         'credit' => $totalCredit,
        //         'balance' => $invoice->balance+$balance,
        //     ];
        // });

        $query  = Client::select('clients.id', 'clients.name as name')
            ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
            ->groupBy('clients.id', 'clients.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
            ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance');

        if ($request->has('searchKeyword') && $request->searchKeyword) {
            $query->where('clients.name', 'like', '%' . $request->searchKeyword . '%');
        }

        $clientsData = $query->paginate(50);


        return Inertia::render('Invoice/Index', [
            'invoices' => $clientsData,
            'searchKeyword' => $request->searchKeyword,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Invoice/Add');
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

            ]);

            $invoice = new Invoice();
            $invoice->name = $request->input('name');
            $invoice->balance = $request->input('balance');
            $invoice->contactPerson = json_encode($request->input('contactPerson'));
            $invoice->address = $request->input('address');
            $invoice->addedBy = Auth::id();
            $invoice->save();

            return redirect()->route('invoice.index')->with('success', 'Invoice created successfully');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            return redirect()->route('invoice.store')->with('errors', $errors);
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
        $invoice = Invoice::find($id);
        if (!$invoice) {
            abort(404, 'Invoice not found');
        }

        return Inertia::Render('Invoice/Edit', ['invoice' => $invoice]);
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

            ]);

            $invoice = Invoice::find($id);

            if (!$invoice) {
                return response()->json(['error' => 'Invoice not found'], 404);
            }

            $invoice->name = $request->input('name');
            $invoice->balance = $request->input('balance');
            $invoice->balance = $request->input('balance');
            $invoice->contactPerson = json_encode($request->input('contactPerson'));
            $invoice->address = $request->input('address');

            $invoice->save();

            return redirect()->route('invoice.index')->with('success', 'Invoice updated successfully');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            return redirect()->route('invoice.edit', ['id' => $id])->with('errors', $errors);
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

            $invoice->delete();

            return redirect()->route('invoice.index')->with('success', 'Invoice deleted successfully');
        } catch (\Exception $e) {
            return redirect()->route('invoice.index')->with('error', 'Failed to delete invoice');
        }
    }

    public function statement(string $id)
    {
        $transactions = Transaction::where('invoice', $id)->with('service', 'service')->paginate(50);
        if (!$transactions) {
            abort(404, 'Transactions not found');
        }

        return Inertia::Render('Invoice/Statement', ['statements' => $transactions, 'invoiceId' => $id,]);
    }
}
