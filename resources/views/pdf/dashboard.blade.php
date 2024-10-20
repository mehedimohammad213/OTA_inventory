<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard PDF</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 10px;
        }

        /* .flex {
            display: flex;
            justify-content: space-between;
        } */



        .p-4 {
            padding: 16px;
        }

        .bg-green-500 {
            background-color: #48bb78;
            color: white;
        }

        .bg-red-500 {
            background-color: #f56565;
            color: white;
        }

        .bg-blue-500 {
            background-color: #4299e1;
            color: white;
        }

        .bg-blue-100 {
            background-color: #ebf8ff;
        }

        .rounded-lg {
            border-radius: 0.5rem;
        }

        .text-3xl {
            font-size: 1.875rem;
        }

        p {
            margin: 0 !important;
            margin-bottom: 6px !important;
        }

        .font-bold {
            font-weight: bold;
        }

        table {
            width: 100%;


        }

        th,
        td {

            padding: 4px;
            text-align: center;
        }
    </style>
    <style>
        @media print {
            table {
                page-break-inside: auto;
            }

            tr {
                page-break-inside: avoid;
                page-break-after: auto;
            }

            thead {
                display: table-header-group;
            }

            tfoot {
                display: table-footer-group;
            }
        }

        table {
            table-layout: fixed;
            width: 100%;
        }

        td,
        th {
            word-wrap: break-word;
        }

        .table-container {
            max-height: 100%;

        }
    </style>
</head>

<body>
    <div style="width: 100%;">
        <div style="background-color: white; ">
            <table style="width: 100%;">
                <tr>
                    <!-- Capital / Current Balance -->
                    <td style="width: 33.33%; text-align: left; vertical-align: top;">
                        <div style="padding: 16px; margin-right: 8px; background-color: #48bb78; border-radius: 8px; color: white;">
                            <p style="font-size: 12px;">Capital / Current Balance:</p>
                            <p style="font-size: 16px; font-weight: bold;">{{ number_format($current_balance) }} BDT</p>
                        </div>
                    </td>

                    <!-- Total Expense -->
                    <td style="width: 33.33%; text-align: left; vertical-align: top;">
                        <div style="padding: 16px; margin-right: 8px; background-color: #f56565; border-radius: 8px; color: white;">
                            <p style="font-size: 12px; ">Total Expense:</p>
                            <p style="font-size: 16px; font-weight: bold;">{{ number_format($total_expense) }} BDT</p>
                        </div>
                    </td>

                    <!-- Visa -->
                    <td style="width: 33.33%; text-align: left; vertical-align: top;">
                        <div style="padding: 8px; background-color: #4299e1;  border-radius: 8px; color: white;">
                            <p style="font-size: 12px;">Visa:</p>
                            <p style="font-size: 12px;margin-bottom: 0px !important;">Payable:<span style="font-size: 14px;">{{ number_format($visa_payable) }} BDT</span> </p>
                            <p style="font-size: 12px;">Receivable:<span style="font-size: 14px;">{{ number_format($visa_receivable) }} BDT</span> </p>
                        </div>
                    </td>
                </tr>
            </table>
        </div>
    </div>


    <div style="width: 100%; ">
        <!-- Payable Amount Section -->
        <div style="width: 100%; box-sizing: border-box; padding-right: 2%; margin-top:20px">
            <div style="padding: 10px; background-color: rgb(219, 234, 254); border-radius: 8px;">
                <p style="font-size: 14px; text-align:center">Total Payable Amount: <b>{{ number_format($total_payable_amount) }} BDT</b></p>
                <div class="table-container">
                    <table style="background-color: white; width: 100%;">
                        <thead>
                            <tr>
                                <th style="font-size: 14px;">Vendor</th>
                                <th style="font-size: 14px;">Amount (BDT)</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach($payable_vendor_wise as $vendor)
                            <tr>
                                <td style="font-size: 12px;">{{ $vendor->name }}</td>
                                <td style="font-size: 12px;">{{ number_format($vendor->balance) }}</td>
                            </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- Receivable Amount Section -->
        <div style="width: 100%; box-sizing: border-box; margin-top:30px">
            <div style="padding: 10px; background-color: rgb(219, 234, 254); border-radius: 8px;">
                <p style="font-size: 14px; text-align:center">Total Receivable Amount: <b>{{ number_format($total_receivable_amount) }} BDT</b></p>
                <div class="table-container">
                    <table style="background-color: white; width: 100%;">
                        <thead>
                            <tr>
                                <th style="font-size: 14px; font-weight:bold">Client</th>
                                <th style="font-size: 14px; font-weight:bold">Amount (BDT)</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach($receivable_client_wise as $client)
                            <tr>
                                <td style="font-size: 12px;">{{ $client->name }}</td>
                                <td style="font-size: 12px;">{{ number_format($client->balance) }}</td>
                            </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>










</body>

</html>