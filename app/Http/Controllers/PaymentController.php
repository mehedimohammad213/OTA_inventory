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
    public function index()
    {
        $transactions=Transaction::with('client','vendor','account')
        ->whereIn('type', ['Visa Payment', 'Payment'])
        ->orderBy('created_at', 'desc')
        ->get();
        return Inertia::render('Payment/Index', ['transactions'=>$transactions]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $clients=Client::all();
        $vendors=Vendor::all();
        $services = Service::where('status', 'APPROVED')
                                ->with('client', 'client')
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
                        $entryDetails['tagged_services'] = json_encode($detail['tagged_services']);
                        $methodEntryDetails['tagged_services'] = json_encode($detail['tagged_services']);

                        $entryDetails['type']='Visa Payment';
                        $entryDetails['balance']=$clientBalance;
                        $entryDetails['client']=$client->id;
                        $entryDetails['vendor']=null;
                        $entryDetails['account']=null;
                        $entryDetails['subType']=null;
                        $entryDetails['refNo']=$detail['invoiceNo'];

                        $methodEntryDetails['creditAmount']=$detail['credit'];
                        $entryDetails['tagged_services'] = json_encode($detail['tagged_services']);
                        $methodEntryDetails['tagged_services'] = json_encode($detail['tagged_services']);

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
                        $entryDetails['tagged_services'] = json_encode($detail['tagged_services']);
                        $methodEntryDetails['tagged_services'] = json_encode($detail['tagged_services']);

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
                        $entryDetails['tagged_services'] = json_encode($detail['tagged_services']);
                        $methodEntryDetails['tagged_services'] = json_encode($detail['tagged_services']);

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
                if($detail['transactionCategory']=='2'){
                    if($detail['debit']==0){
                        $vendor = Vendor::findOrFail($detail['transactionSubCategory']);
                        $vendorBalance=$vendor->balance+0-($detail['credit']);
                        $vendor->balance=$vendorBalance;
                        $vendor->save();

                        $account = Account::findOrFail($request->input('mode'));
                        $accountBalance=$account->balance+0-($detail['credit']);
                        $account->balance=$accountBalance;
                        $account->save();

                        $entryDetails['creditAmount']=0.00;
                        $entryDetails['debitAmount']=$detail['credit'];
                        $entryDetails['balance']=$vendorBalance;
                        $entryDetails['vendor']=$vendor->id;
                        $entryDetails['type']='Visa Payment';
                        $entryDetails['account']=null;
                        $entryDetails['client']=null;
                        $entryDetails['subType']=null;
                        $entryDetails['refNo']=$detail['invoiceNo'];

                        $methodEntryDetails['debitAmount']=0.00;
                        $methodEntryDetails['creditAmount']=$detail['credit'];
                        $methodEntryDetails['balance']=$accountBalance;
                        $methodEntryDetails['account']=$account->id;
                        $methodEntryDetails['vendor']=null;
                        $methodEntryDetails['client']=null;
                        $methodEntryDetails['subType']=null;
                        $methodEntryDetails['refNo']=$detail['invoiceNo'];
                    }
                    else if($detail['credit']==0){
                        $vendor = Vendor::findOrFail($detail['transactionSubCategory']);
                        $vendorBalance=$vendor->balance+($detail['debit']);
                        $vendor->balance=$vendorBalance;
                        $vendor->save();

                        $account = Account::findOrFail($request->input('mode'));
                        $accountBalance=$account->balance+($detail['debit']);
                        $account->balance=$accountBalance;
                        $account->save();

                        $entryDetails['debitAmount']=0.00;
                        $entryDetails['creditAmount']=$detail['debit'];
                        $entryDetails['balance']=$vendorBalance;
                        $entryDetails['vendor']=$vendor->id;
                        $entryDetails['type']='Visa Payment';
                        $entryDetails['account']=null;
                        $entryDetails['client']=null;
                        $entryDetails['subType']=null;
                        $entryDetails['refNo']=$detail['invoiceNo'];

                        $methodEntryDetails['creditAmount']=0.00;
                        $methodEntryDetails['debitAmount']=$detail['debit'];
                        $methodEntryDetails['balance']=$accountBalance;
                        $methodEntryDetails['account']=$account->id;
                        $methodEntryDetails['vendor']=null;
                        $methodEntryDetails['client']=null;
                        $methodEntryDetails['subType']=null;
                        $methodEntryDetails['refNo']=$detail['invoiceNo'];
                    }
                    // $vendor = Vendor::findOrFail($detail['transactionSubCategory']);
                    // $vendorBalance=$vendor->balance+($detail['amount']);
                    // $vendor->balance=$vendorBalance;
                    // $vendor->save();

                    // $account = Account::findOrFail($request->input('mode'));
                    // $accountBalance=$account->balance+($detail['amount']);
                    // $account->balance=$accountBalance;
                    // $account->save();

                    // $entryDetails['creditAmount']=0.00;
                    // $entryDetails['debitAmount']=$detail['amount'];
                    // $entryDetails['balance']=$vendorBalance;
                    // $entryDetails['vendor']=$vendor->id;
                    // $entryDetails['type']='Visa Payment';
                    // $entryDetails['account']=null;
                    // $entryDetails['client']=null;
                    // $entryDetails['subType']=null;
                    // $entryDetails['refNo']=$detail['invoiceNo'];

                    // $methodEntryDetails['debitAmount']=0.00;
                    // $methodEntryDetails['creditAmount']=$detail['amount'];
                    // $methodEntryDetails['balance']=$accountBalance;
                    // $methodEntryDetails['account']=$account->id;
                    // $methodEntryDetails['vendor']=null;
                    // $methodEntryDetails['client']=null;
                    // $methodEntryDetails['subType']=null;
                    // $methodEntryDetails['refNo']=$detail['invoiceNo'];

                    $transactions[] = $entryDetails;
                    $transactions[] = $methodEntryDetails;
                }
                // b2b
                if($detail['transactionCategory']=='3'){
                    if($detail['debit']==0){
                        $accountTo = Account::findOrFail($detail['transactionSubCategory']);
                        $accountToBalance=$accountTo->balance+0-($detail['credit']);
                        $accountTo->balance=$accountToBalance;
                        $accountTo->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance=$accountFrom->balance+0-($detail['credit']);
                        $accountFrom->balance=$accountFromBalance;
                        $accountFrom->save();

                        $entryDetails['debitAmount']=0.00;
                        $entryDetails['creditAmount']=$detail['credit'];
                        $entryDetails['balance']=$accountFromBalance;
                        $entryDetails['account']=$accountFrom->id;
                        $entryDetails['vendor']=null;
                        $entryDetails['client']=null;
                        $entryDetails['subType']=null;
                        $entryDetails['refNo']=$detail['invoiceNo'];

                        $methodEntryDetails['creditAmount']=0.00;
                        $methodEntryDetails['debitAmount']=$detail['credit'];
                        $methodEntryDetails['balance']=$accountToBalance;
                        $methodEntryDetails['account']=$accountTo->id;
                        $methodEntryDetails['vendor']=null;
                        $methodEntryDetails['client']=null;
                        $methodEntryDetails['subType']=null;
                        $methodEntryDetails['refNo']=$detail['invoiceNo'];
                    }
                    else if($detail['credit']==0){
                        $accountTo = Account::findOrFail($detail['transactionSubCategory']);
                        $accountToBalance=$accountTo->balance+($detail['debit']);
                        $accountTo->balance=$accountToBalance;
                        $accountTo->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance=$accountFrom->balance+($detail['debit']);
                        $accountFrom->balance=$accountFromBalance;
                        $accountFrom->save();

                        $entryDetails['creditAmount']=0.00;
                        $entryDetails['debitAmount']=$detail['debit'];
                        $entryDetails['balance']=$accountFromBalance;
                        $entryDetails['account']=$accountFrom->id;
                        $entryDetails['vendor']=null;
                        $entryDetails['client']=null;
                        $entryDetails['subType']=null;
                        $entryDetails['refNo']=$detail['invoiceNo'];

                        $methodEntryDetails['debitAmount']=0.00;
                        $methodEntryDetails['creditAmount']=$detail['debit'];
                        $methodEntryDetails['balance']=$accountToBalance;
                        $methodEntryDetails['account']=$accountTo->id;
                        $methodEntryDetails['vendor']=null;
                        $methodEntryDetails['client']=null;
                        $methodEntryDetails['subType']=null;
                        $methodEntryDetails['refNo']=$detail['invoiceNo'];
                    }
                    // $accountTo = Account::findOrFail($detail['transactionSubCategory']);
                    // $accountToBalance=$accountTo->balance+($detail['amount']);
                    // $accountTo->balance=$accountToBalance;
                    // $accountTo->save();

                    // $accountFrom = Account::findOrFail($request->input('mode'));
                    // $accountFromBalance=$accountFrom->balance+($detail['amount']);
                    // $accountFrom->balance=$accountFromBalance;
                    // $accountFrom->save();

                    // $entryDetails['creditAmount']=0.00;
                    // $entryDetails['debitAmount']=$detail['amount'];
                    // $entryDetails['balance']=$accountFromBalance;
                    // $entryDetails['account']=$accountFrom->id;
                    // $entryDetails['vendor']=null;
                    // $entryDetails['client']=null;
                    // $entryDetails['subType']=null;
                    // $entryDetails['refNo']=$detail['invoiceNo'];

                    // $methodEntryDetails['debitAmount']=0.00;
                    // $methodEntryDetails['creditAmount']=$detail['amount'];
                    // $methodEntryDetails['balance']=$accountToBalance;
                    // $methodEntryDetails['account']=$accountTo->id;
                    // $methodEntryDetails['vendor']=null;
                    // $methodEntryDetails['client']=null;
                    // $methodEntryDetails['subType']=null;
                    // $methodEntryDetails['refNo']=$detail['invoiceNo'];

                    $transactions[] = $entryDetails;
                    $transactions[] = $methodEntryDetails;
                }
                // capital
                if($detail['transactionCategory']=='4'){
                    if($detail['debit']==0){
                        $capital = Account::findOrFail($detail['transactionCategory']);
                        $capitalBalance=$capital->balance+0-($detail['credit']);
                        $capital->balance=$capitalBalance;
                        $capital->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance=$accountFrom->balance+0-($detail['credit']);
                        $accountFrom->balance=$accountFromBalance;
                        $accountFrom->save();

                        $entryDetails['creditAmount']=0.00;
                        $entryDetails['debitAmount']=$detail['credit'];
                        $entryDetails['balance']=$capitalBalance;
                        $entryDetails['account']=$capital->id;
                        $entryDetails['vendor']=null;
                        $entryDetails['client']=null;
                        $entryDetails['subType']=null;
                        $entryDetails['refNo']=$detail['invoiceNo'];

                        $methodEntryDetails['debitAmount']=0.00;
                        $methodEntryDetails['creditAmount']=$detail['credit'];
                        $methodEntryDetails['balance']=$accountFromBalance;
                        $methodEntryDetails['account']=$accountFrom->id;
                        $methodEntryDetails['vendor']=null;
                        $methodEntryDetails['client']=null;
                        $methodEntryDetails['subType']=null;
                        $methodEntryDetails['refNo']=$detail['invoiceNo'];
                    }
                    else if($detail['credit']==0){
                        $capital = Account::findOrFail($detail['transactionCategory']);
                        $capitalBalance=$capital->balance+($detail['debit']);
                        $capital->balance=$capitalBalance;
                        $capital->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance=$accountFrom->balance+($detail['debit']);
                        $accountFrom->balance=$accountFromBalance;
                        $accountFrom->save();

                        $entryDetails['debitAmount']=0.00;
                        $entryDetails['creditAmount']=$detail['debit'];
                        $entryDetails['balance']=$capitalBalance;
                        $entryDetails['account']=$capital->id;
                        $entryDetails['vendor']=null;
                        $entryDetails['client']=null;
                        $entryDetails['subType']=null;
                        $entryDetails['refNo']=$detail['invoiceNo'];

                        $methodEntryDetails['creditAmount']=0.00;
                        $methodEntryDetails['debitAmount']=$detail['debit'];
                        $methodEntryDetails['balance']=$accountFromBalance;
                        $methodEntryDetails['account']=$accountFrom->id;
                        $methodEntryDetails['vendor']=null;
                        $methodEntryDetails['client']=null;
                        $methodEntryDetails['subType']=null;
                        $methodEntryDetails['refNo']=$detail['invoiceNo'];
                    }
                    // $capital = Account::findOrFail($detail['transactionCategory']);
                    // $capitalBalance=$capital->balance+($detail['amount']);
                    // $capital->balance=$capitalBalance;
                    // $capital->save();

                    // $accountFrom = Account::findOrFail($request->input('mode'));
                    // $accountFromBalance=$accountFrom->balance+($detail['amount']);
                    // $accountFrom->balance=$accountFromBalance;
                    // $accountFrom->save();

                    // $entryDetails['creditAmount']=0.00;
                    // $entryDetails['debitAmount']=$detail['amount'];
                    // $entryDetails['balance']=$capitalBalance;
                    // $entryDetails['account']=$capital->id;
                    // $entryDetails['vendor']=null;
                    // $entryDetails['client']=null;
                    // $entryDetails['subType']=null;
                    // $entryDetails['refNo']=$detail['invoiceNo'];

                    // $methodEntryDetails['debitAmount']=0.00;
                    // $methodEntryDetails['creditAmount']=$detail['amount'];
                    // $methodEntryDetails['balance']=$accountFromBalance;
                    // $methodEntryDetails['account']=$accountFrom->id;
                    // $methodEntryDetails['vendor']=null;
                    // $methodEntryDetails['client']=null;
                    // $methodEntryDetails['subType']=null;
                    // $methodEntryDetails['refNo']=$detail['invoiceNo'];

                    $transactions[] = $entryDetails;
                    $transactions[] = $methodEntryDetails;
                }
                // expense
                if($detail['transactionCategory']=='5'){
                    if($detail['debit']==0){
                        $expense = Account::findOrFail($detail['transactionCategory']);
                        $expenseBalance=$expense->balance+0-($detail['credit']);
                        $expense->balance=$expenseBalance;
                        $expense->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance=$accountFrom->balance+0-($detail['credit']);
                        $accountFrom->balance=$accountFromBalance;
                        $accountFrom->save();

                        $capital = Account::findOrFail(4);
                        $capital_balance=$capital->balance+0-($detail['credit']);
                        $capital->balance=$capital_balance;
                        $capital->save();

                        $entryDetails['creditAmount']=0.00;
                        $entryDetails['debitAmount']=$detail['credit'];
                        $entryDetails['balance']=$expenseBalance;
                        $entryDetails['account']=$expense->id;
                        $entryDetails['vendor']=null;
                        $entryDetails['client']=null;
                        $entryDetails['subType']=$detail['transactionSubCategory'];
                        $entryDetails['refNo']=$detail['invoiceNo'];

                        $entryDetailsTwo['creditAmount']=0.00;
                        $entryDetailsTwo['debitAmount']=$detail['credit'];
                        $entryDetailsTwo['balance']=$capital_balance;
                        $entryDetailsTwo['account']=$capital->id;
                        $entryDetailsTwo['vendor']=null;
                        $entryDetailsTwo['client']=null;
                        $entryDetailsTwo['subType']=$detail['transactionSubCategory'];
                        $entryDetailsTwo['refNo']=$detail['invoiceNo'];

                        $methodEntryDetails['debitAmount']=0.00;
                        $methodEntryDetails['creditAmount']=$detail['credit'];
                        $methodEntryDetails['balance']=$accountFromBalance;
                        $methodEntryDetails['account']=$accountFrom->id;
                        $methodEntryDetails['vendor']=null;
                        $methodEntryDetails['client']=null;
                        $methodEntryDetails['subType']=null;
                        $methodEntryDetails['refNo']=$detail['invoiceNo'];
                    }
                    else if($detail['credit']==0){
                        $expense = Account::findOrFail($detail['transactionCategory']);
                        $expenseBalance=$expense->balance+($detail['debit']);
                        $expense->balance=$expenseBalance;
                        $expense->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance=$accountFrom->balance+($detail['debit']);
                        $accountFrom->balance=$accountFromBalance;
                        $accountFrom->save();

                        $capital = Account::findOrFail(4);
                        $capital_balance=$capital->balance+($detail['debit']);
                        $capital->balance=$capital_balance;
                        $capital->save();

                        $entryDetails['debitAmount']=0.00;
                        $entryDetails['creditAmount']=$detail['debit'];
                        $entryDetails['balance']=$expenseBalance;
                        $entryDetails['account']=$expense->id;
                        $entryDetails['vendor']=null;
                        $entryDetails['client']=null;
                        $entryDetails['subType']=$detail['transactionSubCategory'];
                        $entryDetails['refNo']=$detail['invoiceNo'];

                        $entryDetailsTwo['debitAmount']=0.00;
                        $entryDetailsTwo['creditAmount']=$detail['debit'];
                        $entryDetailsTwo['balance']=$capital_balance;
                        $entryDetailsTwo['account']=$capital->id;
                        $entryDetailsTwo['vendor']=null;
                        $entryDetailsTwo['client']=null;
                        $entryDetailsTwo['subType']=$detail['transactionSubCategory'];
                        $entryDetailsTwo['refNo']=$detail['invoiceNo'];

                        $methodEntryDetails['creditAmount']=0.00;
                        $methodEntryDetails['debitAmount']=$detail['debit'];
                        $methodEntryDetails['balance']=$accountFromBalance;
                        $methodEntryDetails['account']=$accountFrom->id;
                        $methodEntryDetails['vendor']=null;
                        $methodEntryDetails['client']=null;
                        $methodEntryDetails['subType']=null;
                        $methodEntryDetails['refNo']=$detail['invoiceNo'];
                    }
                    // $expense = Account::findOrFail($detail['transactionCategory']);
                    // $expenseBalance=$expense->balance+($detail['amount']);
                    // $expense->balance=$expenseBalance;
                    // $expense->save();

                    // $accountFrom = Account::findOrFail($request->input('mode'));
                    // $accountFromBalance=$accountFrom->balance+($detail['amount']);
                    // $accountFrom->balance=$accountFromBalance;
                    // $accountFrom->save();

                    // $entryDetails['creditAmount']=0.00;
                    // $entryDetails['debitAmount']=$detail['amount'];
                    // $entryDetails['balance']=$expenseBalance;
                    // $entryDetails['account']=$expense->id;
                    // $entryDetails['vendor']=null;
                    // $entryDetails['client']=null;
                    // $entryDetails['subType']=$detail['transactionSubCategory'];
                    // $entryDetails['refNo']=$detail['invoiceNo'];

                    // $methodEntryDetails['debitAmount']=0.00;
                    // $methodEntryDetails['creditAmount']=$detail['amount'];
                    // $methodEntryDetails['balance']=$accountFromBalance;
                    // $methodEntryDetails['account']=$accountFrom->id;
                    // $methodEntryDetails['vendor']=null;
                    // $methodEntryDetails['client']=null;
                    // $methodEntryDetails['subType']=null;
                    // $methodEntryDetails['refNo']=$detail['invoiceNo'];

                    $transactions[] = $entryDetails;
                    $transactions[] = $methodEntryDetails;
                    $transactions[] = $entryDetailsTwo;
                }
                // loan
                if($detail['transactionCategory']=='12'){
                    if($detail['debit']==0){
                        $expense = Account::findOrFail($detail['transactionCategory']);
                        $expenseBalance=$expense->balance+0-($detail['credit']);
                        $expense->balance=$expenseBalance;
                        $expense->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance=$accountFrom->balance+0-($detail['credit']);
                        $accountFrom->balance=$accountFromBalance;
                        $accountFrom->save();

                        $entryDetails['creditAmount']=0.00;
                        $entryDetails['debitAmount']=$detail['credit'];
                        $entryDetails['balance']=$expenseBalance;
                        $entryDetails['account']=$expense->id;
                        $entryDetails['vendor']=null;
                        $entryDetails['client']=null;
                        $entryDetails['subType']=$detail['transactionSubCategory'];
                        $entryDetails['refNo']=$detail['invoiceNo'];

                        $methodEntryDetails['debitAmount']=0.00;
                        $methodEntryDetails['creditAmount']=$detail['credit'];
                        $methodEntryDetails['balance']=$accountFromBalance;
                        $methodEntryDetails['account']=$accountFrom->id;
                        $methodEntryDetails['vendor']=null;
                        $methodEntryDetails['client']=null;
                        $methodEntryDetails['subType']=null;
                        $methodEntryDetails['refNo']=$detail['invoiceNo'];
                    }
                    else if($detail['credit']==0){
                        $expense = Account::findOrFail($detail['transactionCategory']);
                        $expenseBalance=$expense->balance+($detail['debit']);
                        $expense->balance=$expenseBalance;
                        $expense->save();

                        $accountFrom = Account::findOrFail($request->input('mode'));
                        $accountFromBalance=$accountFrom->balance+($detail['debit']);
                        $accountFrom->balance=$accountFromBalance;
                        $accountFrom->save();

                        $entryDetails['debitAmount']=0.00;
                        $entryDetails['creditAmount']=$detail['debit'];
                        $entryDetails['balance']=$expenseBalance;
                        $entryDetails['account']=$expense->id;
                        $entryDetails['vendor']=null;
                        $entryDetails['client']=null;
                        $entryDetails['subType']=$detail['transactionSubCategory'];
                        $entryDetails['refNo']=$detail['invoiceNo'];

                        $methodEntryDetails['creditAmount']=0.00;
                        $methodEntryDetails['debitAmount']=$detail['debit'];
                        $methodEntryDetails['balance']=$accountFromBalance;
                        $methodEntryDetails['account']=$accountFrom->id;
                        $methodEntryDetails['vendor']=null;
                        $methodEntryDetails['client']=null;
                        $methodEntryDetails['subType']=null;
                        $methodEntryDetails['refNo']=$detail['invoiceNo'];
                    }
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
