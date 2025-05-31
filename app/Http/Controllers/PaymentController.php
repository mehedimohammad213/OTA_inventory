<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Client;
use App\Models\Vendor;
use App\Models\Account;
use App\Models\Transaction;
use App\Models\Service;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // Start building the query
        $query = Transaction::query();

        // Search by keyword
      
        if ($request->has('searchKeyword') && $request->searchKeyword != '') {
            $searchKeyword = $request->searchKeyword;
            $query->where(function ($q) use ($searchKeyword) {
                $q->where('id', 'like', "%$searchKeyword%")
                  ->orWhere('transactionDetails', 'like', "%$searchKeyword%")
                  ->orWhereHas('client', function ($q) use ($searchKeyword) {
                      $q->where('name', 'like', "%$searchKeyword%");
                  })
                  ->orWhereHas('vendor', function ($q) use ($searchKeyword) {
                      $q->where('name', 'like', "%$searchKeyword%");
                  })
                  ->orWhereHas('account', function ($q) use ($searchKeyword) {
                      $q->where('name', 'like', "%$searchKeyword%");
                  });
            });
         
        }

        // Filter by account type (vendorStatus)
        if ($request->has('vendorStatus') && $request->vendorStatus != 'ALL') {
            $query->whereHas('account', function ($q) use ($request) {
                $q->where('name', $request->vendorStatus);
            });
        }

        // Filter by sub-name (selectedSubName)
        if ($request->has('selectedSubName') && $request->selectedSubName != '') {
            $query->where('subType', $request->selectedSubName);
        }

       

        // Filter by date range
        if ($request->has('startDate') && $request->startDate != '') {
            $query->where('issueDate', '>=', $request->startDate);
        }
        if ($request->has('endDate') && $request->endDate != '') {
            $query->where('issueDate', '<=', $request->endDate);
        }

       

        // Paginate the results
        $transactions = $query->with(['client', 'vendor', 'account'])->paginate(50);
        
        // Get all accounts with their subNames for the dropdown
    $accountsWithSubNames = Account::whereIn('name', ['Loan', 'Expense', 'Capital'])
        ->select('id', 'name', 'subNames')
        ->get()
        ->map(function ($account) {
            return [
                'name' => $account->name,
                'subNames' => json_decode($account->subNames, true) ?? []
            ];
        });

        // Return the data to the Inertia frontend
        return Inertia::render('Payment/Index', [
        'transactions' => $transactions,
        'filters' => $request->all(['searchKeyword', 'startDate', 'endDate', 'vendorStatus', 'selectedSubName']),
        'allSubNames' => $accountsWithSubNames // Add this line
    ]);
        
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $clients=Client::all();
        $vendors=Vendor::all();
        $services = Service::where('status', 'APPROVED')
                                ->with('client', 'vendor')
                                ->orderBy('id', 'desc')
                                ->get();
        // $accounts=Account::all();
        $accounts = Account::select('accounts.id', 'accounts.name as name', 'accounts.type', 'accounts.subNames')
        ->leftJoin('transactions as t', 'accounts.id', '=', 't.account')
        ->groupBy('accounts.id', 'accounts.name', 'accounts.type', 'accounts.subNames')
        ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
        ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
        ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
        ->get();
        return Inertia::render('Payment/Add',['clients'=>$clients, 'vendors'=>$vendors, 'accounts'=> $accounts, 'services'=> $services]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            // Validate request
            $validated = $request->validate([
                'mode' => 'required|string', // Allow 'Unknown Client' or integer ID
                'details' => 'required|array|min:1',
                'details.*.issueDate' => 'required|date',
                'details.*.transactionDetails' => 'required|string',
                'details.*.debit' => 'required|numeric|min:0',
                'details.*.credit' => 'required|numeric|min:0',
                'details.*.transactionCategory' => 'required|in:1,2,3,4,5,12',
                'details.*.transactionSubCategory' => 'required|integer',
                'details.*.tagged_services' => [
                    'required_if:details.*.transactionCategory,1,2',
                    'array',
                ],
                'details.*.tagged_services.*' => 'integer|exists:services,id',
                'details.*.invoiceNo' => 'nullable|string',
                'details.*.note' => 'required|string',
            ]);

            // Ensure at least one of debit or credit is non-zero (optional, remove if zero values are valid)
            foreach ($validated['details'] as $index => $detail) {
                if ($detail['debit'] == 0 && $detail['credit'] == 0) {
                    return back()->withErrors([
                        "details.$index" => 'At least one of debit or credit must be non-zero.',
                    ])->withInput();
                }
            }

            DB::beginTransaction();

            $transactions = [];
            foreach ($validated['details'] as $detail) {
                // Determine account or client for mode
                if ($validated['mode'] === 'Unknown Client') {
                    $account = Client::findOrFail(config('app.unknown_client_id', 30));
                } else {
                    $account = Account::findOrFail($validated['mode']);
                }

                // Base entry details
                $baseDetails = [
                    'issueDate' => $detail['issueDate'],
                    'note' => $detail['note'],
                    'type' => 'Payment',
                    'status' => 'APPROVED',
                    'mode' => $account->name,
                    'transactionDetails' => $detail['transactionDetails'],
                    'addedBy' => Auth::id(),
                    'created_at' => now(),
                    'updated_at' => now(),
                    'tagged_services' => !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null,
                    'refNo' => $detail['invoiceNo'],
                    'debitAmount' => 0.00, // Default to prevent missing field
                    'creditAmount' => 0.00, // Default to prevent missing field
                ];

                // Initialize transaction entries
                $entryDetails = $baseDetails;
                $methodEntryDetails = $baseDetails;
                $entryDetailsTwo = null;

                // Handle transaction categories
                if ($detail['transactionCategory'] == '1') { // Receivable (Client)
                    $client = Client::findOrFail($detail['transactionSubCategory']);
                    $clientBalance = $client->balance + $detail['debit'] - $detail['credit'];
                    $client->balance = $clientBalance;
                    $client->save();

                    $accountBalance = $account->balance + $detail['debit'] - $detail['credit'];
                    $account->balance = $accountBalance;
                    $account->save();

                    $entryDetails['debitAmount'] = $detail['credit'];
                    $entryDetails['creditAmount'] = $detail['debit'];
                    $entryDetails['balance'] = $clientBalance;
                    $entryDetails['client'] = $client->id;
                    $entryDetails['vendor'] = null;
                    $entryDetails['account'] = null;
                    $entryDetails['subType'] = null;
                    $entryDetails['type'] = 'Visa Payment';

                    $methodEntryDetails['debitAmount'] = $detail['debit'];
                    $methodEntryDetails['creditAmount'] = $detail['credit'];
                    $methodEntryDetails['balance'] = $accountBalance;
                    $methodEntryDetails['client'] = $validated['mode'] === 'Unknown Client' ? $account->id : null;
                    $methodEntryDetails['account'] = $validated['mode'] !== 'Unknown Client' ? $account->id : null;
                    $methodEntryDetails['vendor'] = null;
                    $methodEntryDetails['subType'] = null;
                } elseif ($detail['transactionCategory'] == '2') { // Payable (Vendor)
                    $vendor = Vendor::findOrFail($detail['transactionSubCategory']);
                    $vendorBalance = $vendor->balance + $detail['debit'] - $detail['credit'];
                    $vendor->balance = $vendorBalance;
                    $vendor->save();

                    $accountBalance = $account->balance + $detail['debit'] - $detail['credit'];
                    $account->balance = $accountBalance;
                    $account->save();

                    $entryDetails['debitAmount'] = $detail['credit'];
                    $entryDetails['creditAmount'] = $detail['debit'];
                    $entryDetails['balance'] = $vendorBalance;
                    $entryDetails['vendor'] = $vendor->id;
                    $entryDetails['client'] = null;
                    $entryDetails['account'] = null;
                    $entryDetails['subType'] = null;
                    $entryDetails['type'] = 'Visa Payment';

                    $methodEntryDetails['debitAmount'] = $detail['debit'];
                    $methodEntryDetails['creditAmount'] = $detail['credit'];
                    $methodEntryDetails['balance'] = $accountBalance;
                    $methodEntryDetails['account'] = $account->id;
                    $methodEntryDetails['client'] = null;
                    $methodEntryDetails['vendor'] = null;
                    $methodEntryDetails['subType'] = null;
                } elseif ($detail['transactionCategory'] == '3') { // B2B
                    $accountTo = Account::findOrFail($detail['transactionSubCategory']);
                    $accountToBalance = $accountTo->balance + $detail['debit'] - $detail['credit'];
                    $accountTo->balance = $accountToBalance;
                    $accountTo->save();

                    $accountFrom = Account::findOrFail($validated['mode']);
                    $accountFromBalance = $accountFrom->balance + $detail['debit'] - $detail['credit'];
                    $accountFrom->balance = $accountFromBalance;
                    $accountFrom->save();

                    $entryDetails['debitAmount'] = $detail['debit'];
                    $entryDetails['creditAmount'] = $detail['credit'];
                    $entryDetails['balance'] = $accountFromBalance;
                    $entryDetails['account'] = $accountFrom->id;
                    $entryDetails['vendor'] = null;
                    $entryDetails['client'] = null;
                    $entryDetails['subType'] = null;

                    $methodEntryDetails['debitAmount'] = $detail['credit'];
                    $methodEntryDetails['creditAmount'] = $detail['debit'];
                    $methodEntryDetails['balance'] = $accountToBalance;
                    $methodEntryDetails['account'] = $accountTo->id;
                    $methodEntryDetails['vendor'] = null;
                    $methodEntryDetails['client'] = null;
                    $methodEntryDetails['subType'] = null;
                } elseif ($detail['transactionCategory'] == '4') { // Capital
                    $capital = Account::findOrFail($detail['transactionCategory']);
                    $capitalBalance = $capital->balance + $detail['debit'] - $detail['credit'];
                    $capital->balance = $capitalBalance;
                    $capital->save();

                    $accountFrom = Account::findOrFail($validated['mode']);
                    $accountFromBalance = $accountFrom->balance + $detail['debit'] - $detail['credit'];
                    $accountFrom->balance = $accountFromBalance;
                    $accountFrom->save();

                    $entryDetails['debitAmount'] = $detail['credit'];
                    $entryDetails['creditAmount'] = $detail['debit'];
                    $entryDetails['balance'] = $capitalBalance;
                    $entryDetails['account'] = $capital->id;
                    $entryDetails['vendor'] = null;
                    $entryDetails['client'] = null;
                    $entryDetails['subType'] = $detail['transactionSubCategory'];

                    $methodEntryDetails['debitAmount'] = $detail['debit'];
                    $methodEntryDetails['creditAmount'] = $detail['credit'];
                    $methodEntryDetails['balance'] = $accountFromBalance;
                    $methodEntryDetails['account'] = $accountFrom->id;
                    $methodEntryDetails['vendor'] = null;
                    $methodEntryDetails['client'] = null;
                    $methodEntryDetails['subType'] = null;
                } elseif ($detail['transactionCategory'] == '5') { // Expense
                    $expense = Account::findOrFail($detail['transactionCategory']);
                    $expenseBalance = $expense->balance + $detail['debit'] - $detail['credit'];
                    $expense->balance = $expenseBalance;
                    $expense->save();

                    $accountFrom = Account::findOrFail($validated['mode']);
                    $accountFromBalance = $accountFrom->balance + $detail['debit'] - $detail['credit'];
                    $accountFrom->balance = $accountFromBalance;
                    $accountFrom->save();

                    $capital = Account::findOrFail(4);
                    $capitalBalance = $capital->balance + $detail['debit'] - $detail['credit'];
                    $capital->balance = $capitalBalance;
                    $capital->save();

                    $entryDetails['debitAmount'] = $detail['credit'];
                    $entryDetails['creditAmount'] = $detail['debit'];
                    $entryDetails['balance'] = $expenseBalance;
                    $entryDetails['account'] = $expense->id;
                    $entryDetails['vendor'] = null;
                    $entryDetails['client'] = null;
                    $entryDetails['subType'] = $detail['transactionSubCategory'];

                    $entryDetailsTwo = $baseDetails;
                    $entryDetailsTwo['debitAmount'] = $detail['credit'];
                    $entryDetailsTwo['creditAmount'] = $detail['debit'];
                    $entryDetailsTwo['balance'] = $capitalBalance;
                    $entryDetailsTwo['account'] = $capital->id;
                    $entryDetailsTwo['vendor'] = null;
                    $entryDetailsTwo['client'] = null;
                    $entryDetailsTwo['subType'] = $detail['transactionSubCategory'];

                    $methodEntryDetails['debitAmount'] = $detail['debit'];
                    $methodEntryDetails['creditAmount'] = $detail['credit'];
                    $methodEntryDetails['balance'] = $accountFromBalance;
                    $methodEntryDetails['account'] = $accountFrom->id;
                    $methodEntryDetails['vendor'] = null;
                    $methodEntryDetails['client'] = null;
                    $methodEntryDetails['subType'] = null;
                } elseif ($detail['transactionCategory'] == '12') { // Loan
                    $expense = Account::findOrFail($detail['transactionCategory']);
                    $expenseBalance = $expense->balance + $detail['debit'] - $detail['credit'];
                    $expense->balance = $expenseBalance;
                    $expense->save();

                    $accountFrom = Account::findOrFail($validated['mode']);
                    $accountFromBalance = $accountFrom->balance + $detail['debit'] - $detail['credit'];
                    $accountFrom->balance = $accountFromBalance;
                    $accountFrom->save();

                    $entryDetails['debitAmount'] = $detail['credit'];
                    $entryDetails['creditAmount'] = $detail['debit'];
                    $entryDetails['balance'] = $expenseBalance;
                    $entryDetails['account'] = $expense->id;
                    $entryDetails['vendor'] = null;
                    $entryDetails['client'] = null;
                    $entryDetails['subType'] = $detail['transactionSubCategory'];

                    $methodEntryDetails['debitAmount'] = $detail['debit'];
                    $methodEntryDetails['creditAmount'] = $detail['credit'];
                    $methodEntryDetails['balance'] = $accountFromBalance;
                    $methodEntryDetails['account'] = $accountFrom->id;
                    $methodEntryDetails['vendor'] = null;
                    $methodEntryDetails['client'] = null;
                    $methodEntryDetails['subType'] = null;
                }

                $transactions[] = $entryDetails;
                $transactions[] = $methodEntryDetails;
                if ($entryDetailsTwo) {
                    $transactions[] = $entryDetailsTwo;
                }
            }

            // Log transactions for debugging
            Log::debug('Transactions to insert:', $transactions);

            // Insert transactions in chunks to handle large datasets
            foreach (array_chunk($transactions, 100) as $chunk) {
                Transaction::insert($chunk);
            }

            DB::commit();
            return redirect()->route('payment.index')->with('success', 'Transaction created successfully');
        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Payment store error: ' . $e->getMessage(), [
                'request' => $request->all(),
                'trace' => $e->getTraceAsString(),
            ]);
            return back()->withErrors(['error' => 'Failed to create transaction: ' . $e->getMessage()])->withInput();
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
        return Inertia::render('Payment/Edit');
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
