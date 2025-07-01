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
            $startDate = request()->query('from') ?: Carbon::now()->subDays(30)->format('Y-m-d');
            $endDate = request()->query('to') ?: Carbon::now()->format('Y-m-d');

            // If the from and to date are the same, adjust the end date to be the end of the day
            if ($startDate === $endDate) {
                $endDate = Carbon::parse($endDate)->endOfDay()->format('Y-m-d H:i:s');
            } else {
                // Adjust the end date to be the end of the day for a general range
                $endDate = Carbon::parse($endDate)->endOfDay()->format('Y-m-d H:i:s');
            }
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
            foreach ($groupedTransactions as $transaction) {
                foreach ($subNames as $subName) {
                    if ((string) $transaction->subType === (string) $subName['id']) {
                        // Check if the purpose already exists in the expenses array
                        $existingExpense = collect($expenses)->firstWhere('purpose', $subName['name']);

                        if ($existingExpense) {
                            // If it exists, add the total to the existing expense
                            $existingExpense['total'] += $transaction->total_debitAmount;
                        } else {
                            // If it doesn't exist, add a new entry
                            $expenses[] = [
                                'purpose' => $subName['name'],  // Map 'name' from subNames
                                'total' => $transaction->total_debitAmount, // Total debitAmount
                            ];
                        }
                        break; // Stop inner loop once match is found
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

        }

        $startDate = request()->query('from') ?: Carbon::now()->subDays(30)->format('Y-m-d');
        $endDate = request()->query('to') ?: Carbon::now()->format('Y-m-d');

        // If the from and to date are the same, adjust the end date to be the end of the day
        if ($startDate === $endDate) {
            $endDate = Carbon::parse($endDate)->endOfDay()->format('Y-m-d H:i:s');
        } else {
            // Adjust the end date to be the end of the day for a general range
            $endDate = Carbon::parse($endDate)->endOfDay()->format('Y-m-d H:i:s');
        }
        // Fetch services and transactions
        $services = Service::with('client', 'addedBy')
        ->whereBetween('issueDate', [$startDate, $endDate])  // Filter by date range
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
            // Added: Initialize serviceNames array to store service names from the services table
            $serviceNames = [];
            if (!empty($taggedServices)) {
                // Modified: Updated query to select both client name and service name for tagged services
                $serviceData = DB::table('services')
                    ->select('clients.name as client_name', 'services.service as service_name')
                    ->join('clients', 'services.client', '=', 'clients.id')
                    ->whereIn('services.id', $taggedServices)
                    ->distinct()
                    ->get();
                
                // Modified: Extract unique client names from serviceData
                $clientNames = $serviceData->pluck('client_name')->unique()->toArray();
                // Added: Extract unique service names from serviceData
                $serviceNames = $serviceData->pluck('service_name')->unique()->toArray();
            }
            $transaction->client_names = $clientNames;
            // Added: Attach service_names to the transaction object
            $transaction->service_names = $serviceNames;
            return $transaction;
        });
        

    // Map transactions to services
    $services = $services->map(function ($service) use ($transactions) {
        $matchingTransaction = $transactions->first(function ($transaction) use ($service) {
            if ($transaction->tagged_services) {
                $taggedServices = json_decode($transaction->tagged_services, true);
                return is_array($taggedServices) &&
                    in_array($service->id, $taggedServices) &&
                    $transaction->client == $service->client;
            }
            return false;
        });

        $creditAmount = $matchingTransaction->creditAmount ?? 0;

        if ($creditAmount >= $service->sale) {
            $service->payment_status = ucwords('paid');
        } elseif ($creditAmount < $service->sale && $creditAmount > 0) {
            $service->payment_status = ucwords('partial paid');
        } else {
            $service->payment_status = ucwords('not paid');
        }

        $service->payment_amount = $creditAmount;

        return $service;
    });
        // $totalProfit = Service::selectRaw('SUM(sale) - SUM(cost) AS profit')->first()->profit;

    // BEGIN: Calculate client due durations within the date range
        $clientDurations = Service::select('client')
            ->selectRaw('MIN(issueDate) as oldest_issue_date')
            ->whereNotNull('issueDate')
            ->whereBetween('issueDate', [$startDate, $endDate]) // Respect the dashboard date range
            ->groupBy('client')
            ->get()
            ->map(function ($service) {
                $oldestDate = Carbon::parse($service->oldest_issue_date, 'Asia/Dhaka');
                $currentDate = Carbon::now('Asia/Dhaka'); // 2025-06-29 11:29:00 +06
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

        return Inertia::render('Dashboard', ['totalClient'=>$totalClientCount,'totalVendor'=>$totalVendorCount, 'total_pending_service'=>$total_pending_service, 'total_approved_service'=>$total_approved_service, 'total_rejected_service'=>$total_rejected_service, 'total_payable_amount'=>$total_payable_amount,  'services' => $services, 'total_receivable_amount'=>$total_receivable_amount, 'total_expense'=>$total_expense, 'current_balance'=>$current_balance, 'visa_payable'=> $visa_payable, 'visa_receivable'=> $visa_receivable, 'payable_vendor_wise'=> $payable_vendor_wise, 'receivable_client_wise'=> $receivable_client_wise, 'expenses'=>$expenses, 'total_submitted_service'=>$total_submitted_service,
        'clientDurations' => $clientDurations, // Added to dashboard data
        "transactions"=>$transactions,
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
