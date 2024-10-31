<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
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
    public function index()
    {
        if (Auth::user()->role == 'USER') {
            $totalClientCount = Client::count();
            $total_pending_service = Service::where('status', 'PENDING')->where('addedBy', Auth::id())->count();
            $total_approved_service = Service::where('status', 'APPROVED')->where('addedBy', Auth::id())->count();
            $total_rejected_service = Service::where('status', 'REJECTED')->where('addedBy', Auth::id())->count();

            // demo amount
            $totalVendorCount = 0;
            $total_payable_amount = 0;
            $total_receivable_amount = 0;
            $total_expense = 0;
            $current_balance = 0;
            $visa_payable = 0;
            $visa_receivable = 0;
            $payable_vendor_wise = [];
            $receivable_client_wise = [];
            // demo amount end
        } else if (Auth::user()->role == 'ACCOUNTANT') {
            $totalClientCount = Client::count();
            $totalVendorCount = Vendor::count();
            $total_pending_service = Service::where('status', 'PENDING')->count();
            $total_approved_service = Service::where('status', 'APPROVED')->count();
            $total_rejected_service = Service::where('status', 'REJECTED')->count();

            $vendorsData = Vendor::select('vendors.id', 'vendors.name as name', 'vendors.category')
                ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
                // ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
                ->groupBy('vendors.id', 'vendors.name', 'vendors.category')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
                ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
                ->get();

            $total_payable_amount = $vendorsData->sum('balance');

            $clientsData = Client::select('clients.id', 'clients.name as name')
                ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
                // ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
                ->groupBy('clients.id', 'clients.name')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
                ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
                ->get();

            $total_receivable_amount = $clientsData->sum('balance');

            // $total_expense=0;
            $accountId = 5;
            $accountData = Account::select('accounts.id', 'accounts.name as name')
                ->leftJoin('transactions as t', 'accounts.id', '=', 't.account')
                ->where('accounts.id', $accountId)
                ->groupBy('accounts.id', 'accounts.name')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
                ->first();

            if ($accountData) {
                $total_expense = $accountData->balance;
            } else {
                $total_expense = 0;
            }

            // demo amount
            $current_balance = 0;
            $visa_payable = 0;
            $visa_receivable = 0;
            $payable_vendor_wise = [];
            $receivable_client_wise = [];
            // demo amount end
        } else if (Auth::user()->role == 'ADMIN') {
            // demo amount
            $totalClientCount = 0;
            $totalVendorCount = 0;
            $total_pending_service = 0;
            $total_approved_service = 0;
            $total_rejected_service = 0;
            // demo amount end

            // $current_balance=0;
            $accountId = 4;
            $accountData = Account::select('accounts.id', 'accounts.name as name', 'accounts.created_at')
                ->leftJoin('transactions as t', 'accounts.id', '=', 't.account')
                ->where('accounts.id', $accountId)
                ->groupBy('accounts.id', 'accounts.name', 'accounts.created_at')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
                // Today's balance
                ->selectRaw("COALESCE(SUM(CASE WHEN DATE(t.created_at) = ? THEN t.debitAmount - t.creditAmount ELSE 0 END), 0) AS todays_balance", [Carbon::today()->toDateString()])
                // This week's balance
                ->selectRaw("COALESCE(SUM(CASE WHEN DATE(t.created_at) BETWEEN ? AND ? THEN t.debitAmount - t.creditAmount ELSE 0 END), 0) AS weekly_balance", [Carbon::now()->startOfWeek()->toDateString(), Carbon::now()->endOfWeek()->toDateString()])
                // This month's balance
                ->selectRaw("COALESCE(SUM(CASE WHEN MONTH(t.created_at) = ? AND YEAR(t.created_at) = ? THEN t.debitAmount - t.creditAmount ELSE 0 END), 0) AS monthly_balance", [Carbon::now()->month, Carbon::now()->year])
                ->first();

            if ($accountData) {
                $current_balance = $accountData->balance;
                $created_at = $accountData->created_at;
                $todays_balance = $accountData->todays_balance;
                $weekly_balance = $accountData->weekly_balance;
                $monthly_balance = $accountData->monthly_balance;
            } else {
                $current_balance = 0;
                $created_at = null;
                $todays_balance = 0;
                $weekly_balance = 0;
                $monthly_balance = 0;
            }


            // $total_expense=0;
            $accountId = 5;
            $accountData = Account::select('accounts.id', 'accounts.name as name')
                ->leftJoin('transactions as t', 'accounts.id', '=', 't.account')
                ->where('accounts.id', $accountId)
                ->groupBy('accounts.id', 'accounts.name')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
                // Total expense for today
                ->selectRaw("COALESCE(SUM(CASE WHEN DATE(t.created_at) = ? THEN t.debitAmount - t.creditAmount ELSE 0 END), 0) AS todays_expense", [Carbon::today()->toDateString()])
                // Total expense for this month
                ->selectRaw("COALESCE(SUM(CASE WHEN MONTH(t.created_at) = ? AND YEAR(t.created_at) = ? THEN t.debitAmount - t.creditAmount ELSE 0 END), 0) AS monthly_expense", [Carbon::now()->month, Carbon::now()->year])
                // Total expense for this week
                ->selectRaw("COALESCE(SUM(CASE WHEN DATE(t.created_at) BETWEEN ? AND ? THEN t.debitAmount - t.creditAmount ELSE 0 END), 0) AS weekly_expense", [Carbon::now()->startOfWeek()->toDateString(), Carbon::now()->endOfWeek()->toDateString()])
                ->first();

            if ($accountData) {
                $total_expense = $accountData->balance;
                $todays_expense = $accountData->todays_expense;
                $monthly_expense = $accountData->monthly_expense;
                $weekly_expense = $accountData->weekly_expense;
            } else {
                $total_expense = 0;
                $todays_expense = 0;
                $monthly_expense = 0;
                $weekly_expense = 0;
            }


            // $visa_payable=0;
            // $visa_receivable=0;


            // $vendorsData = Vendor::select('vendors.id', 'vendors.name as name', 'vendors.category')
            //     ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
            //     // ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
            //     ->groupBy('vendors.id', 'vendors.name', 'vendors.category')
            //     ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
            //     ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
            //     ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            //     ->get();

            // $total_payable_amount = $vendorsData->sum('balance');
            $vendorsData = Vendor::select('vendors.id', 'vendors.name as name', 'vendors.category', 'vendors.created_at') // Include created_at
                ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
                ->groupBy('vendors.id', 'vendors.name', 'vendors.category', 'vendors.created_at') // Add created_at to groupBy
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
                ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
                // Today's balance for vendors
                ->selectRaw("COALESCE(SUM(CASE WHEN DATE(t.created_at) = ? THEN t.debitAmount - t.creditAmount ELSE 0 END), 0) AS todays_balance", [Carbon::today()->toDateString()])
                // This month's balance for vendors
                ->selectRaw("COALESCE(SUM(CASE WHEN MONTH(t.created_at) = ? AND YEAR(t.created_at) = ? THEN t.debitAmount - t.creditAmount ELSE 0 END), 0) AS monthly_balance", [Carbon::now()->month, Carbon::now()->year])
                // This week's balance for vendors
                ->selectRaw("COALESCE(SUM(CASE WHEN DATE(t.created_at) BETWEEN ? AND ? THEN t.debitAmount - t.creditAmount ELSE 0 END), 0) AS weekly_balance", [Carbon::now()->startOfWeek()->toDateString(), Carbon::now()->endOfWeek()->toDateString()])
                ->get();


            // Summing up the balances for vendors
            $total_payable_amount = $vendorsData->sum('balance');
            $todays_vendor_balance = $vendorsData->sum('todays_balance');
            $monthly_vendor_balance = $vendorsData->sum('monthly_balance');
            $weekly_vendor_balance = $vendorsData->sum('weekly_balance');


            $vendorsDataTwo = Vendor::select('vendors.id', 'vendors.name as name', 'vendors.category')
                ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
                ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
                ->groupBy('vendors.id', 'vendors.name', 'vendors.category')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
                ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
                ->get();

            $visa_payable = $vendorsDataTwo->sum('balance');

            // $clientsData = Client::select('clients.id', 'clients.name as name')
            //     ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
            //     ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
            //     ->groupBy('clients.id', 'clients.name')
            //     ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
            //     ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
            //     ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            //     ->get();

            // $total_receivable_amount = $clientsData->sum('balance');





            $clientsData = Client::select('clients.id', 'clients.name as name', 'clients.created_at') // Include created_at
                ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
                ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
                ->groupBy('clients.id', 'clients.name', 'clients.created_at') // Add created_at to groupBy
                // Calculate overall debit, credit, and balance
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
                ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
                // Today's balance using created_at
                ->selectRaw("COALESCE(SUM(CASE WHEN DATE(t.created_at) = ? THEN t.debitAmount - t.creditAmount ELSE 0 END), 0) AS todays_balance", [Carbon::today()->toDateString()])
                // This month's balance using created_at
                ->selectRaw("COALESCE(SUM(CASE WHEN MONTH(t.created_at) = ? AND YEAR(t.created_at) = ? THEN t.debitAmount - t.creditAmount ELSE 0 END), 0) AS monthly_balance", [Carbon::now()->month, Carbon::now()->year])
                // This week's balance using created_at
                ->selectRaw("COALESCE(SUM(CASE WHEN DATE(t.created_at) BETWEEN ? AND ? THEN t.debitAmount - t.creditAmount ELSE 0 END), 0) AS weekly_balance", [Carbon::now()->startOfWeek()->toDateString(), Carbon::now()->endOfWeek()->toDateString()])
                ->get();


            // Summing up the balances for display
            $total_receivable_amount = $clientsData->sum('balance');
            $todays_total_balance = $clientsData->sum('todays_balance');
            $monthly_total_balance = $clientsData->sum('monthly_balance');
            $weekly_total_balance = $clientsData->sum('weekly_balance');








            // $clientsData = Client::select('clients.id', 'clients.name as name')
            //     ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
            //     ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
            //     ->groupBy('clients.id', 'clients.name')
            //     // Calculate overall debit, credit, and balance
            //     ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
            //     ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
            //     ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            //     // Today's balance
            //     ->selectRaw("COALESCE(SUM(CASE WHEN DATE(t.transaction_date) = ? THEN t.debitAmount - t.creditAmount ELSE 0 END), 0) AS todays_balance", [Carbon::today()->toDateString()])
            //     // This month's balance
            //     ->selectRaw("COALESCE(SUM(CASE WHEN MONTH(t.transaction_date) = ? AND YEAR(t.transaction_date) = ? THEN t.debitAmount - t.creditAmount ELSE 0 END), 0) AS monthly_balance", [Carbon::now()->month, Carbon::now()->year])
            //     ->get();

            // // Summing up the balances for display
            // $total_receivable_amount = $clientsData->sum('balance');
            // $todays_total_balance = $clientsData->sum('todays_balance');
            // $monthly_total_balance = $clientsData->sum('monthly_balance');

            // return [
            //     'clientsData' => $clientsData,
            //     'total_receivable_amount' => $total_receivable_amount,
            //     'todays_total_balance' => $todays_total_balance,
            //     'monthly_total_balance' => $monthly_total_balance,
            // ];

            $clientsDataTwo = Client::select('clients.id', 'clients.name as name')
                ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
                ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
                ->groupBy('clients.id', 'clients.name')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
                ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
                ->get();

            $visa_receivable = $clientsDataTwo->sum('balance');

            $payable_vendor_wise = $vendorsData;
            $receivable_client_wise = $clientsData;
        }
        // $totalProfit = Service::selectRaw('SUM(sale) - SUM(cost) AS profit')->first()->profit;
        $vendorsData = Vendor::select('vendors.id', 'vendors.name as name', 'vendors.category', 'vendors.created_at')
            ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
            ->groupBy('vendors.id', 'vendors.name', 'vendors.category', 'vendors.created_at')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
            ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->get();

        $clientsData = Client::select('clients.id', 'clients.name as name', 'clients.created_at')
            ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
            ->groupBy('clients.id', 'clients.name', 'clients.created_at')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
            ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->get();

        $payable_vendor_wise = $vendorsData;
        $receivable_client_wise = $clientsData;

        return Inertia::render('Dashboard', [
            'vendorsData' => $vendorsData,
            'clientsData' => $clientsData,
            'totalClient' => $totalClientCount,
            'totalVendor' => $totalVendorCount,
            'total_pending_service' => $total_pending_service,
            'total_approved_service' => $total_approved_service,
            'total_rejected_service' => $total_rejected_service,
            'total_payable_amount' => $total_payable_amount,
            'total_receivable_amount' => $total_receivable_amount,
            'total_expense' => $total_expense,

            'current_balance' => $current_balance,
            'visa_payable' => $visa_payable,
            'visa_receivable' => $visa_receivable,
            'payable_vendor_wise' => $payable_vendor_wise,
            'receivable_client_wise' => $receivable_client_wise,


            'weekly_total_balance' => $weekly_total_balance,
            'todays_total_balance' => $todays_total_balance,
            'monthly_total_balance' => $monthly_total_balance,

            'todays_vendor_balance' => $todays_vendor_balance,
            'monthly_vendor_balance' => $monthly_vendor_balance,
            'weekly_vendor_balance' => $weekly_vendor_balance,


            'todays_expense' => $todays_expense,
            'monthly_expense' => $monthly_expense,
            'weekly_expense' => $weekly_expense,


            'created_at' => $created_at,
            'todays_balance' => $todays_balance,
            'weekly_balance' => $weekly_balance,
            'monthly_balance' => $monthly_balance,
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
