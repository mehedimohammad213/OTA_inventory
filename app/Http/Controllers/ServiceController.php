<?php

namespace App\Http\Controllers;

use App\Models\Account;
use App\Models\Vendor;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\Service;
use App\Models\VisaPrice;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use \DateTime;
use \Exception;
use Illuminate\Pagination\LengthAwarePaginator; 

class ServiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    // V1.0- without invoices
    // public function index(Request $request)
    // {
    //     $user = Auth::user();

    //     $query = Service::query();

    //     if ($user->role === 'USER') {
    //         $query->where('addedBy', Auth::id());
    //     }

    //     if ($request->has('searchKeyword') && $request->searchKeyword) {
    //         $query->where(function ($q) use ($request) {
    //             $q->where('id', 'like', '%' . $request->searchKeyword . '%')
    //               ->orWhereHas('client', function ($q) use ($request) {
    //                   $q->where('name', 'like', '%' . $request->searchKeyword . '%');
    //               })
    //               ->orWhereHas('vendor', function ($q) use ($request) {
    //                   $q->where('name', 'like', '%' . $request->searchKeyword . '%');
    //               })
    //               ->orWhere('customerName', 'like', '%' . $request->searchKeyword . '%')
    //               ->orWhere('mobileNo', 'like', '%' . $request->searchKeyword . '%')
    //               ->orWhere('passportNo', 'like', '%' . $request->searchKeyword . '%');
    //         });
    //     }

    //     if ($request->has('filteredService') && $request->filteredService !== 'All') {
    //         $query->where('service', $request->filteredService);
    //     }

    //     if ($request->has('filteredType') && $request->filteredType !== 'All') {
    //         $query->where('paxType', $request->filteredType);
    //     }

    //     if ($request->has('filteredStatus') && $request->filteredStatus !== 'All') {
    //         $query->where('status', $request->filteredStatus);
    //     }

    //     $services = $query->with('client', 'reviewer', 'vendor', 'addedBy')
    //                       ->orderBy('id', 'desc')
    //                       ->paginate(50);

    //     $transactions = DB::table('transactions')
    //                       ->select('creditAmount', 'debitAmount', 'tagged_services', 'client', 'vendor')
    //                       ->orderBy('id', 'desc')
    //                       ->get();

    //     $services->getCollection()->transform(function ($service) use ($transactions) {
    //         $matchingTransaction = $transactions->first(function ($transaction) use ($service) {
    //             if ($transaction->tagged_services) {
    //                 $taggedServices = json_decode($transaction->tagged_services, true);
    //                 return is_array($taggedServices) &&
    //                        in_array($service->id, $taggedServices) &&
    //                        $transaction->client == $service->client;
    //             }
    //             return false;
    //         });

    //         $creditAmount = $matchingTransaction->creditAmount ?? 0;

    //         if ($creditAmount >= $service->sale) {
    //             $service->payment_status = ucwords('paid');
    //         } elseif ($creditAmount < $service->sale && $creditAmount > 0) {
    //             $service->payment_status = ucwords('partial paid');
    //         } else {
    //             $service->payment_status = ucwords('not paid');
    //         }

    //         $service->payment_amount = $creditAmount;

    //         return $service;
    //     });

    //     $services->getCollection()->transform(function ($service) use ($transactions) {
    //         $matchingTransaction = $transactions->first(function ($transaction) use ($service) {
    //             if ($transaction->tagged_services) {
    //                 $taggedServices = json_decode($transaction->tagged_services, true);
    //                 return is_array($taggedServices) &&
    //                        in_array($service->id, $taggedServices) &&
    //                        $transaction->vendor == $service->vendor;
    //             }
    //             return false;
    //         });

    //         $debitAmount = $matchingTransaction->debitAmount ?? 0;

    //         if ($debitAmount >= $service->sale) {
    //             $service->payment_status_vendor = ucwords('paid');
    //         } elseif ($debitAmount < $service->sale && $debitAmount > 0) {
    //             $service->payment_status_vendor = ucwords('partial paid');
    //         } else {
    //             $service->payment_status_vendor = ucwords('not paid');
    //         }

    //         $service->payment_amount_vendor = $debitAmount;

    //         return $service;
    //     });

    //     if ($request->has('filteredType1') && $request->filteredType1 !== 'All') {
    //         $filteredCollection = $services->getCollection()->filter(function ($service) use ($request) {
    //             return $service->payment_status === ucwords($request->filteredType1);
    //         });

    //         $services = new LengthAwarePaginator(
    //             $filteredCollection,
    //             $filteredCollection->count(),
    //             $services->perPage(),
    //             $services->currentPage(),
    //             ['path' => request()->url(), 'query' => request()->query()]
    //         );
    //     }

    //     if ($request->has('filteredType2') && $request->filteredType2 !== 'All') {
    //         $filteredCollection = $services->getCollection()->filter(function ($service) use ($request) {
    //             return $service->payment_status_vendor === ucwords($request->filteredType2);
    //         });

    //         $services = new LengthAwarePaginator(
    //             $filteredCollection,
    //             $filteredCollection->count(),
    //             $services->perPage(),
    //             $services->currentPage(),
    //             ['path' => request()->url(), 'query' => request()->query()]
    //         );
    //     }

    //     return Inertia::render('Service/Index', [
    //         'services' => $services,
    //         'transactions' => $transactions,
    //     ]);
    // }

    public function index(Request $request)
{
    $user = Auth::user();

    $query = Service::query();

    if ($user->role === 'USER' || $user->role === 'AGENT') {
        // prev
        // $query->where('addedBy', Auth::id());
        // prev end
        $query->where(function ($q) {
            $q->where('addedBy', Auth::id())
                ->orWhere('assigned_to', Auth::id());
        });
    }

    if ($request->has('searchKeyword') && $request->searchKeyword) {
        $query->where(function ($q) use ($request) {
            $q->where('id', 'like', '%' . $request->searchKeyword . '%')
              ->orWhereHas('client', function ($q) use ($request) {
                  $q->where('name', 'like', '%' . $request->searchKeyword . '%');
              })
              ->orWhereHas('vendor', function ($q) use ($request) {
                  $q->where('name', 'like', '%' . $request->searchKeyword . '%');
              })
              ->orWhere('customerName', 'like', '%' . $request->searchKeyword . '%')
              ->orWhere('mobileNo', 'like', '%' . $request->searchKeyword . '%')
              ->orWhere('passportNo', 'like', '%' . $request->searchKeyword . '%');
        });
    }

    if ($request->has('filteredService') && $request->filteredService !== 'All') {
        $query->where('service', $request->filteredService);
    }

    if ($request->has('filteredType') && $request->filteredType !== 'All') {
        $query->where('paxType', $request->filteredType);
    }

    if ($request->has('filteredStatus') && $request->filteredStatus !== 'All') {
        $query->where('status', $request->filteredStatus);
    }
        // Add date range filtering
        if ($request->has('from') && $request->has('to') && $request->from && $request->to) {
            try {
                $fromDate = DateTime::createFromFormat('Y-m-d', $request->from);
                $toDate = DateTime::createFromFormat('Y-m-d', $request->to);
                if ($fromDate !== false && $toDate !== false) {
                    if ($fromDate > $toDate) {
                        Log::warning('From date is later than to date: from=' . $request->from . ', to=' . $request->to);
                        return redirect()->back()->with('error', 'From date cannot be later than to date.');
                    }
                    $query->whereDate('issueDate', '>=', $request->from)
                          ->whereDate('issueDate', '<=', $request->to)
                           ->where('status', 'Approved');
                    Log::info('Applied date range filter: from=' . $request->from . ', to=' . $request->to);
                }
            } catch (\Exception $e) {
                Log::warning('Invalid date format: from=' . $request->from . ', to=' . $request->to);
            }
        } elseif ($request->has('from') && $request->from) {
            try {
                $fromDate = DateTime::createFromFormat('Y-m-d', $request->from);
                if ($fromDate !== false) {
                    $query->whereDate('issueDate', '>=', $request->from);
                    Log::info('Applied from date filter: ' . $request->from);
                }
            } catch (\Exception $e) {
                Log::warning('Invalid from date format: ' . $request->from);
            }
        } elseif ($request->has('to') && $request->to) {
            try {
                $toDate = DateTime::createFromFormat('Y-m-d', $request->to);
                if ($toDate !== false) {
                    $query->whereDate('issueDate', '<=', $request->to);
                    Log::info('Applied to date filter: ' . $request->to);
                }
            } catch (\Exception $e) {
                Log::warning('Invalid to date format: ' . $request->to);
            }
        }
    // 👉 Include 'invoice' relationship
    $services = $query->with('client', 'reviewer', 'vendor', 'addedBy', 'invoice')
                      ->orderBy('id', 'desc')
                      ->paginate(50);
    
    // 👉 Include 'invoice' relationship end

    // Transactions from database
    $transactions = DB::table('transactions')
                      ->select('creditAmount', 'debitAmount', 'tagged_services', 'client', 'vendor')
                      ->orderBy('id', 'desc')
                      ->get();

    // 💵 Client-side payment status
    $services->getCollection()->transform(function ($service) use ($transactions) {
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

        $service->payment_status = $creditAmount >= $service->sale
            ? 'Paid'
            : ($creditAmount > 0 ? 'Partial Paid' : 'Not Paid');

        $service->payment_amount = $creditAmount;

        // ✅ Attach invoice data
        if ($service->invoice) {
            $service->invoice_total = $service->invoice->total;
            $service->invoice_due = $service->invoice->due;
            $service->invoice_paid = $service->invoice->paid;
        }

        return $service;
    });

    // 💰 Vendor-side payment status
    $services->getCollection()->transform(function ($service) use ($transactions) {
        $matchingTransaction = $transactions->first(function ($transaction) use ($service) {
            if ($transaction->tagged_services) {
                $taggedServices = json_decode($transaction->tagged_services, true);
                return is_array($taggedServices) &&
                       in_array($service->id, $taggedServices) &&
                       $transaction->vendor == $service->vendor;
            }
            return false;
        });

        $debitAmount = $matchingTransaction->debitAmount ?? 0;

        $service->payment_status_vendor = $debitAmount >= $service->sale
            ? 'Paid'
            : ($debitAmount > 0 ? 'Partial Paid' : 'Not Paid');

        $service->payment_amount_vendor = $debitAmount;

        return $service;
    });

    // cost sale profit calculation in runtime
    $groupedByInvoice = $services->getCollection()->filter(function ($service) {
    return $service->invoice_id !== null;
    })->groupBy('invoice_id');

    foreach ($groupedByInvoice as $invoiceId => $serviceGroup) {
        $totalCost = $serviceGroup->sum(function ($item) {
            return $item->cost ?? 0; // You must have `cost` column in `services` table
        });

        $totalSale = $serviceGroup->sum('sale');
        $totalProfit = $totalSale - $totalCost;

        // Attach calculated values to all services' invoice
        foreach ($serviceGroup as $service) {
            if ($service->invoice) {
                $service->invoice->cost = $totalCost;
                $service->invoice->sale = $totalSale;
                $service->invoice->profit = $totalProfit;
            }
        }
    }
    // cost sale profit calculation in runtime end

    // 🔍 Filter by client-side payment status
    if ($request->has('filteredType1') && $request->filteredType1 !== 'All') {
        $filteredCollection = $services->getCollection()->filter(function ($service) use ($request) {
            return $service->payment_status === ucwords($request->filteredType1);
        });

        $services = new LengthAwarePaginator(
            $filteredCollection,
            $filteredCollection->count(),
            $services->perPage(),
            $services->currentPage(),
            ['path' => request()->url(), 'query' => request()->query()]
        );
    }

    // 🔍 Filter by vendor-side payment status
    if ($request->has('filteredType2') && $request->filteredType2 !== 'All') {
        $filteredCollection = $services->getCollection()->filter(function ($service) use ($request) {
            return $service->payment_status_vendor === ucwords($request->filteredType2);
        });

        $services = new LengthAwarePaginator(
            $filteredCollection,
            $filteredCollection->count(),
            $services->perPage(),
            $services->currentPage(),
            ['path' => request()->url(), 'query' => request()->query()]
        );
    }

    return Inertia::render('Service/Index', [
        'services' => $services,
        'transactions' => $transactions,
    ]);
}

    //all service without pagination
    public function export(Request $request)
{
    $user = Auth::user();

    $query = Service::query();

    if ($user->role === 'USER') {
        $query->where('addedBy', Auth::id());
    }

    if ($request->has('searchKeyword') && $request->searchKeyword) {
        $query->where(function ($q) use ($request) {
            $q->where('id', 'like', '%' . $request->searchKeyword . '%')
              ->orWhereHas('client', function ($q) use ($request) {
                  $q->where('name', 'like', '%' . $request->searchKeyword . '%');
              })
              ->orWhereHas('vendor', function ($q) use ($request) {
                  $q->where('name', 'like', '%' . $request->searchKeyword . '%');
              })
              ->orWhere('customerName', 'like', '%' . $request->searchKeyword . '%')
              ->orWhere('mobileNo', 'like', '%' . $request->searchKeyword . '%')
              ->orWhere('passportNo', 'like', '%' . $request->searchKeyword . '%');
        });
    }

    if ($request->has('filteredService') && $request->filteredService !== 'All') {
        $query->where('service', $request->filteredService);
    }

    if ($request->has('filteredType') && $request->filteredType !== 'All') {
        $query->where('paxType', $request->filteredType);
    }

    if ($request->has('filteredStatus') && $request->filteredStatus !== 'All') {
        $query->where('status', $request->filteredStatus);
    }

    $services = $query->with('client', 'reviewer', 'vendor', 'addedBy')
                      ->orderBy('id', 'desc')
                      ->get(); // Fetch all records without pagination

    $transactions = DB::table('transactions')
                      ->select('creditAmount', 'debitAmount', 'tagged_services', 'client', 'vendor')
                      ->orderBy('id', 'desc')
                      ->get();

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

        $matchingTransaction = $transactions->first(function ($transaction) use ($service) {
            if ($transaction->tagged_services) {
                $taggedServices = json_decode($transaction->tagged_services, true);
                return is_array($taggedServices) &&
                       in_array($service->id, $taggedServices) &&
                       $transaction->vendor == $service->vendor;
            }
            return false;
        });

        $debitAmount = $matchingTransaction->debitAmount ?? 0;

        if ($debitAmount >= $service->sale) {
            $service->payment_status_vendor = ucwords('paid');
        } elseif ($debitAmount < $service->sale && $debitAmount > 0) {
            $service->payment_status_vendor = ucwords('partial paid');
        } else {
            $service->payment_status_vendor = ucwords('not paid');
        }

        $service->payment_amount_vendor = $debitAmount;

        return $service;
    });

    if ($request->has('filteredType1') && $request->filteredType1 !== 'All') {
        $services = $services->filter(function ($service) use ($request) {
            return $service->payment_status === ucwords($request->filteredType1);
        });
    }

    if ($request->has('filteredType2') && $request->filteredType2 !== 'All') {
        $services = $services->filter(function ($service) use ($request) {
            return $service->payment_status_vendor === ucwords($request->filteredType2);
        });
    }

    return response()->json(['services' => $services->values()]);
}

public function fetchAndSaveBookings()
{
    set_time_limit(300);

    // Map URLs to addedBy IDs
    $urlMappings = [
        'https://script.google.com/macros/s/AKfycbyEsAgfkKzl90CwTdW1fmOdo3gMUPT2EmjmS8d0drqpc6qP73vtBOPEp1dvEMIUIcZOsA/exec' => 11, // Subroto
        'https://script.google.com/macros/s/AKfycbz5d0EteLAzi-2gTpAq2MrChKIUMtI83hdjCM7i0yaFuE7XxnYr6afKZ4HAa9RaZtE6/exec' => 12, // Sneha
        'https://script.google.com/macros/s/AKfycbw1AloUKun2CzORo4Pm_mTzW8_s8wxLEudXQ1db9P3EHaoi8F1d0nBY4nUybzxjZVnR/exec' => 10, // Mahbuba
        'https://script.google.com/macros/s/AKfycbxe9QEqMAwlFjuUwQ-yjta2C2FU4Lk7BQKmlU7FRbPkZe9N-0N3sVGXWV5o4ld-DnELNg/exec' => 9, // Bablo
    ];

    foreach ($urlMappings as $url => $addedBy) {
        $response = Http::get($url);

        if ($response->successful()) {
            $bookings = $response->json();

            Log::info('Fetched room bookings from ' . $url, $bookings);

            try {
                foreach ($bookings as $booking) {

                    $issueDate = $booking['Issue Date'] ?? null;
                    $formattedIssueDate = null;

                    if ($issueDate) {
                        try {
                            $dateTime = new DateTime($issueDate);
                            $formattedIssueDate = $dateTime->format('Y-m-d H:i:s');
                        } catch (Exception $e) {
                            Log::warning('Invalid issue date format: ' . $issueDate);
                        }
                    }

                    $travelDate = $booking['Travel Date'] ?? null;
                    $formattedTravelDate = null;

                    if ($travelDate) {
                        try {
                            $travelDateTime = new DateTime($travelDate);
                            $formattedTravelDate = $travelDateTime->format('Y-m-d');
                        } catch (Exception $e) {
                            Log::warning('Invalid travel date format: ' . $travelDate);
                        }
                    }

                    $clientName = $booking['Client'] ?? null;
                    $clientId = null;

                    if ($clientName) {
                        $clientRecord = DB::table('clients')->where('name', $clientName)->first();

                        if ($clientRecord) {
                            $clientId = $clientRecord->id;
                        } else {
                            $clientId = DB::table('clients')->insertGetId([
                                'name' => $clientName,
                                'addedBy' => $addedBy, // Use dynamic addedBy
                                'created_at' => now(),
                                'updated_at' => now(),
                            ]);
                        }
                    }

                    $vendorName = $booking['Vendor'] ?? null;
                    $vendorId = null;

                    if ($vendorName) {
                        $vendorRecord = DB::table('vendors')->where('name', $vendorName)->first();

                        if ($vendorRecord) {
                            $vendorId = $vendorRecord->id;
                        }
                    }

                    try {
                        Service::updateOrCreate(
                            ['pnr' => $booking['PNR'] ?? null,
                            'customerName' => $booking['Pax Name'] ?? null,
                        ],
                            [
                                'issueDate' => $formattedIssueDate,
                                'travel_date' => $formattedTravelDate,
                                'sector' => $booking['Sector'] ?? null,
                                'ticket_no' => $booking['Ticket No'] ?? null,
                                'airlines' => $booking['Airlines'] ?? null,
                                'cabin' => $booking['Cabin'] ?? null,
                                'client' => $clientId,
                                'vendor' => $vendorId,
                                'service' => 'Flight',
                                'addedBy' => $addedBy, // Use dynamic addedBy
                                'remarks' => $booking['Note'] ?? null,
                                'gross_profit' => is_numeric($booking['Client Discount']) ? $booking['Client Discount'] : 0,
                                'cost' => is_numeric($booking['Cost']) ? $booking['Cost'] : 0,
                                'baseFare' => is_numeric($booking['Base Fare']) ? $booking['Base Fare'] : 0,
                                'grossFare' => is_numeric($booking['Gross Fare']) ? $booking['Gross Fare'] : 0,
                                'com' => is_numeric($booking['Com']) ? $booking['Com'] : 0,
                                'penalty' => is_numeric($booking['TAX/Penalty']) ? $booking['TAX/Penalty'] : 0,
                                'final_cost' => is_numeric($booking['Net Profit']) ? $booking['Net Profit'] : 0,
                                'profit' => is_numeric($booking['Gross Profit']) ? $booking['Gross Profit'] : 0,
                                'sale' => is_numeric($booking['Sale Price']) ? $booking['Sale Price'] : 0,
                                'passportNo' => $booking['Passport No'] ?? null,
                                'mobileNo' => $booking['Mobile No'] ?? null,
                                'billStatus' => $booking['Bill Status'] ?? null,
                            ]
                        );

                        Log::info('Booking saved for PNR: ' . ($booking['PNR'] ?? 'unknown'));
                    } catch (\Exception $e) {
                        Log::error('Error saving booking for PNR: ' . ($booking['PNR'] ?? 'unknown'), ['error' => $e->getMessage()]);
                    }
                }
            } catch (\Exception $e) {
                Log::error('Error processing bookings from ' . $url, ['error' => $e->getMessage()]);
            }
        } else {
            Log::error('Failed to fetch room bookings from ' . $url, ['status' => $response->status(), 'body' => $response->body()]);
        }
    }

    return response()->json(['message' => 'Room bookings fetched and saved successfully']);
}

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $clients=Client::all();
        $vendors=Vendor::all();
        $visa_prices=VisaPrice::where('status',1)->get();
        // $countryNames = [];
        // try {
        //     $response = Http::get('https://navigatortourism.com:3000/visa/document');
        //     if ($response->successful()) {
        //         $data = $response->json();
        //         $countryList=$data['body'];
        //         $countryNames = collect($countryList)->unique('country_name')->map(function ($entry) {
        //             return ['countryName' => $entry['country_name']];
        //         })->values()->toArray();
        //     } else {
        //         $countryNames=[];
        //     }
        // } catch (\Exception $e) {
        //     return response()->json(['error' => $e->getMessage()], 500);
        // }
        return Inertia::render('Service/Add', ['clients'=>$clients, 'vendors'=> $vendors, 'visa_prices'=>$visa_prices]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try{
            $request->validate([
                'service' => 'required|string',
                'details' => 'required|array',
                'details.*.passportNo' => 'required|string',
                // 'details.*.passportExpiryDate' => 'required|date',
                'details.*.passportType' => 'required|string',
            ]);

            // dd($request);

            // $serviceData = [
            //     'service' => $request->input('service'),
            //     'addedBy' => Auth::id(),
            //     'created_at' => now(),
            //     'updated_at' => now(),
            // ];

            $details = $request->input('details');

            // foreach($details as &$detail){
            //     unset($detail['country_list']);
            //     unset($detail['visa_type_list']);
            // }

            $countryWiseCount = collect($details)->groupBy('visaCountry')
                ->map(function ($group) {
                    return [
                        'country' => $group->first()['visaCountry'],
                        'count' => $group->count()
                    ];
                });

            // Create description string
            $description = $countryWiseCount->map(function ($item) {
                return "{$item['country']}- {$item['count']} Visa";
            })->implode(', ');

            // dd($description);

            $invoice = Invoice::create([
                'invoice_no' => 'INV' . time(),
                'name' => $details[0]['customerName'],
                'service_type' => $request->input('service'),
                'total' => $request->input('totalSale'),
                'paid' => $request->input('paidAmount'),
                'due' => $request->input('totalDue'),
                'payment_method' => $request->input('paymentMethod'),
                'method_name' => $request->input('bankName'),
                'transaction_id' => $request->input('transactionId'),
                'details' => $description, // Add the country-wise visa count as description
            ]);

            // dd($request->all());
            $services = [];
            foreach ($details as $detail) {
                $serviceData = [
                    'service' => $request->input('service'),
                    'addedBy' => Auth::id(),
                    'created_at' => now(),
                    'updated_at' => now(),
                    "passportNo"=>$detail['passportNo'],
                    "mobileNo"=>$detail['mobileNo'],
                    // "passportExpiryDate"=>$detail['passportExpiryDate'],
                    "passportType"=>$detail['passportType'],
                    "customerName"=>$detail['customerName'],
                    "visaCountry"=>$detail['visaCountry'],
                    "vendor"=>$detail['vendor'],
                    "cost"=>$detail['cost'],
                    "sale"=>$detail['sale'],
                    "profit"=>$detail['profit'],
                    "remarks"=>$detail['remarks'],
                    "client"=>$detail['client'],
                    "issueDate"=>$detail['issueDate'],
                    "visaType"=>$detail['visaType'],
                    "paxType"=>$detail['paxType'],
                    "paxTypeName"=>$detail['paxTypeName'],
                    'invoice_id' => $invoice->id,
                    'assigned_to' => $request->input('assigned_to'),
                    'visa_status' => $request->input('is_b2c') ? 'PENDING' : null,
                ];
                $services[] = $serviceData;
            }
            Service::insert($services);

            return redirect()->route('service.index')->with('success', 'Service created successfully');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            return redirect()->route('service.create')->with('errors', $errors);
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
        $type = request('type', 'default');
        if($type!='show' && $type!='edit'){
            // Handle the case where the client with the given ID is not found
            abort(404, 'Vendor not found');
        }
        else{
            $clients=Client::all();
            $vendors=Vendor::all();
            $visa_prices=VisaPrice::where('status',1)->get();
            // $countryNames = [];
            // try {
            //     $response = Http::get('https://navigatortourism.com:3000/visa/document');
            //     if ($response->successful()) {
            //         $data = $response->json();
            //         $countryList=$data['body'];
            //         $countryNames = collect($countryList)->unique('country_name')->map(function ($entry) {
            //             return ['countryName' => $entry['country_name']];
            //         })->values()->toArray();
            //     } else {
            //         $countryNames=[];
            //     }
            // } catch (\Exception $e) {
            //     return response()->json(['error' => $e->getMessage()], 500);
            // }
            $service = Service::with('invoice')->find($id);
            if (!$service) {
                abort(404, 'Service not found');
            }
            return Inertia::render('Service/Edit', ['service'=> $service, 'clients'=>$clients, 'vendors'=> $vendors, 'type'=>$type, 'visa_prices'=>$visa_prices]);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        try {
            $request->validate([
                'service' => 'required|string',
                'details' => 'required|array',
                'details.*.passportNo' => 'required|string',
                // 'details.*.passportExpiryDate' => 'required|date',
                'details.*.passportType' => 'required|string',
            ]);

            $service = Service::findOrFail($id);

            $details = $request->input('details')[0];

            // dd($request->all());

            $service->service = $request->input('service');
            $service->mobileNo = $details['mobileNo'];
            $service->passportNo = $details['passportNo'];
            // $service->passportExpiryDate = $details['passportExpiryDate'];
            $service->passportType = $details['passportType'];
            $service->customerName = $details['customerName'];
            $service->visaCountry = $details['visaCountry'];
            $service->vendor = $details['vendor'];
            $service->cost = $details['cost'];
            $service->sale = $details['sale'];
            $service->profit = $details['profit'];
            $service->remarks = $details['remarks'];
            $service->client = $details['client'];
            $service->issueDate = $details['issueDate'];
            $service->visaType = $details['visaType'];
            $service->paxType = $details['paxType'];
            $service->paxTypeName = $details['paxTypeName'];

            $service->save();

            $invoice = Invoice::findOrFail($request->input('invoice_id'));
            $invoice->payment_method = $request->input('paymentMethod');
            $invoice->method_name = $request->input('bankName');
            $invoice->paid = $request->input('paidAmount');
            $invoice->total = $request->input('totalSale');
            $invoice->due = $request->input('totalDue');
            $invoice->save();

            return redirect()->route('service.index')->with('success', 'Service updated successfully');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            return redirect()->route('service.edit', ['id' => $id])->with('errors', $errors);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request)
    {
        try {
            // Retrieve the client ID from the request
            $id = $request->input('serviceId');

            // Find the client by ID
            $service = Service::findOrFail($id);

            // Check if the user has permission to delete the client
            // Example: You might want to implement a policy or other authorization logic here

            // Delete the client
            $service->delete();

            // You can also return a success message or redirect as needed
            return redirect()->route('service.index')->with('success', 'Service deleted successfully');
        } catch (\Exception $e) {
            // Handle exceptions or errors, you might want to log them
            return redirect()->route('service.index')->with('error', 'Failed to delete service');
        }
    }

    public function approve(Request $request)
    {
        try {
            DB::beginTransaction();
            $id = $request->input('serviceId');

            $service = Service::findOrFail($id);

            // Store the original issueDate (if it's already set)
            $originalIssueDate = $service->issueDate;

            // Set status and reviewedBy, but don't change the issueDate
            $service->status = 'APPROVED';
            $service->reviewedBy = Auth::id();

            // Only update issueDate if it's not already set
            if (!$originalIssueDate) {
                $service->issueDate = now();
            }

            $service->save();

            $client = Client::findOrFail($service->client);
            $clientBalance = $client->balance + ($service->sale);
            $client->balance = $clientBalance;
            $client->save();

            $transactionOne = new Transaction();
            $transactionOne->type = 'Client ' . $service->service . ' Service';
            $transactionOne->status = 'APPROVED';
            $transactionOne->debitAmount = $service->sale;
            $transactionOne->creditAmount = 0.00;
            $transactionOne->balance = $clientBalance;
            $transactionOne->service = $service->id;
            $transactionOne->client = $service->client;
            $transactionOne->addedBy = Auth::id();
            $transactionOne->issueDate = $originalIssueDate ?: now();  // Use original issueDate
            $transactionOne->save();

            $vendor = Vendor::findOrFail($service->vendor);
            $vendorBalance = $vendor->balance + ($service->cost);
            $vendor->balance = $vendorBalance;
            $vendor->save();

            $transactionTwo = new Transaction();
            $transactionTwo->type = 'Vendor ' . $service->service . ' Service';
            $transactionTwo->status = 'APPROVED';
            $transactionTwo->debitAmount = 0.00;
            $transactionTwo->creditAmount = $service->cost;
            $transactionTwo->balance = $vendorBalance;
            $transactionTwo->service = $service->id;
            $transactionTwo->vendor = $service->vendor;
            $transactionTwo->addedBy = Auth::id();
            $transactionTwo->issueDate = $originalIssueDate ?: now();  // Use original issueDate
            $transactionTwo->save();

            $capitalAccountId = 4;
            $capital = Account::findOrFail($capitalAccountId);
            $capitalBalance = $capital->balance + 0 - ($service->profit);
            $capital->balance = $capitalBalance;
            $capital->save();

            $transactionThree = new Transaction();
            $transactionThree->type = $service->service . ' Service Profit';
            $transactionThree->status = 'APPROVED';
            $transactionThree->debitAmount = 0.00;
            $transactionThree->creditAmount = $service->profit;
            $transactionThree->balance = $capitalBalance;
            $transactionThree->service = $service->id;
            $transactionThree->account = $capitalAccountId;
            $transactionThree->addedBy = Auth::id();
            $transactionThree->issueDate = $originalIssueDate ?: now();  // Use original issueDate
            $transactionThree->save();

            DB::commit();

            return redirect()->route('service.index')->with('success', 'Service approved successfully');
        } catch (\Exception $e) {
            DB::rollback();
            return redirect()->route('service.index')->with('error', 'Failed to approve service');
        }
    }


    public function reject(Request $request)
    {
        try {
            // Retrieve the client ID from the request
            $id = $request->input('serviceId');

            // Find the client by ID
            $service = Service::findOrFail($id);

            $service->status='REJECTED';
            $service->reviewedBy=Auth::id();
            $service->save();

            // You can also return a success message or redirect as needed
            return redirect()->route('service.index')->with('success', 'Service rejected successfully');
        } catch (\Exception $e) {
            // Handle exceptions or errors, you might want to log them
            return redirect()->route('service.index')->with('error', 'Failed to reject service');
        }
    }

    public function change_status(Request $request)
    {
        try {
            // Retrieve the client ID from the request
            $id = $request->input('serviceId');
            $purpose = $request->input('purpose');

            // dd($id);

            // Find the client by ID
            $service = Service::findOrFail($id);

            $service->visa_status=$purpose;
            // $service->reviewedBy=Auth::id();
            $service->save();

            // You can also return a success message or redirect as needed
            return redirect()->route('service.index')->with('success', 'Service status changed successfully');
        } catch (\Exception $e) {
            // Handle exceptions or errors, you might want to log them
            return redirect()->route('service.index')->with('error', 'Failed to change service status');
        }
    }
    public function status(string $id)
    {
        try {
            // Find the initial service
            // $service = Service::find($id);
            $invoice = Invoice::where('invoice_no', $id)->first();

            if (!$invoice) {
                abort(404, 'Not found');
            }

            // Get all related services with same invoice_id
            $all_services = Service::where('invoice_id', $invoice->id)
                ->select('id', 'customerName', 'visa_status')
                ->get();

            return Inertia::render('Service/Show', [
                'all_services' => $all_services
            ]);
        } catch (\Exception $e) {
            abort(500, 'Error retrieving the details');
        }
    }

    // ServiceController.php
    public function servicesByClient($clientId)
    {
        $services = Service::where('client', $clientId)
            ->where('status','APPROVED')
            ->with(['vendor', 'addedBy']) // eager load as needed
            ->orderBy('id', 'desc')
            // ->paginate(50); // or use get() for all, but paginate is better for large data
            ->get();

        return response()->json($services);
    }
}
