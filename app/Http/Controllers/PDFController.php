<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
use App\Models\Vendor;
use App\Models\Client;
use App\Models\Account;
use Illuminate\Support\Facades\Mail;
use App\Mail\PDFReportMail;

class PDFController extends Controller
{
    public function downloadPDF()
    {
        // Helper function to fetch account balances
        $fetchBalance = function ($accountId) {
            $accountData = Account::select('accounts.id', 'accounts.name as name')
                ->leftJoin('transactions as t', 'accounts.id', '=', 't.account')
                ->where('accounts.id', $accountId)
                ->groupBy('accounts.id', 'accounts.name')
                ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
                ->first();
            return $accountData ? $accountData->balance : 0;
        };

        // Fetch current balance (account ID 4) and total expense (account ID 5)
        $current_balance = $fetchBalance(4);
        $total_expense = $fetchBalance(5);

        // Fetch visa payable (vendors)
        $vendorsData = Vendor::select('vendors.id', 'vendors.name')
            ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
            ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
            ->groupBy('vendors.id', 'vendors.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->get();
        $visa_payable = $vendorsData->sum('balance');

        // Fetch visa receivable (clients)
        $clientsData = Client::select('clients.id', 'clients.name')
            ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
            ->whereIn('t.type', ['Visa Payment', 'Client Visa Service', 'Vendor Visa Service'])
            ->groupBy('clients.id', 'clients.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->get();
        $visa_receivable = $clientsData->sum('balance');

        // Fetch vendor payables
        $payable_vendor_wise = Vendor::select('name')
            ->leftJoin('transactions as t', 'vendors.id', '=', 't.vendor')
            ->groupBy('vendors.id', 'vendors.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->get();
        $total_payable_amount = $payable_vendor_wise->sum('balance');

        // Fetch client receivables
        $receivable_client_wise = Client::select('name')
            ->leftJoin('transactions as t', 'clients.id', '=', 't.client')
            ->groupBy('clients.id', 'clients.name')
            ->selectRaw('COALESCE(SUM(t.debitAmount), 0) - COALESCE(SUM(t.creditAmount), 0) AS balance')
            ->get();
        $total_receivable_amount = $receivable_client_wise->sum('balance');

        // Prepare data for the view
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

        // Generate the PDF
        $pdf = Pdf::loadView('pdf.dashboard', $data);

        // Save the PDF to the storage (if required)
        $directoryPath = 'public/documents';
        if (!Storage::exists($directoryPath)) {
            Storage::makeDirectory($directoryPath);
        }
        $filePath = $directoryPath . '/dashboard-summary.pdf';
        Storage::put($filePath, $pdf->output());

        // Send the email with the PDF attached
        try {
            Mail::to('szaman7244@gmail.com')->send(new PDFReportMail($data, $pdf->output()));
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to send email: ' . $e->getMessage()], 500);
        }

        // Return the PDF for download
        return $pdf->download('dashboard-summary.pdf');
    }
}
