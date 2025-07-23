<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use App\Models\Client;
use App\Models\Vendor;
use App\Models\Service;
use App\Models\Account;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class DashboardController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        \Log::info('Dashboard index called with query:', $request->all());

        // Redirect to desired URL if no query parameters
        if (!$request->query()) {
            \Log::info('No query parameters, redirecting to /dashboard?from=&to=&firstLoad=true');
            return redirect()->route('dashboard', ['from' => '', 'to' => '', 'firstLoad' => 'true']);
        }

        $isFirstLoad = $request->query('firstLoad') === 'true';
        $from = $request->query('from', '');
        $to = $request->query('to', '');
        // Default date range for general data (last 24 hours if no valid dates)
        $startDate = $from ?: Carbon::now()->subHours(24)->format('Y-m-d H:i:s');
        $endDate = $to ?: Carbon::now()->format('Y-m-d H:i:s');

        // Adjust end date to end of day
        if ($startDate === $endDate) {
            $endDate = Carbon::parse($endDate)->endOfDay()->format('Y-m-d H:i:s');
        } else {
            $endDate = Carbon::parse($endDate)->endOfDay()->format('Y-m-d H:i:s');
        }

        // Use 30-day range for Dues tab when firstLoad=true
        $duesStartDate = $isFirstLoad ? Carbon::now()->subDays(30)->format('Y-m-d H:i:s') : $startDate;
        $duesEndDate = $isFirstLoad ? Carbon::now()->endOfDay()->format('Y-m-d H:i:s') : $endDate;
        $collection_data=[];
        $payout_data = [];
        $total_sale=0;
        $total_profit=0;

        if(Auth::user()->role=='USER' || Auth::user()->role=='AGENT'){
            $totalClientCount = Client::count();
            $total_submitted_service=0;
            if(Auth::user()->role == 'USER') {
                $total_pending_service = Service::where('status','PENDING')->where('addedBy', Auth::id())->count();
                $total_approved_service = Service::where('status','APPROVED')->where('addedBy', Auth::id())->count();
                $total_rejected_service = Service::where('status','REJECTED')->where('addedBy', Auth::id())->count();
            }
            else {
                $total_pending_service = Service::where('visa_status','PENDING')->where('addedBy', Auth::id())->count();
                $total_submitted_service = Service::where('visa_status','SUBMITTED')->where('addedBy', Auth::id())->count();
                $total_approved_service = Service::where('visa_status','REJECTED')->where('addedBy', Auth::id())->count();
                $total_rejected_service = Service::where('visa_status','REJECTED')->where('addedBy', Auth::id())->count();
            }

            

            // demo amount
            $totalVendorCount = 0;
            $total_payable_amount=0;
            $total_receivable_amount=0;
            $total_expense=0;
            $current_balance=0;
            $visa_payable=0;
            $visa_receivable=0;
            $payable_vendor_wise=[];
            $receivable_client_wise=[];

            $expenses = [];
            // demo amount end
        }
        // else if(Auth::user()->role=='ACCOUNTANT'){
        //     $totalClientCount = Client::count();
        //     $totalVendorCount = Vendor::count();
        //     $total_pending_service = Service::where('status','PENDING')->count();
        //     $total_approved_service = Service::where('status','APPROVED')->count();
        //     $total_rejected_service = Service::where('status','REJECTED')->count();

        //     $vendorsData = Vendor::select('vendors.id', 'vendors.name as name', 'vendors.category')
        //     ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
        //     // ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
        //     ->groupBy('vendors.id', 'vendors.name', 'vendors.category')
        //     ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
        //     ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
        //     ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
        //     ->get();

        //     $total_payable_amount = $vendorsData->sum('balance');

        //     $clientsData = Client::select('clients.id', 'clients.name as name')
        //     ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
        //     // ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
        //     ->groupBy('clients.id', 'clients.name')
        //     ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
        //     ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
        //     ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
        //     ->get();

        //     $total_receivable_amount = $clientsData->sum('balance');

        //     // $total_expense=0;
        //     $accountId = 5;
        //     $accountData = Account::select('accounts.id', 'accounts.name as name')
        //         ->leftJoin('transactions as t', 'accounts.id', '=', 't.account')
        //         ->where('accounts.id', $accountId)
        //         ->groupBy('accounts.id', 'accounts.name')
        //         ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
        //         ->first();

        //     if ($accountData) {
        //         $total_expense = $accountData->balance;
        //     } else {
        //         $total_expense=0;
        //     }

        //     // demo amount
        //     $current_balance=0;
        //     $visa_payable=0;
        //     $visa_receivable=0;
        //     $payable_vendor_wise=[];
        //     $receivable_client_wise=[];

        //     $expenses = [];
        //     // demo amount end
        // }
        else if(Auth::user()->role=='ADMIN' || Auth::user()->role=='ACCOUNTANT'){
            // demo amount
            $totalClientCount = 0;
            $totalVendorCount = 0;
            $total_pending_service = 0;
            $total_approved_service = 0;
            $total_rejected_service = 0;
            $total_submitted_service=0;

            $expenses = [];

            // demo amount end
            // $startDate = request()->query('from');
            // $endDate = request()->query('to');
          // Default date range for general data (last 24 hours if no query parameters)
            // $startDate = $request->query('from') ?: Carbon::now()->subHours(24)->format('Y-m-d H:i:s');
            // $endDate = $request->query('to') ?: Carbon::now()->format('Y-m-d H:i:s');

            // // Adjust end date to end of day
            // if ($startDate === $endDate) {
            //     $endDate = Carbon::parse($endDate)->endOfDay()->format('Y-m-d H:i:s');
            // } else {
            //     $endDate = Carbon::parse($endDate)->endOfDay()->format('Y-m-d H:i:s');
            // }

            // // CHANGE: Added separate date range for Dues when firstLoad=true
            // // NEW: Use last 30 days for Dues if firstLoad=true, else use general date range
            // $duesStartDate = $isFirstLoad ? Carbon::now()->subDays(30)->format('Y-m-d H:i:s') : $startDate;
            // $duesEndDate = $isFirstLoad ? Carbon::now()->endOfDay()->format('Y-m-d H:i:s') : $endDate;
             // $current_balance=0;
            $accountId = 4;
            $accountData = Account::select('accounts.id', 'accounts.name as name')
                ->leftJoin('transactions as t', 'accounts.id', '=', 't.account')
                ->where('accounts.id', $accountId)
                ->groupBy('accounts.id', 'accounts.name')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
                ->first();

            if ($accountData) {
                $current_balance = $accountData->balance;
            } else {
                $current_balance=0;
            }

            // $total_expense = 0;
            $accountId = 5;

            // Filter for account balance with date range
            $accountData = Account::select('accounts.id', 'accounts.name as name')
                ->leftJoin('transactions as t', 'accounts.id', '=', 't.account')
                ->where('accounts.id', $accountId)
                ->groupBy('accounts.id', 'accounts.name')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
                ->when($startDate && $endDate, function($query) use ($startDate, $endDate) {
                    return $query->whereBetween('t.issueDate', [$startDate, $endDate]);
                })
                ->first();

                //Fetch all transactions for the expense account with detailed fields
           $transactions = Transaction::where('account', $accountId)
                ->whereBetween('issueDate', [$startDate, $endDate])
                ->select('id', 'issueDate', 'transactionDetails', 'debitAmount', 'note', 'subType') 
                ->orderBy('issueDate', 'desc')
                ->get();

            // Grouped transactions filtered by date range
            $groupedTransactions = DB::table('transactions')
                ->select('subType', DB::raw('SUM(debitAmount) AS total_debitAmount'))
                ->when($startDate && $endDate, function($query) use ($startDate, $endDate) {
                    return $query->whereBetween('issueDate', [$startDate, $endDate]);
                })
                ->groupBy('subType', 'account')
                ->get();

            $account = DB::table('accounts')->where('id', $accountId)->first();

            // Convert the subNames JSON to an array
            $subNames = json_decode($account->subNames, true);
            $expenses = [];

            // Match transactions with subNames for purpose mapping
           // CHANGE: Map transactions to expenses with detailed transaction data
           foreach ($groupedTransactions as $transaction) {
                foreach ($subNames as $subName) {
                    if ((string)$transaction->subType === (string)$subName['id']) {
                        $relatedTransactions = $transactions->where('subType', $transaction->subType)->values();
                        $expenses[] = [
                            'purpose' => $subName['name'],
                            'transactions' => $relatedTransactions->map(function ($trans) {
                                return [
                                    'issue_date' => $trans->issueDate,
                                    'transaction_details' => $trans->transactionDetails, // Updated to match column name
                                    'amount' => $trans->debitAmount, // Updated to match column name
                                    'note' => $trans->note ?? 'N/A',
                                ];
                            })->all(),
                            'total' => $transaction->total_debitAmount,
                        ];
                        break;
                    }
                }
            }

            // Sort expenses in descending order of total
            usort($expenses, function ($a, $b) {
                return $b['total'] <=> $a['total'];
            });

            // Calculate total expense
            $total_expense = $accountData ? $accountData->balance : 0;
            // $visa_payable=0;
            // $visa_receivable=0;

            $vendorsData = Vendor::select('vendors.id', 'vendors.name as name', 'vendors.category')
            ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
            // ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
            ->groupBy('vendors.id', 'vendors.name', 'vendors.category')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
            ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->when($startDate && $endDate, function($query) use ($startDate, $endDate) {
                return $query->whereBetween('t.issueDate', [$startDate, $endDate]);
            })
            ->get();

            $total_payable_amount = $vendorsData->sum('balance');

            $vendorsDataTwo = Vendor::select('vendors.id', 'vendors.name as name', 'vendors.category')
            ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
            ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
            ->groupBy('vendors.id', 'vendors.name', 'vendors.category')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
            ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->when($startDate && $endDate, function($query) use ($startDate, $endDate) {
                return $query->whereBetween('t.issueDate', [$startDate, $endDate]);
            })
            ->get();

            $visa_payable = $vendorsDataTwo->sum('balance');

            $clientsData = Client::select('clients.id', 'clients.name as name', 'services.service')
            ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
            ->leftJoin('services', 'clients.id', '=', 'services.client')
            ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
            ->groupBy('clients.id', 'clients.name', 'services.service')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
            ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->when($startDate && $endDate, function($query) use ($startDate, $endDate) {
                return $query->whereBetween('t.issueDate', [$startDate, $endDate]);
            })
            ->get();


            $total_receivable_amount = $clientsData->sum('balance');

            $clientsDataTwo = Client::select('clients.id', 'clients.name as name')
            ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
            ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
            ->groupBy('clients.id', 'clients.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
            ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->when($startDate && $endDate, function($query) use ($startDate, $endDate) {
                return $query->whereBetween('t.issueDate', [$startDate, $endDate]);
            })
            ->get();

            $visa_receivable = $clientsDataTwo->sum('balance');

            $payable_vendor_wise=$vendorsData;
            $receivable_client_wise=$clientsData;

            $total_pending_service = Service::where('status', 'PENDING')
            ->when($startDate && $endDate, function($query) use ($startDate, $endDate) {
                return $query->whereBetween('created_at', [$startDate, $endDate]);
            })
            ->count();

        $total_approved_service = Service::where('status', 'APPROVED')
            ->when($startDate && $endDate, function($query) use ($startDate, $endDate) {
                return $query->whereBetween('created_at', [$startDate, $endDate]);
            })
            ->count();

        $total_rejected_service = Service::where('status', 'REJECTED')
            ->when($startDate && $endDate, function($query) use ($startDate, $endDate) {
                return $query->whereBetween('created_at', [$startDate, $endDate]);
            })
            ->count();

        $collection_data = DB::table('transactions as t')
            ->join('clients as c', 'c.id', '=', 't.client')
            ->select('c.name as name', DB::raw('SUM(t.creditAmount) as amount'))
            ->whereBetween('t.issueDate', [$startDate, $endDate])
            ->where('t.creditAmount', '>', 0)
            ->groupBy('c.id', 'c.name')
            ->orderByDesc('amount')
            ->get()
            ->map(function ($item) {
                $item->amount = (float) $item->amount;
                return $item;
            });
        
        $payout_data = DB::table('transactions as t')
            ->join('vendors as c', 'c.id', '=', 't.vendor')
            ->select('c.name as name', DB::raw('SUM(t.debitAmount) as amount'))
            ->whereBetween('t.issueDate', [$startDate, $endDate])
            ->where('t.debitAmount', '>', 0)
            ->groupBy('c.id', 'c.name')
            ->orderByDesc('amount')
            ->get()
            ->map(function ($item) {
                $item->amount = (float) $item->amount;
                return $item;
            });
        }

        $totals = DB::table('services')
            ->selectRaw('SUM(sale) as total_sale, SUM(profit) as total_profit')
            ->where('status', 'APPROVED')
            ->whereBetween('issueDate', [$startDate, $endDate])
            ->first();

        $total_sale=$totals->total_sale;
        $total_profit=$totals->total_profit;

        // $startDate = request()->query('from') ?: Carbon::now()->subDays(30)->format('Y-m-d');
        // $endDate = request()->query('to') ?: Carbon::now()->format('Y-m-d');

        // If the from and to date are the same, adjust the end date to be the end of the day
        if ($startDate === $endDate) {
            $endDate = Carbon::parse($endDate)->endOfDay()->format('Y-m-d H:i:s');
        } else {
            // Adjust the end date to be the end of the day for a general range
            $endDate = Carbon::parse($endDate)->endOfDay()->format('Y-m-d H:i:s');
        }
        // Fetch services and transactions
        $services = Service::with('client', 'addedBy')
            ->whereBetween('issueDate', [$duesStartDate, $duesEndDate])
            ->orderBy('id', 'desc')
            ->get();

    // Filter transactions by date range (assuming you have a `created_at` or `transaction_date` field for transactions)
    $transactions = DB::table('transactions')
        ->select('creditAmount', 'tagged_services', 'client', 'created_at', 'issueDate')  // Assuming there's a created_at field
        ->whereBetween('issueDate', [$startDate, $endDate])  // Filter by date range
        ->orderBy('id', 'desc')
        ->get();
// ADDED: Post-process transactions to fetch client names for tagged_services
      $transactions = $transactions->map(function ($transaction) {
    $taggedServices = json_decode($transaction->tagged_services, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        $taggedServices = [];
    }

    $clientNames = [];
    $serviceNames = [];
    $vendorNames = [];

    if (!empty($taggedServices)) {
        $serviceData = DB::table('services')
            ->select(
                'clients.name as client_name',
                'services.service as service_name',
                'vendors.name as vendor_name'
            )
            ->join('clients', 'services.client', '=', 'clients.id')
            ->join('vendors', 'services.vendor', '=', 'vendors.id') 
            ->whereIn('services.id', $taggedServices)
            ->distinct()
            ->get();

        $clientNames = $serviceData->pluck('client_name')->unique()->toArray();
        $serviceNames = $serviceData->pluck('service_name')->unique()->toArray();
        $vendorNames = $serviceData->pluck('vendor_name')->unique()->toArray(); 
    }

    $transaction->client_names = $clientNames;
    $transaction->service_names = $serviceNames;
    $transaction->vendor_names = $vendorNames; 

    return $transaction;
});
        

    // Map transactions to services
   $services = $services->map(function ($service) use ($transactions) {
    // Find all transactions tagged to this service and matching the client
    $matchingTransactions = $transactions->filter(function ($transaction) use ($service) {
        if ($transaction->tagged_services) {
            $taggedServices = json_decode($transaction->tagged_services, true);
            return is_array($taggedServices) &&
                in_array($service->id, $taggedServices) &&
                $transaction->client == $service->client;
        }
        return false;
    });

    // Sum the creditAmount of all matching transactions
    $totalPaid = $matchingTransactions->sum('creditAmount');

    // Calculate dues
    $dueAmount = $service->sale - $totalPaid;

    // Set payment status
    if ($totalPaid >= $service->sale) {
        $service->payment_status = ucwords('paid');
    } elseif ($totalPaid > 0 && $totalPaid < $service->sale) {
        $service->payment_status = ucwords('partial paid');
    } else {
        $service->payment_status = ucwords('not paid');
    }

    // Set payment_amount and dueAmount
    $service->payment_amount = $totalPaid;
    $service->dueAmount = max(0, $dueAmount); // Ensure non-negative

    return $service;
});
        // $totalProfit = Service::selectRaw('SUM(sale) - SUM(cost) AS profit')->first()->profit;
  // for initialization
        if(Auth::user()->role=='USER' || Auth::user()->role=='AGENT'){
            $duesStartDate= Carbon::now()->subDays(30)->format('Y-m-d H:i:s');
            $duesEndDate = Carbon::now()->endOfDay()->format('Y-m-d H:i:s');
            $groupedTransactions=[];
        }
        // for initialization end
    // BEGIN: Calculate client due durations within the date range
        $clientDurations = Service::select('client')
                ->selectRaw('MIN(issueDate) as oldest_issue_date')
                ->whereNotNull('issueDate')
                ->whereBetween('issueDate', [$duesStartDate, $duesEndDate]) // CHANGE: Use dues-specific date range
                ->groupBy('client')
                ->get()
                ->map(function ($service) {
                    $oldestDate = Carbon::parse($service->oldest_issue_date, 'Asia/Dhaka');
                    $currentDate = Carbon::now('Asia/Dhaka');
                    $duration = $oldestDate->diffInDays($currentDate);

                    $clientName = Client::find($service->client) ? Client::find($service->client)->name : 'Unknown';

                    return [
                        'client_id' => $service->client,
                        'client_name' => $clientName,
                        'oldest_issue_date' => $service->oldest_issue_date,
                        'duration_in_days' => $duration,
                    ];
                });
        // END: Calculate client due durations within the date range    

    // BEGIN: Calculate vendor due durations
    $vendorDurations = Service::select('services.vendor')
    ->selectRaw('MIN(services.issueDate) as oldest_issue_date')
    ->join('vendors', 'services.vendor', '=', 'vendors.id') // Ensure only valid vendors
    ->whereNotNull('services.issueDate')
    ->groupBy('services.vendor')
    ->get()
    ->map(function ($service) {
        $oldestDate = Carbon::parse($service->oldest_issue_date, 'Asia/Dhaka');
        $currentDate = Carbon::now('Asia/Dhaka');
        $duration = $oldestDate->diffInDays($currentDate);

        $vendor = Vendor::find($service->vendor);
        $vendorName = $vendor ? $vendor->name : 'Unknown';

        return [
            'vendor_id' => $service->vendor,
            'vendor_name' => $vendorName,
            'oldest_issue_date' => $service->oldest_issue_date,
            'duration_in_days' => $duration,
        ];
    });
        $vendorDurations = $vendorDurations->isEmpty() ? collect([]) : $vendorDurations;
        

    //Owners cash withdraw
      $OwnerCashWithdraw = DB::table('transactions')
    ->where('account', 4)
    ->where('subType', 2)
    ->whereBetween('issueDate', [$startDate, $endDate])
    ->selectRaw('COALESCE(SUM(debitAmount), 0) AS total')
    ->value('total');

    //others payout
    $OtherPayout = DB::table('transactions')
    ->where('account', 4)
    ->where('subType', 4)
    ->whereBetween('issueDate', [$startDate, $endDate])
    ->selectRaw('COALESCE(SUM(debitAmount), 0) AS total')
    ->value('total');


        return Inertia::render('Dashboard', ['totalClient'=>$totalClientCount,'totalVendor'=>$totalVendorCount, 'total_pending_service'=>$total_pending_service, 'total_approved_service'=>$total_approved_service, 'total_rejected_service'=>$total_rejected_service, 'total_payable_amount'=>$total_payable_amount,  'services' => $services, 'total_receivable_amount'=>$total_receivable_amount, 'total_expense'=>$total_expense, 'current_balance'=>$current_balance, 'visa_payable'=> $visa_payable, 'visa_receivable'=> $visa_receivable, 'payable_vendor_wise'=> $payable_vendor_wise, 'receivable_client_wise'=> $receivable_client_wise, 'expenses'=>$expenses, 'total_submitted_service'=>$total_submitted_service,
        'clientDurations' => $clientDurations,
        'vendorDurations' => $vendorDurations,
         // Added to dashboard data
        "transactions"=>$transactions,
        "groupedTransactions"=>$groupedTransactions,
        "ownrsCashWithdraw"=> $OwnerCashWithdraw ,
        "OtherPayout"=>$OtherPayout,
        'collection_data'=>$collection_data,
        'payout_data'=>$payout_data,
        'total_sale'=>$total_sale,
        'total_profit'=>$total_profit,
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
}
