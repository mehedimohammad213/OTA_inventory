<?php

namespace App\Http\Controllers;
use Inertia\Inertia;
use App\Models\Account;
use App\Models\Transaction;
use Illuminate\Http\Request;

class AccountController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $accounts = Account::with('transactions')->get();

        $accountsData = $accounts->map(function ($account) {
            $totalDebit = $account->transactions->sum('debitAmount');
            $totalCredit = $account->transactions->sum('creditAmount');
            $balance = $totalDebit - $totalCredit;
    
            return [
                'id' => $account->id,
                'name' => $account->name,
                'debit' => $totalDebit,
                'credit' => $totalCredit,
                'balance' => $account->balance+$balance,
            ];
        });

        return Inertia::render('Account/Index', [
            'accounts' => $accountsData,
        ]);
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

    public function statement(string $id){
        $transactions = Transaction::where('account', $id)->with('service', 'service')->get();
        if (!$transactions) {
            abort(404, 'Transactions not found');
        }

        return Inertia::Render('Account/Statement', ['statements'=>$transactions]);
    }
}
