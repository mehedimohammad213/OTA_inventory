<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard PDF</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 20px;
        }
        .flex {
            display: flex;
            justify-content: space-between;
        }
        .p-4 {
            padding: 16px;
        }
        .bg-green-500 { background-color: #48bb78; color: white; }
        .bg-red-500 { background-color: #f56565; color: white; }
        .bg-blue-500 { background-color: #4299e1; color: white; }
        .bg-blue-100 { background-color: #ebf8ff; }
        .rounded-lg { border-radius: 0.5rem; }
        .text-3xl { font-size: 1.875rem; }
        .font-bold { font-weight: bold; }
        table {
            width: 100%;
            border-collapse: collapse;
        }
        th, td {
            border: 1px solid #ccc;
            padding: 8px;
            text-align: center;
        }
        th {
            background-color: #f1f1f1;
        }
    </style>
</head>
<body>
    <div class="flex p-4">
        <div class="w-1/2 p-4 bg-green-500 rounded-lg mr-4">
            <p>Capital / Current Balance:</p>
            <p class="text-3xl font-bold">{{ number_format($current_balance) }} BDT</p>
        </div>
    </div>

    <div class="flex p-4">
    <div class="w-1/2 p-4 bg-red-500 rounded-lg">
            <p>Total Expense:</p>
            <p class="text-3xl font-bold">{{ number_format($total_expense) }} BDT</p>
        </div>
    </div>

    <div class="flex p-4">
        <div class="w-full p-4 bg-blue-500 rounded-lg mr-4">
            <p>Visa:</p>
            <p class="text-xl">Payable: {{ number_format($visa_payable) }} BDT</p>
            <p class="text-xl">Receivable: {{ number_format($visa_receivable) }} BDT</p>
        </div>
    </div>

    <div class="flex p-4">
        <div class="w-1/2 p-4 bg-blue-100 rounded-lg mr-4">
            <p>Total Payable Amount: <b>{{ number_format($total_payable_amount) }} BDT</b></p>
            <div class="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Vendor</th>
                            <th>Amount (BDT)</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($payable_vendor_wise as $vendor)
                            <tr>
                                <td>{{ $vendor->name }}</td>
                                <td>{{ number_format($vendor->balance) }}</td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>
    </div>
    <div class="flex p-4">
    <div class="w-1/2 p-4 bg-blue-100 rounded-lg mr-4">
            <p>Total Receivable Amount: <b>{{ number_format($total_receivable_amount) }} BDT</b></p>
            <div class="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Client</th>
                            <th>Amount (BDT)</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($receivable_client_wise as $client)
                            <tr>
                                <td>{{ $client->name }}</td>
                                <td>{{ number_format($client->balance) }}</td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</body>
</html>
