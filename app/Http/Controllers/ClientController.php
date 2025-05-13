<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Models\Client;
use App\Models\Transaction;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ClientController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // $clients = Client::with('transactions')->get();

        // // Calculate totals for each client
        // $clientsData = $clients->map(function ($client) {
        //     $totalDebit = $client->transactions->sum('debitAmount');
        //     $totalCredit = $client->transactions->sum('creditAmount');
        //     $balance = $totalDebit - $totalCredit;

        //     return [
        //         'id' => $client->id,
        //         'name' => $client->name,
        //         'debit' => $totalDebit,
        //         'credit' => $totalCredit,
        //         'balance' => $client->balance+$balance,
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


        return Inertia::render('Client/Index', [
            'clients' => $clientsData,
            'searchKeyword' => $request->searchKeyword,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Client/Add');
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

            $client = new Client();
            $client->name = $request->input('name');
            $client->balance = $request->input('balance');
            $client->contactPerson = json_encode($request->input('contactPerson'));
            $client->address = $request->input('address');
            $client->addedBy = Auth::id();
            $client->save();

            return redirect()->route('client.index')->with('success', 'Client created successfully');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            return redirect()->route('client.store')->with('errors', $errors);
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
        $client = Client::find($id);
        if (!$client) {
            abort(404, 'Client not found');
        }

        return Inertia::Render('Client/Edit', ['client' => $client]);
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

            $client = Client::find($id);

            if (!$client) {
                return response()->json(['error' => 'Client not found'], 404);
            }

            $client->name = $request->input('name');
            $client->balance = $request->input('balance');
            $client->balance = $request->input('balance');
            $client->contactPerson = json_encode($request->input('contactPerson'));
            $client->address = $request->input('address');

            $client->save();

            return redirect()->route('client.index')->with('success', 'Client updated successfully');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            return redirect()->route('client.edit', ['id' => $id])->with('errors', $errors);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request)
    {
        try {
            $id = $request->input('clientId');

            $client = Client::findOrFail($id);

            $client->delete();

            return redirect()->route('client.index')->with('success', 'Client deleted successfully');
        } catch (\Exception $e) {
            return redirect()->route('client.index')->with('error', 'Failed to delete client');
        }
    }

    public function statement(string $id)
    {
        $transactions = Transaction::where('client', $id)->with('service', 'service')->paginate(50);
        if (!$transactions) {
            abort(404, 'Transactions not found');
        }

        return Inertia::Render('Client/Statement', ['statements' => $transactions, 'clientId' => $id,]);
    }
}
