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
            DB::beginTransaction();

            $details=$request->input('details');
            $transactions=[];
            foreach($details as $detail){
                if($request->input('mode')=='Unknown Client'){
                    $account = Client::findOrFail(30);
                }
                else{
                    $account = Account::findOrFail($request->input('mode'));
                }

                $entryDetails=[
                    'issueDate'=>$detail['issueDate'],
                    'note'=>$detail['note'],
                    'type'=>'Payment',
                    'status'=>'APPROVED',
                    'mode'=>$account->name,
                    'note'=>$detail['note'],
                    'transactionDetails'=>$detail['transactionDetails'],
                    'addedBy'=>Auth::id(),
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
                $entryDetailsTwo=[
                    'issueDate'=>$detail['issueDate'],
                    'note'=>$detail['note'],
                    'type'=>'Payment',
                    'status'=>'APPROVED',
                    'mode'=>$account->name,
                    'note'=>$detail['note'],
                    'transactionDetails'=>$detail['transactionDetails'],
                    'addedBy'=>Auth::id(),
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
                $methodEntryDetails=[
                    'issueDate'=>$detail['issueDate'],
                    'note'=>$detail['note'],
                    'type'=>'Payment',
                    'status'=>'APPROVED',
                    'mode'=>$account->name,
                    'note'=>$detail['note'],
                    'transactionDetails'=>$detail['transactionDetails'],
                    'addedBy'=>Auth::id(),
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
                // receivable
                if($detail['transactionCategory']=='1'){
                    if($detail['debit']==0){
                        $client = Client::findOrFail($detail['transactionSubCategory']);
                        $clientBalance=$client->balance+0-($detail['credit']);
                        $client->balance=$clientBalance;
                        $client->save();

                        if($request->input('mode')=='Unknown Client'){
                            $account = Client::findOrFail(30);
                            $accountBalance=$account->balance+0-($detail['credit']);
                            $account->balance=$accountBalance;
                            $account->save();
                        }
                        else{
                            $account = Account::findOrFail($request->input('mode'));
                            $accountBalance=$account->balance+0-($detail['credit']);
                            $account->balance=$accountBalance;
                            $account->save();
                        }

                        $entryDetails['debitAmount']=$detail['credit'];
                        $entryDetails['creditAmount']=0.00;
                        $entryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;
                        $methodEntryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;


                        $entryDetails['type']='Visa Payment';
                        $entryDetails['balance']=$clientBalance;
                        $entryDetails['client']=$client->id;
                        $entryDetails['vendor']=null;
                        $entryDetails['account']=null;
                        $entryDetails['subType']=null;
                        $entryDetails['refNo']=$detail['invoiceNo'];

                        $methodEntryDetails['creditAmount']=$detail['credit'];
                        $entryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;
                        $methodEntryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;

                        $methodEntryDetails['debitAmount']=0.00;
                        $methodEntryDetails['balance']=$accountBalance;
                        if($request->input('mode')=='Unknown Client'){
                            $methodEntryDetails['client']=$account->id;
                            $methodEntryDetails['account']=null;
                        }
                        else{
                            $methodEntryDetails['account']=$account->id;
                            $methodEntryDetails['client']=null;
                        }
                        // $methodEntryDetails['client']=null;
                        $methodEntryDetails['vendor']=null;
                        $methodEntryDetails['subType']=null;
                        $methodEntryDetails['refNo']=$detail['invoiceNo'];
                    }
                    else if($detail['credit']==0){
                        $client = Client::findOrFail($detail['transactionSubCategory']);
                        $clientBalance=$client->balance+($detail['debit']);
                        $client->balance=$clientBalance;
                        $client->save();

                        if($request->input('mode')=='Unknown Client'){
                            $account = Client::findOrFail(30);
                            $accountBalance=$account->balance+($detail['debit']);
                            $account->balance=$accountBalance;
                            $account->save();
                        }
                        else{
                            $account = Account::findOrFail($request->input('mode'));
                            $accountBalance=$account->balance+($detail['debit']);
                            $account->balance=$accountBalance;
                            $account->save();
                        }

                        $entryDetails['creditAmount']=$detail['debit'];
                        $entryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;
                        $methodEntryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;


                        $entryDetails['debitAmount']=0.00;
                        $entryDetails['type']='Visa Payment';
                        $entryDetails['balance']=$clientBalance;
                        $entryDetails['client']=$client->id;
                        $entryDetails['vendor']=null;
                        $entryDetails['account']=null;
                        $entryDetails['subType']=null;
                        $entryDetails['refNo']=$detail['invoiceNo'];

                        $methodEntryDetails['debitAmount']=$detail['debit'];
                        $methodEntryDetails['creditAmount']=0.00;
                        $entryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;
                        $methodEntryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;


                        $methodEntryDetails['balance']=$accountBalance;
                        if($request->input('mode')=='Unknown Client'){
                            $methodEntryDetails['client']=$account->id;
                            $methodEntryDetails['account']=null;
                        }
                        else{
                            $methodEntryDetails['account']=$account->id;
                            $methodEntryDetails['client']=null;
                        }
                        // $methodEntryDetails['client']=null;
                        $methodEntryDetails['vendor']=null;
                        $methodEntryDetails['subType']=null;
                        $methodEntryDetails['refNo']=$detail['invoiceNo'];
                    }
                    // $client = Client::findOrFail($detail['transactionSubCategory']);
                    // $clientBalance=$client->balance+($detail['amount']);
                    // $client->balance=$clientBalance;
                    // $client->save();

                    // $account = Account::findOrFail($request->input('mode'));
                    // $accountBalance=$account->balance+($detail['amount']);
                    // $account->balance=$accountBalance;
                    // $account->save();

                    // $entryDetails['creditAmount']=$detail['amount'];
                    // $entryDetails['type']='Visa Payment';
                    // $entryDetails['debitAmount']=0.00;
                    // $entryDetails['balance']=$clientBalance;
                    // $entryDetails['client']=$client->id;
                    // $entryDetails['vendor']=null;
                    // $entryDetails['account']=null;
                    // $entryDetails['subType']=null;
                    // $entryDetails['refNo']=$detail['invoiceNo'];

                    // $methodEntryDetails['debitAmount']=$detail['amount'];
                    // $methodEntryDetails['creditAmount']=0.00;
                    // $methodEntryDetails['balance']=$accountBalance;
                    // $methodEntryDetails['account']=$account->id;
                    // $methodEntryDetails['client']=null;
                    // $methodEntryDetails['vendor']=null;
                    // $methodEntryDetails['subType']=null;
                    // $methodEntryDetails['refNo']=$detail['invoiceNo'];

                    $transactions[] = $entryDetails;
                    $transactions[] = $methodEntryDetails;
                }
                // payable
                if ($detail['transactionCategory'] == '2') {
                    if ($detail['debit'] == 0) {
                        $vendor = Vendor::findOrFail($detail['transactionSubCategory']);
                        $vendorBalance = $vendor->balance + 0 - ($detail['credit']);
                        $vendor->balance = $vendorBalance;
                        $vendor->save();

                        $account = Account::findOrFail($request->input('mode'));
                        $accountBalance = $account->balance + 0 - ($detail['credit']);
                        $account->balance = $accountBalance;
                        $account->save();

                        $entryDetails['creditAmount'] = 0.00;
                        $entryDetails['debitAmount'] = $detail['credit'];
                        $entryDetails['balance'] = $vendorBalance;
                        $entryDetails['vendor'] = $vendor->id;
                        $entryDetails['type'] = 'Visa Payment';
                        $entryDetails['account'] = null;
                        $entryDetails['client'] = null;
                        $entryDetails['subType'] = null;
                        $entryDetails['refNo'] = $detail['invoiceNo'];
                        $entryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;

                        $methodEntryDetails['debitAmount'] = 0.00;
                        $methodEntryDetails['creditAmount'] = $detail['credit'];
                        $methodEntryDetails['balance'] = $accountBalance;
                        $methodEntryDetails['account'] = $account->id;
                        $methodEntryDetails['vendor'] = null;
                        $methodEntryDetails['client'] = null;
                        $methodEntryDetails['subType'] = null;
                        $methodEntryDetails['refNo'] = $detail['invoiceNo'];
                        $methodEntryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;
                    } else if ($detail['credit'] == 0) {
                        $vendor = Vendor::findOrFail($detail['transactionSubCategory']);
                        $vendorBalance = $vendor->balance + ($detail['debit']);
                        $vendor->balance = $vendorBalance;
                        $vendor->save();

                        $account = Account::findOrFail($request->input('mode'));
                        $accountBalance = $account->balance + ($detail['debit']);
                        $account->balance = $accountBalance;
                        $account->save();

                        $entryDetails['debitAmount'] = 0.00;
                        $entryDetails['creditAmount'] = $detail['debit'];
                        $entryDetails['balance'] = $vendorBalance;
                        $entryDetails['vendor'] = $vendor->id;
                        $entryDetails['type'] = 'Visa Payment';
                        $entryDetails['account'] = null;
                        $entryDetails['client'] = null;
                        $entryDetails['subType'] = null;
                        $entryDetails['refNo'] = $detail['invoiceNo'];
                        $entryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;

                        $methodEntryDetails['creditAmount'] = 0.00;
                        $methodEntryDetails['debitAmount'] = $detail['debit'];
                        $methodEntryDetails['balance'] = $accountBalance;
                        $methodEntryDetails['account'] = $account->id;
                        $methodEntryDetails['vendor'] = null;
                        $methodEntryDetails['client'] = null;
                        $methodEntryDetails['subType'] = null;
                        $methodEntryDetails['refNo'] = $detail['invoiceNo'];
                        $methodEntryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;
                    }

                    $transactions[] = $entryDetails;
                    $transactions[] = $methodEntryDetails;
                }

                // b2b
                if ($detail['transactionCategory'] == '3') {
                    if ($detail['debit'] == 0) {
                        $accountTo = Account::findOrFail($detail['transactionSubCategory']);
                        $accountToBalance = $accountTo->balance + 0 - ($detail['credit']);
                        $accountTo->balance = $accountToBalance;
                        $accountTo->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance = $accountFrom->balance + 0 - ($detail['credit']);
                        $accountFrom->balance = $accountFromBalance;
                        $accountFrom->save();

                        $entryDetails['debitAmount'] = 0.00;
                        $entryDetails['creditAmount'] = $detail['credit'];
                        $entryDetails['balance'] = $accountFromBalance;
                        $entryDetails['account'] = $accountFrom->id;
                        $entryDetails['vendor'] = null;
                        $entryDetails['client'] = null;
                        $entryDetails['subType'] = null;
                        $entryDetails['refNo'] = $detail['invoiceNo'];
                        $entryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;

                        $methodEntryDetails['creditAmount'] = 0.00;
                        $methodEntryDetails['debitAmount'] = $detail['credit'];
                        $methodEntryDetails['balance'] = $accountToBalance;
                        $methodEntryDetails['account'] = $accountTo->id;
                        $methodEntryDetails['vendor'] = null;
                        $methodEntryDetails['client'] = null;
                        $methodEntryDetails['subType'] = null;
                        $methodEntryDetails['refNo'] = $detail['invoiceNo'];
                        $methodEntryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;
                    } else if ($detail['credit'] == 0) {
                        $accountTo = Account::findOrFail($detail['transactionSubCategory']);
                        $accountToBalance = $accountTo->balance + ($detail['debit']);
                        $accountTo->balance = $accountToBalance;
                        $accountTo->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance = $accountFrom->balance + ($detail['debit']);
                        $accountFrom->balance = $accountFromBalance;
                        $accountFrom->save();

                        $entryDetails['creditAmount'] = 0.00;
                        $entryDetails['debitAmount'] = $detail['debit'];
                        $entryDetails['balance'] = $accountFromBalance;
                        $entryDetails['account'] = $accountFrom->id;
                        $entryDetails['vendor'] = null;
                        $entryDetails['client'] = null;
                        $entryDetails['subType'] = null;
                        $entryDetails['refNo'] = $detail['invoiceNo'];
                        $entryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;

                        $methodEntryDetails['debitAmount'] = 0.00;
                        $methodEntryDetails['creditAmount'] = $detail['debit'];
                        $methodEntryDetails['balance'] = $accountToBalance;
                        $methodEntryDetails['account'] = $accountTo->id;
                        $methodEntryDetails['vendor'] = null;
                        $methodEntryDetails['client'] = null;
                        $methodEntryDetails['subType'] = null;
                        $methodEntryDetails['refNo'] = $detail['invoiceNo'];
                        $methodEntryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;
                    }

                    $transactions[] = $entryDetails;
                    $transactions[] = $methodEntryDetails;
                }

                // capital
                if ($detail['transactionCategory'] == '4') {
                    if ($detail['debit'] == 0) {
                        $capital = Account::findOrFail($detail['transactionCategory']);
                        $capitalBalance = $capital->balance + 0 - ($detail['credit']);
                        $capital->balance = $capitalBalance;
                        $capital->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance = $accountFrom->balance + 0 - ($detail['credit']);
                        $accountFrom->balance = $accountFromBalance;
                        $accountFrom->save();

                        $entryDetails['creditAmount'] = 0.00;
                        $entryDetails['debitAmount'] = $detail['credit'];
                        $entryDetails['balance'] = $capitalBalance;
                        $entryDetails['account'] = $capital->id;
                        $entryDetails['vendor'] = null;
                        $entryDetails['client'] = null;
                        $entryDetails['subType'] = $detail['transactionSubCategory'];
                        $entryDetails['refNo'] = $detail['invoiceNo'];
                        $entryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;

                        $methodEntryDetails['debitAmount'] = 0.00;
                        $methodEntryDetails['creditAmount'] = $detail['credit'];
                        $methodEntryDetails['balance'] = $accountFromBalance;
                        $methodEntryDetails['account'] = $accountFrom->id;
                        $methodEntryDetails['vendor'] = null;
                        $methodEntryDetails['client'] = null;
                        $methodEntryDetails['subType'] = null;
                        $methodEntryDetails['refNo'] = $detail['invoiceNo'];
                        $methodEntryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;
                    } else if ($detail['credit'] == 0) {
                        $capital = Account::findOrFail($detail['transactionCategory']);
                        $capitalBalance = $capital->balance + ($detail['debit']);
                        $capital->balance = $capitalBalance;
                        $capital->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance = $accountFrom->balance + ($detail['debit']);
                        $accountFrom->balance = $accountFromBalance;
                        $accountFrom->save();

                        $entryDetails['debitAmount'] = 0.00;
                        $entryDetails['creditAmount'] = $detail['debit'];
                        $entryDetails['balance'] = $capitalBalance;
                        $entryDetails['account'] = $capital->id;
                        $entryDetails['vendor'] = null;
                        $entryDetails['client'] = null;
                        $entryDetails['subType'] = $detail['transactionSubCategory'];
                        $entryDetails['refNo'] = $detail['invoiceNo'];
                        $entryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;

                        $methodEntryDetails['creditAmount'] = 0.00;
                        $methodEntryDetails['debitAmount'] = $detail['debit'];
                        $methodEntryDetails['balance'] = $accountFromBalance;
                        $methodEntryDetails['account'] = $accountFrom->id;
                        $methodEntryDetails['vendor'] = null;
                        $methodEntryDetails['client'] = null;
                        $methodEntryDetails['subType'] = null;
                        $methodEntryDetails['refNo'] = $detail['invoiceNo'];
                        $methodEntryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;
                    }

                    $transactions[] = $entryDetails;
                    $transactions[] = $methodEntryDetails;
                }

                // expense
                if ($detail['transactionCategory'] == '5') {
                    // Check for tagged_services and set to null if not available
                    $tagged_services = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;

                    // Add tagged_services field to both entryDetails and methodEntryDetails
                    $entryDetails['tagged_services'] = $tagged_services;
                    $methodEntryDetails['tagged_services'] = $tagged_services;
                    $entryDetailsTwo['tagged_services'] = $tagged_services; // Add tagged_services to entryDetailsTwo as well

                    if ($detail['debit'] == 0) {
                        // Debit case: Expense and capital adjustments
                        $expense = Account::findOrFail($detail['transactionCategory']);
                        $expenseBalance = $expense->balance + 0 - ($detail['credit']);
                        $expense->balance = $expenseBalance;
                        $expense->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance = $accountFrom->balance + 0 - ($detail['credit']);
                        $accountFrom->balance = $accountFromBalance;
                        $accountFrom->save();

                        $capital = Account::findOrFail(4);
                        $capital_balance = $capital->balance + 0 - ($detail['credit']);
                        $capital->balance = $capital_balance;
                        $capital->save();

                        // Entry details setup for debit case
                        $entryDetails['creditAmount'] = 0.00;
                        $entryDetails['debitAmount'] = $detail['credit'];
                        $entryDetails['balance'] = $expenseBalance;
                        $entryDetails['account'] = $expense->id;
                        $entryDetails['vendor'] = null;
                        $entryDetails['client'] = null;
                        $entryDetails['subType'] = $detail['transactionSubCategory'];
                        $entryDetails['refNo'] = $detail['invoiceNo'];

                        $entryDetailsTwo['creditAmount'] = 0.00;
                        $entryDetailsTwo['debitAmount'] = $detail['credit'];
                        $entryDetailsTwo['balance'] = $capital_balance;
                        $entryDetailsTwo['account'] = $capital->id;
                        $entryDetailsTwo['vendor'] = null;
                        $entryDetailsTwo['client'] = null;
                        $entryDetailsTwo['subType'] = $detail['transactionSubCategory'];
                        $entryDetailsTwo['refNo'] = $detail['invoiceNo'];

                        $methodEntryDetails['debitAmount'] = 0.00;
                        $methodEntryDetails['creditAmount'] = $detail['credit'];
                        $methodEntryDetails['balance'] = $accountFromBalance;
                        $methodEntryDetails['account'] = $accountFrom->id;
                        $methodEntryDetails['vendor'] = null;
                        $methodEntryDetails['client'] = null;
                        $methodEntryDetails['subType'] = null;
                        $methodEntryDetails['refNo'] = $detail['invoiceNo'];
                    } elseif ($detail['credit'] == 0) {
                        // Credit case: Expense and capital adjustments
                        $expense = Account::findOrFail($detail['transactionCategory']);
                        $expenseBalance = $expense->balance + ($detail['debit']);
                        $expense->balance = $expenseBalance;
                        $expense->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance = $accountFrom->balance + ($detail['debit']);
                        $accountFrom->balance = $accountFromBalance;
                        $accountFrom->save();

                        $capital = Account::findOrFail(4);
                        $capital_balance = $capital->balance + ($detail['debit']);
                        $capital->balance = $capital_balance;
                        $capital->save();

                        // Entry details setup for credit case
                        $entryDetails['debitAmount'] = 0.00;
                        $entryDetails['creditAmount'] = $detail['debit'];
                        $entryDetails['balance'] = $expenseBalance;
                        $entryDetails['account'] = $expense->id;
                        $entryDetails['vendor'] = null;
                        $entryDetails['client'] = null;
                        $entryDetails['subType'] = $detail['transactionSubCategory'];
                        $entryDetails['refNo'] = $detail['invoiceNo'];

                        $entryDetailsTwo['debitAmount'] = 0.00;
                        $entryDetailsTwo['creditAmount'] = $detail['debit'];
                        $entryDetailsTwo['balance'] = $capital_balance;
                        $entryDetailsTwo['account'] = $capital->id;
                        $entryDetailsTwo['vendor'] = null;
                        $entryDetailsTwo['client'] = null;
                        $entryDetailsTwo['subType'] = $detail['transactionSubCategory'];
                        $entryDetailsTwo['refNo'] = $detail['invoiceNo'];

                        $methodEntryDetails['creditAmount'] = 0.00;
                        $methodEntryDetails['debitAmount'] = $detail['debit'];
                        $methodEntryDetails['balance'] = $accountFromBalance;
                        $methodEntryDetails['account'] = $accountFrom->id;
                        $methodEntryDetails['vendor'] = null;
                        $methodEntryDetails['client'] = null;
                        $methodEntryDetails['subType'] = null;
                        $methodEntryDetails['refNo'] = $detail['invoiceNo'];
                    }

                    // Add the entries to the transactions array
                    $transactions[] = $entryDetails;
                    $transactions[] = $methodEntryDetails;
                    $transactions[] = $entryDetailsTwo;
                }



                // loan
                if ($detail['transactionCategory'] == '12') {
                    // Handle case where debit is 0
                    if ($detail['debit'] == 0) {
                        $expense = Account::findOrFail($detail['transactionCategory']);
                        $expenseBalance = $expense->balance + 0 - ($detail['credit']);
                        $expense->balance = $expenseBalance;
                        $expense->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance = $accountFrom->balance + 0 - ($detail['credit']);
                        $accountFrom->balance = $accountFromBalance;
                        $accountFrom->save();

                        $entryDetails['creditAmount'] = 0.00;
                        $entryDetails['debitAmount'] = $detail['credit'];
                        $entryDetails['balance'] = $expenseBalance;
                        $entryDetails['account'] = $expense->id;
                        $entryDetails['vendor'] = null;
                        $entryDetails['client'] = null;
                        $entryDetails['subType'] = $detail['transactionSubCategory'];
                        $entryDetails['refNo'] = $detail['invoiceNo'];
                        $entryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;

                        $methodEntryDetails['debitAmount'] = 0.00;
                        $methodEntryDetails['creditAmount'] = $detail['credit'];
                        $methodEntryDetails['balance'] = $accountFromBalance;
                        $methodEntryDetails['account'] = $accountFrom->id;
                        $methodEntryDetails['vendor'] = null;
                        $methodEntryDetails['client'] = null;
                        $methodEntryDetails['subType'] = null;
                        $methodEntryDetails['refNo'] = $detail['invoiceNo'];
                        $methodEntryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;
                    }
                    // Handle case where credit is 0
                    else if ($detail['credit'] == 0) {
                        $expense = Account::findOrFail($detail['transactionCategory']);
                        $expenseBalance = $expense->balance + ($detail['debit']);
                        $expense->balance = $expenseBalance;
                        $expense->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance = $accountFrom->balance + ($detail['debit']);
                        $accountFrom->balance = $accountFromBalance;
                        $accountFrom->save();

                        $entryDetails['debitAmount'] = 0.00;
                        $entryDetails['creditAmount'] = $detail['debit'];
                        $entryDetails['balance'] = $expenseBalance;
                        $entryDetails['account'] = $expense->id;
                        $entryDetails['vendor'] = null;
                        $entryDetails['client'] = null;
                        $entryDetails['subType'] = $detail['transactionSubCategory'];
                        $entryDetails['refNo'] = $detail['invoiceNo'];
                        $entryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;

                        $methodEntryDetails['creditAmount'] = 0.00;
                        $methodEntryDetails['debitAmount'] = $detail['debit'];
                        $methodEntryDetails['balance'] = $accountFromBalance;
                        $methodEntryDetails['account'] = $accountFrom->id;
                        $methodEntryDetails['vendor'] = null;
                        $methodEntryDetails['client'] = null;
                        $methodEntryDetails['subType'] = null;
                        $methodEntryDetails['refNo'] = $detail['invoiceNo'];
                        $methodEntryDetails['tagged_services'] = !empty($detail['tagged_services']) ? json_encode($detail['tagged_services']) : null;
                    }

                    // Add entry details to transactions array
                    $transactions[] = $entryDetails;
                    $transactions[] = $methodEntryDetails;
                }

            }
            Transaction::insert($transactions);
            DB::commit();

            return redirect()->route('payment.index')->with('success', 'Transaction created successfully');
        } catch (\Exception $e) {
            dd($e);
            DB::rollback();
            return redirect()->route('payment.create')->with('error', 'Failed to create transaction');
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
