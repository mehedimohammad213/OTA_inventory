<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
use App\Models\Vendor;
use App\Models\Client;
use App\Models\Account;

class PDFController extends Controller
{
    public function downloadPDF()
    {
        // Dynamically fetching current balance (account ID 4)
        $accountId = 4;
        $accountData = Account::select('accounts.id', 'accounts.name as name')
            ->leftJoin('transactions as t', 'accounts.id', '=', 't.account')
            ->where('accounts.id', $accountId)
            ->groupBy('accounts.id', 'accounts.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->first();
        $current_balance = $accountData ? $accountData->balance : 0;

        // Dynamically fetching total expense (account ID 5)
        $accountId = 5;
        $accountData = Account::select('accounts.id', 'accounts.name as name')
            ->leftJoin('transactions as t', 'accounts.id', '=', 't.account')
            ->where('accounts.id', $accountId)
            ->groupBy('accounts.id', 'accounts.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->first();
        $total_expense = $accountData ? $accountData->balance : 0;

        // Dynamically fetching visa payable
        $vendorsData = Vendor::select('vendors.id', 'vendors.name')
            ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
            ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
            ->groupBy('vendors.id', 'vendors.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->get();
        $visa_payable = $vendorsData->sum('balance');

        // Dynamically fetching visa receivable
        $clientsData = Client::select('clients.id', 'clients.name')
            ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
            ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
            ->groupBy('clients.id', 'clients.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->get();
        $visa_receivable = $clientsData->sum('balance');

        // Fetching vendor payables dynamically
        $payable_vendor_wise = Vendor::select('name')
            ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
            ->groupBy('vendors.id', 'vendors.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->get();
        $total_payable_amount = $payable_vendor_wise->sum('balance');

        // Fetching client receivables dynamically
        $receivable_client_wise = Client::select('name')
            ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
            ->groupBy('clients.id', 'clients.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->get();
        $total_receivable_amount = $receivable_client_wise->sum('balance');

        // Prepare data to pass to the view
        $data = [
            'current_balance' => $current_balance,
            'total_expense' => $total_expense,
            'visa_payable' => $visa_payable,
            'visa_receivable' => $visa_receivable,
            'total_payable_amount' => $total_payable_amount,
            'total_receivable_amount' => $total_receivable_amount,
            'payable_vendor_wise' => $payable_vendor_wise,
            'receivable_client_wise' => $receivable_client_wise,
        ];

        // Load the view and pass data to it
        $pdf = PDF::loadView('pdf.dashboard', $data);

        $directoryPath = 'public/documents';

        // Ensure the directory exists
        if (!Storage::exists($directoryPath)) {
            Storage::makeDirectory($directoryPath);
        }

        // Save the PDF to the specified path in storage
        $filePath = $directoryPath . '/dashboard-summary.pdf';
        Storage::put($filePath, $pdf->output());

        // Return the generated PDF for download
        return $pdf->download('dashboard-summary.pdf');
    }
}
