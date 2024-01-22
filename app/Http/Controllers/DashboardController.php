<?php

namespace App\Http\Controllers;
use Inertia\Inertia;
use App\Models\Client;
use App\Models\Vendor;
use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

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
            // demo amount end
        }
        else if(Auth::user()->role=='ACCOUNTANT'){
            $totalClientCount = Client::count();
            $totalVendorCount = Vendor::count();
            $total_pending_service = Service::where('status','PENDING')->count();
            $total_approved_service = Service::where('status','APPROVED')->count();
            $total_rejected_service = Service::where('status','REJECTED')->count();
            $total_payable_amount=0;
            $total_receivable_amount=0;
            $total_expense=0;

            // demo amount
            $current_balance=0;
            $visa_payable=0;
            $visa_receivable=0;
            $payable_vendor_wise=[];
            $receivable_client_wise=[];
            // demo amount end
        }
        else if(Auth::user()->role=='ADMIN'){
            // demo amount
            $totalClientCount = 0;
            $totalVendorCount = 0;
            $total_pending_service = 0;
            $total_approved_service = 0;
            $total_rejected_service = 0;
            // demo amount end

            $current_balance=0;
            $total_expense=0;
            $visa_payable=0;
            $visa_receivable=0;
            $total_payable_amount=0;
            $total_receivable_amount=0;
            $payable_vendor_wise=[
                [
                    "name"=>"VFS Global",
                    "amount"=> 3000
                ]
            ];
            $receivable_client_wise=[
                [
                    "name"=>"Star tech ltd.",
                    "amount"=> 4000
                ]
            ];
        }
        // $totalProfit = Service::selectRaw('SUM(sale) - SUM(cost) AS profit')->first()->profit;

        return Inertia::render('Dashboard', ['totalClient'=>$totalClientCount,'totalVendor'=>$totalVendorCount, 'total_pending_service'=>$total_pending_service, 'total_approved_service'=>$total_approved_service, 'total_rejected_service'=>$total_rejected_service, 'total_payable_amount'=>$total_payable_amount, 'total_receivable_amount'=>$total_receivable_amount, 'total_expense'=>$total_expense, 'current_balance'=>$current_balance, 'visa_payable'=> $visa_payable, 'visa_receivable'=> $visa_receivable, 'payable_vendor_wise'=> $payable_vendor_wise, 'receivable_client_wise'=> $receivable_client_wise]);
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
