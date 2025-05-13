<?php

namespace App\Http\Controllers;
use Inertia\Inertia;
use App\Models\Account;
use App\Models\Client;
use App\Models\Vendor;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AccountController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // $accounts = Account::with('transactions')->get();

        // $accountsData = $accounts->map(function ($account) {
        //     $totalDebit = $account->transactions->sum('debitAmount');
        //     $totalCredit = $account->transactions->sum('creditAmount');
        //     $balance = $totalDebit - $totalCredit;

        //     return [
        //         'id' => $account->id,
        //         'name' => $account->name,
        //         'debit' => $totalDebit,
        //         'credit' => $totalCredit,
        //         'balance' => $account->balance+$balance,
        //     ];
        // });

        $accountsData = Account::select('accounts.id', 'accounts.account_number as account_number', 'accounts.name as name', 'accounts.type')
        ->leftJoin('transactions as t', 'accounts.id', '=', 't.account')
        ->groupBy('accounts.id', 'accounts.account_number', 'accounts.name', 'accounts.type')
        ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
        ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
        ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
        ->get();

        $cash_balance = 0;
        foreach ($accountsData as $account) {
            if (isset($account['type']) && $account['type'] === 'Primary') {
                $cash_balance += $account['balance'];
            }
        }
        $clientsData = Client::select('clients.id', 'clients.name as name')
        ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
        // ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
        ->groupBy('clients.id', 'clients.name')
        ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
        ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
        ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
        ->get();

        $total_receivable_amount = $clientsData->sum('balance');
        $asset=$cash_balance+$total_receivable_amount;

        $vendorsData = Vendor::select('vendors.id', 'vendors.name as name', 'vendors.category')
        ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
        // ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
        ->groupBy('vendors.id', 'vendors.name', 'vendors.category')
        ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
        ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
        ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
        ->get();
        $total_payable_amount = $vendorsData->sum('balance');
        $total_loan=0;
        $accountId = 12;
        $accountData = Account::select('accounts.id', 'accounts.account_number as account_number', 'accounts.name as name')
            ->leftJoin('transactions as t', 'accounts.id', '=', 't.account')
            ->where('accounts.id', $accountId)
            ->groupBy('accounts.id', 'accounts.account_number', 'accounts.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->first();

        if ($accountData) {
            $total_loan = $accountData->balance;
        } else {
            $total_loan=0;
        }
        $liabilities=$total_payable_amount+$total_loan;

        $capital=0;
        $accountId = 4;
        $accountData = Account::select('accounts.id', 'accounts.account_number as account_number', 'accounts.name as name')
            ->leftJoin('transactions as t', 'accounts.id', '=', 't.account')
            ->where('accounts.id', $accountId)
            ->groupBy('accounts.id', 'accounts.account_number', 'accounts.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->first();

        if ($accountData) {
            $capital = $accountData->balance;
        } else {
            $capital=0;
        }

        $total_asset=$liabilities+$capital;

        return Inertia::render('Account/Index', [
            'accounts' => $accountsData,
            'cash_balance'=>$cash_balance,
            'total_receivable_amount'=>$total_receivable_amount,
            'asset'=>$asset,
            'total_payable_amount'=>$total_payable_amount,
            'liabilities'=>$liabilities,
            'total_loan'=>$total_loan,
            'capital'=>$capital,
            'total_asset'=>$total_asset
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
        $account = Account::find($id);
        if($id!=5){
            abort(404, 'Account not found');
        }
        if (!$account) {
            abort(404, 'Account not found');
        }

        return Inertia::Render('Account/Edit', ['account' => $account]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        try {
            $request->validate([
                'subNames' => 'required'
            ]);

            $account = Account::find($id);

            if (!$account) {
                return response()->json(['error' => 'Account not found'], 404);
            }

            $account->subNames = json_encode($request->input('subNames'));
            $account->save();

            return redirect()->route('account.index')->with('success', 'Account updated successfully');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            return redirect()->route('account.edit', ['id' => $id])->with('errors', $errors);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }

    public function statement(string $id){
        $transactions = Transaction::where('account', $id)->with('service', 'service')->with('account', 'account')->orderBy('created_at', 'desc')->paginate(50);
        if (!$transactions) {
            abort(404, 'Transactions not found');
        }

        return Inertia::Render('Account/Statement', ['statements'=>$transactions, 'id'=>$id]);
    }
}
