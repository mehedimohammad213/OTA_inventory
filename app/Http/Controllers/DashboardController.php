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
    public function index()
    {
        if(Auth::user()->role=='USER'){
            $totalClientCount = Client::count();
            $total_pending_service = Service::where('status','PENDING')->where('addedBy', Auth::id())->count();
            $total_approved_service = Service::where('status','APPROVED')->where('addedBy', Auth::id())->count();
            $total_rejected_service = Service::where('status','REJECTED')->where('addedBy', Auth::id())->count();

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
        else if(Auth::user()->role=='ACCOUNTANT'){
            $totalClientCount = Client::count();
            $totalVendorCount = Vendor::count();
            $total_pending_service = Service::where('status','PENDING')->count();
            $total_approved_service = Service::where('status','APPROVED')->count();
            $total_rejected_service = Service::where('status','REJECTED')->count();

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
                $total_expense=0;
            }

            // demo amount
            $current_balance=0;
            $visa_payable=0;
            $visa_receivable=0;
            $payable_vendor_wise=[];
            $receivable_client_wise=[];

            $expenses = [];
            // demo amount end
        }
        else if(Auth::user()->role=='ADMIN'){
            // demo amount
            $totalClientCount = 0;
            $totalVendorCount = 0;
            $total_pending_service = 0;
            $total_approved_service = 0;
            $total_rejected_service = 0;

            $expenses = [];
            // demo amount end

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
            
            // $total_expense=0;
            $accountId = 5;
            $accountData = Account::select('accounts.id', 'accounts.name as name')
                ->leftJoin('transactions as t', 'accounts.id', '=', 't.account')
                ->where('accounts.id', $accountId)
                ->groupBy('accounts.id', 'accounts.name')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
                ->first();
            
            $groupedTransactions = DB::table('transactions')
                ->select('subType', DB::raw('SUM(debitAmount) AS total_debitAmount'))
                ->groupBy('subType')
                ->get();
            
            $account = DB::table('accounts')->where('id', $accountId)->first();
            
            // Convert the subNames JSON to an array
            $subNames = json_decode($account->subNames, true);
            
            foreach ($groupedTransactions as $transaction) {
                foreach ($subNames as $subName) {
                    // Match the subType with the id from subNames
                    if ((string) $transaction->subType === (string) $subName['id']) {
                        $expenses[] = [
                            'purpose' => $subName['name'],  // Use 'name' from subNames
                            'total' => $transaction->total_debitAmount, // Total debitAmount
                        ];
                        break; // Break once the match is found
                    }
                }
            }

            usort($expenses, function ($a, $b) {
                return $b['total'] <=> $a['total'];  // Compare in descending order
            });

            // dd($expenses);
            
            if ($accountData) {
                $total_expense = $accountData->balance;
            } else {
                $total_expense=0;
            }
            // $visa_payable=0;
            // $visa_receivable=0;

            $vendorsData = Vendor::select('vendors.id', 'vendors.name as name', 'vendors.category')
            ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
            // ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
            ->groupBy('vendors.id', 'vendors.name', 'vendors.category')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
            ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->get();

            $total_payable_amount = $vendorsData->sum('balance');

            $vendorsDataTwo = Vendor::select('vendors.id', 'vendors.name as name', 'vendors.category')
            ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
            ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
            ->groupBy('vendors.id', 'vendors.name', 'vendors.category')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
            ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->get();

            $visa_payable = $vendorsDataTwo->sum('balance');

            $clientsData = Client::select('clients.id', 'clients.name as name')
            ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
            ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
            ->groupBy('clients.id', 'clients.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
            ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->get();

            $total_receivable_amount = $clientsData->sum('balance');

            $clientsDataTwo = Client::select('clients.id', 'clients.name as name')
            ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
            ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
            ->groupBy('clients.id', 'clients.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) AS debit')
            ->selectRaw('COALESCE(SUM(t.creditAmount), 0) AS credit')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->get();

            $visa_receivable = $clientsDataTwo->sum('balance');

            $payable_vendor_wise=$vendorsData;
            $receivable_client_wise=$clientsData;

            $total_pending_service = Service::where('status','PENDING')->count();
            $total_approved_service = Service::where('status','APPROVED')->count();
            $total_rejected_service = Service::where('status','REJECTED')->count();
        }
        // $totalProfit = Service::selectRaw('SUM(sale) - SUM(cost) AS profit')->first()->profit;

        return Inertia::render('Dashboard', ['totalClient'=>$totalClientCount,'totalVendor'=>$totalVendorCount, 'total_pending_service'=>$total_pending_service, 'total_approved_service'=>$total_approved_service, 'total_rejected_service'=>$total_rejected_service, 'total_payable_amount'=>$total_payable_amount, 'total_receivable_amount'=>$total_receivable_amount, 'total_expense'=>$total_expense, 'current_balance'=>$current_balance, 'visa_payable'=> $visa_payable, 'visa_receivable'=> $visa_receivable, 'payable_vendor_wise'=> $payable_vendor_wise, 'receivable_client_wise'=> $receivable_client_wise, 'expenses'=>$expenses]);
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
