import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, useForm } from "@inertiajs/react";
import { useState, useEffect } from "react";
import InputLabel from "@/Components/InputLabel.jsx";
import TextInput from "@/Components/TextInput.jsx";
import PrimaryButton from "@/Components/PrimaryButton.jsx";

export default function Dashboard({
    auth,
    totalClient,
    totalVendor,

    total_pending_service,
    total_approved_service,
    total_rejected_service,

    total_payable_amount,
    total_receivable_amount,

    total_expense,

    current_balance,
    visa_payable,
    visa_receivable,

    payable_vendor_wise,
    receivable_client_wise,

    expenses,
}) {
    // console.log(expenses);
    const { data, setData, get, processing, errors, reset } = useForm({
        from: "",
        to: "",
    });

    const [isOpen, setIsOpen] = useState(false);
    const toggleAccordion = () => setIsOpen(!isOpen);

   const submit = (e) => {
        e.preventDefault();
        const queryParams = new URLSearchParams();
        if (data.from) queryParams.append("from", data.from);
        if (data.to) queryParams.append("to", data.to);
        get(route("dashboard") + "?" + queryParams.toString());
    };

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const fromDate = params.get("from");
        const toDate = params.get("to");

        if (fromDate && toDate) {
            setData({ from: fromDate, to: toDate });
        } else {
            const today = new Date();
            const oneMonthAgo = new Date();
            oneMonthAgo.setDate(today.getDate() - 30);

            const formatDate = (date) => date.toISOString().split("T")[0];

            setData({
                from: formatDate(oneMonthAgo),
                to: formatDate(today),
            });
        }
    }, []);

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Dashboard
                </h2>
            }
        >
            <Head title="Dashboard" />

            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg pb-6">
                        {auth.user.role === "USER" && (
                            <div className="flex p-6 pb-0">
                                <div className="w-1/4 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                    <p>Total Clients:</p>
                                    <p className="text-3xl font-bold">
                                        {totalClient.toLocaleString()}
                                    </p>
                                </div>
                                <div className="w-1/4 p-4 bg-yellow-500 text-white rounded-lg">
                                    <p>Total Pending Service:</p>
                                    <p className="text-3xl font-bold">
                                        {total_pending_service.toLocaleString()}
                                    </p>
                                </div>
                                <div className="w-1/4 p-4 bg-green-500 text-white rounded-lg ml-4">
                                    <p>Total Approved Service:</p>
                                    <p className="text-3xl font-bold">
                                        {total_approved_service.toLocaleString()}
                                    </p>
                                </div>
                                <div className="w-1/4 p-4 bg-red-500 text-white rounded-lg ml-4">
                                    <p>Total Rejected Service:</p>
                                    <p className="text-3xl font-bold">
                                        {total_rejected_service.toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        )}
                        {auth.user.role === "ACCOUNTANT" && (
                            <>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Total Client:</p>
                                        <p className="text-3xl font-bold">
                                            {totalClient.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg">
                                        <p>Total Vendor:</p>
                                        <p className="text-3xl font-bold">
                                            {totalVendor.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/2 p-4 bg-yellow-500 text-white rounded-lg mr-4">
                                        <p>Total Pending Service:</p>
                                        <p className="text-3xl font-bold">
                                            {total_pending_service.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-green-500 text-white rounded-lg">
                                        <p>Total Approved Service:</p>
                                        <p className="text-3xl font-bold">
                                            {total_approved_service.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-red-500 text-white rounded-lg ml-4">
                                        <p>Total Rejected Service:</p>
                                        <p className="text-3xl font-bold">
                                            {total_rejected_service.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/3 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Total Payable Amount:</p>
                                        <p className="text-3xl font-bold">
                                            {total_payable_amount.toLocaleString()}{" "}
                                            BDT
                                        </p>
                                    </div>
                                    <div className="w-1/3 p-4 bg-green-500 text-white rounded-lg">
                                        <p>Total Receivable Amount:</p>
                                        <p className="text-3xl font-bold">
                                            {total_receivable_amount.toLocaleString()}{" "}
                                            BDT
                                        </p>
                                    </div>
                                    <div className="w-1/3 p-4 bg-red-500 text-white rounded-lg ml-4">
                                        <p>Total Expense:</p>
                                        <p className="text-3xl font-bold">
                                            {total_expense.toLocaleString()} BDT
                                        </p>
                                    </div>
                                </div>
                            </>
                        )}
                        {auth.user.role === "ADMIN" && (
                            <>
                                <div className="flex p-6 space-x-4">
                                    <div className="w-1/2">
                                        <InputLabel
                                            htmlFor="name"
                                            className="invisible"
                                            value={<>To generate report</>}
                                        />
                                        <button
                                            className="bg-blue-500 text-white px-4 py-2 rounded"
                                            onClick={async () => {
                                                try {
                                                    const response =
                                                        await axios.get(
                                                            "/download-pdf"
                                                        );
                                                    if (
                                                        response.status === 200
                                                    ) {
                                                        alert(
                                                            "PDF generated and email sent successfully!"
                                                        );
                                                    }
                                                } catch (error) {
                                                    console.error(
                                                        "Error generating PDF:",
                                                        error
                                                    );
                                                    alert(
                                                        "Failed to generate PDF. Please try again."
                                                    );
                                                }
                                            }}
                                        >
                                            Generate Report
                                        </button>
                                    </div>
                                    <div className="w-1/2">
                                        <form onSubmit={submit}>
                                            <div className="flex">
                                                <div className="w-1/2 mr-4">
                                                    <InputLabel
                                                        htmlFor="name"
                                                        value={<>From</>}
                                                    />
                                                    <TextInput
                                                        id="from_date"
                                                        type="date"
                                                        name="from_date"
                                                        value={data.from}
                                                        className="mt-1 block w-full"
                                                        autoComplete="from_date"
                                                        isFocused={false}
                                                        required
                                                        onChange={(e) =>
                                                            setData(
                                                                "from",
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                    {/* <InputError
                                        message={errors.name}
                                        className="mt-2"
                                    /> */}
                                                </div>
                                                <div className="w-1/2 mr-4">
                                                    <InputLabel
                                                        htmlFor="name"
                                                        value={<>To</>}
                                                    />
                                                    <TextInput
                                                        id="to_date"
                                                        type="date"
                                                        name="to_date"
                                                        value={data.to}
                                                        className="mt-1 block w-full"
                                                        autoComplete="to_date"
                                                        isFocused={false}
                                                        required
                                                        onChange={(e) =>
                                                            setData(
                                                                "to",
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                    {/* <InputError
                                        message={errors.name}
                                        className="mt-2"
                                    /> */}
                                                </div>
                                                <div className="w-1/">
                                                    <InputLabel
                                                        htmlFor="apply"
                                                        className="invisible"
                                                        value={<>Apply</>}
                                                    />
                                                    <PrimaryButton className="bg-green-500 text-white px-4 mt-1 py-3 rounded w-full">
                                                        Apply
                                                    </PrimaryButton>
                                                </div>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                                <div className="flex p-6 pt-0 pb-0">
                                    <div className="w-full p-4 bg-green-500 text-white rounded-lg">
                                        <p>Capital / Current Balance</p>
                                        <p className="text-3xl font-bold">
                                            {Math.abs(
                                                current_balance
                                            ).toLocaleString()}{" "}
                                            BDT
                                        </p>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    {/* <div className="w-full p-4 bg-red-500 text-white rounded-lg">
                                        <p>Total Expense</p>
                                        <p className="text-3xl font-bold">
                                            {total_expense.toLocaleString()} BDT
                                        </p>
                                    </div> */}
                                    <div className="w-full">
                                        <div
                                            className="cursor-pointer p-4 bg-red-500 text-white font-bold rounded-t-lg flex items-center justify-between"
                                            onClick={toggleAccordion}
                                        >
             <span>
            Total Expense:{" "}
            {new Intl.NumberFormat("en-GB").format(
                Math.floor(
                    expenses.reduce((sum, purpose) => {
                        // Ensure the purpose.total is a valid number before adding it to the sum
                        const total = Number(purpose.total);
                        return isNaN(total) ? sum : sum + total;
                    }, 0)
                )
            )}{" "}
            BDT
        </span>
                                            {/* <span>{isOpen ? "▲" : "▼"}</span> */}
                                        </div>
                                        {/* {isOpen && ( */}
                                            <div className="p-4 bg-blue-100 text-gray-800 rounded-b-lg">
                                                <div className="overflow-x-auto overflow-y-auto h-37vh">
                                                    <table className="w-full bg-white border border-gray-300">
                                                        <thead>
                                                            <tr>
                                                                <th className="py-2 px-4 border-b text-center">
                                                                    Purpose
                                                                </th>
                                                                <th className="py-2 px-4 border-b text-center">
                                                                    Amount (BDT)
                                                                </th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {expenses.map(
                                                                (
                                                                    purpose,
                                                                    index
                                                                ) => (
                                                                    <tr
                                                                        key={
                                                                            index
                                                                        }
                                                                    >
                                                                        <td className="py-2 px-4 border-b text-center">
                                                                            {
                                                                                purpose.purpose
                                                                            }
                                                                        </td>
                                                                        <td className="py-2 px-4 border-b text-center">
                                                                            {purpose.total
                                                                                .toString()
                                                                                .replace(
                                                                                    /\B(?=(\d{3})+(?!\d))/g,
                                                                                    ","
                                                                                )}
                                                                        </td>
                                                                    </tr>
                                                                )
                                                            )}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        {/* )} */}
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Total Visa</p>
                                        <p className="text-3xl font-bold">
                                            {(
                                                total_pending_service +
                                                total_approved_service
                                            ).toLocaleString()}{" "}
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg">
                                        <p>Total Air Ticket</p>
                                        <p className="text-3xl font-bold">
                                            {0}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Visa</p>
                                        <p className="text-1xl">
                                           Vendor Due:{" "}
                                            {total_payable_amount.toLocaleString()} BDT
                                        </p>
                                        <p className="text-1xl">
                                            Client Due:{" "}
                                            {total_receivable_amount.toLocaleString()}{" "}
                                            BDT
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg">
                                        <p>Air Ticket</p>
                                        <p className="text-1xl">
                                          Vendor Due: {0} BDT
                                        </p>
                                        <p className="text-1xl">Client Due: {0} BDT</p>
                                    </div>
                                    {/* <div className="w-1/3 p-4 bg-yellow-500 text-white rounded-lg mr-4">
                                        <p>Package</p>
                                        <p className="text-1xl">
                                            Total Payable: {totalVendor} BDT
                                        </p>
                                        <p className="text-1xl">
                                            Total Receivable: {totalVendor} BDT
                                        </p>
                                    </div>
                                    <div className="w-1/3 p-4 bg-yellow-500 text-white rounded-lg">
                                        <p>Package</p>
                                        <p className="text-1xl">
                                            Total Payable: {totalVendor} BDT
                                        </p>
                                        <p className="text-1xl">
                                            Total Receivable: {totalVendor} BDT
                                        </p>
                                    </div> */}
                                </div>

                                <div className="flex p-6 pb-0">

                                <div className="w-1/2 p-4 bg-blue-100 rounded-lg">
                                <p className="mb-1">
                                    Total Collection:{" "}
                                    <b>
                                        BDT{" "}
                                        {/* Format the total credit amount with commas and two decimals */}
                                        {new Intl.NumberFormat('en-BD', {
                                            style: 'decimal',
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                        }).format(
                                            receivable_client_wise.reduce((total, client) => total + (parseFloat(client.credit) || 0), 0)
                                        )}
                                    </b>
                                </p>
                                <div className="overflow-x-auto overflow-y-auto h-37vh">
                                    <table className="w-full bg-white border border-gray-300">
                                        <thead>
                                            <tr>
                                                <th className="py-2 px-4 border-b text-center">Client</th>
                                                <th className="py-2 px-4 border-b text-center">Amount (BDT)</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {receivable_client_wise.map((client, index) => (
                                                <tr key={index}>
                                                    <td className="py-2 px-4 border-b text-center">{client.name}</td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {/* Format client credit amount with commas */}
                                                        {new Intl.NumberFormat('en-BD', {
                                                            style: 'decimal',
                                                            minimumFractionDigits: 2,
                                                            maximumFractionDigits: 2
                                                        }).format(parseFloat(client.credit) || 0)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                                <div className="w-1/2 p-4 bg-blue-100 rounded-lg mr-4">
                                    <p className="mb-1">
                                        Total Vendor Payment:{" "}
                                        <b>
                                            BDT{" "}
                                            {/* Ensure the total debit amount is properly calculated and formatted */}
                                            {new Intl.NumberFormat('en-BD', {
                                                style: 'decimal',
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2
                                            }).format(
                                                payable_vendor_wise.reduce((total, vendor) => total + (parseFloat(vendor.debit) || 0), 0)
                                            )}
                                        </b>
                                    </p>
                                    <div className="overflow-x-auto overflow-y-auto h-37vh">
                                        <table className="w-full bg-white border border-gray-300">
                                            <thead>
                                                <tr>
                                                    <th className="py-2 px-4 border-b text-center">Vendor</th>
                                                    <th className="py-2 px-4 border-b text-center">Amount (BDT)</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {payable_vendor_wise.map((vendor, index) => (
                                                    <tr key={index}>
                                                        <td className="py-2 px-4 border-b text-center">{vendor.name}</td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {/* Ensure vendor.debit is parsed correctly as a number */}
                                                            {new Intl.NumberFormat('en-BD', {
                                                                style: 'decimal',
                                                                minimumFractionDigits: 2,
                                                                maximumFractionDigits: 2
                                                            }).format(parseFloat(vendor.debit) || 0)}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/2 p-4 bg-blue-100 rounded-lg mr-4">
                                        <p className="mb-1">
                                            Total Vendor Due:{" "}
                                            <b>
                                                {total_payable_amount.toLocaleString()}{" "}
                                                BDT
                                            </b>
                                        </p>
                                        <div className="overflow-x-auto overflow-y-auto h-37vh">
                                            <table className="w-full bg-white border border-gray-300">
                                                <thead>
                                                    <tr>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Vendor
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Amount (BDT)
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {payable_vendor_wise.map(
                                                        (vendor, index) => (
                                                            <tr key={index}>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {
                                                                        vendor.name
                                                                    }
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {vendor.balance
                                                                        .toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        )}
                                                                </td>
                                                            </tr>
                                                        )
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-100 rounded-lg">
                                        <p className="mb-1">
                                            Total Client Due:{" "}
                                            <b>
                                                {total_receivable_amount.toLocaleString()}{" "}
                                                BDT
                                            </b>
                                        </p>
                                        <div className="overflow-x-auto overflow-y-auto h-37vh">
                                            <table className="w-full bg-white border border-gray-300">
                                                <thead>
                                                    <tr>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Client
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Amount (BDT)
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {receivable_client_wise.map(
                                                        (client, index) => (
                                                            <tr key={index}>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {
                                                                        client.name
                                                                    }
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {client.balance
                                                                        .toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        )}
                                                                </td>
                                                            </tr>
                                                        )
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
