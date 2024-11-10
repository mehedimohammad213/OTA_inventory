import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import InputLabel from "@/Components/InputLabel.jsx";
import TextInput from "@/Components/TextInput.jsx";
import InputError from "@/Components/InputError.jsx";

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
}) {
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
                                <div className="flex  p-6 space-x-4">
                                    <div className="w-1/3">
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
                                    <div className="w-1/3">
                                        <InputLabel
                                            htmlFor="name"
                                            value={<>From</>}
                                        />
                                        <TextInput
                                            id="name"
                                            type="date"
                                            name="name"
                                            value=""
                                            className="mt-1 block w-full"
                                            autoComplete="name"
                                            isFocused={true}
                                            required
                                            onChange={(e) =>
                                                setData("name", e.target.value)
                                            }
                                        />
                                        {/* <InputError
                                        message={errors.name}
                                        className="mt-2"
                                    /> */}
                                    </div>
                                    <div className="w-1/3">
                                        <InputLabel
                                            htmlFor="name"
                                            value={<>To</>}
                                        />
                                        <TextInput
                                            id="name"
                                            type="date"
                                            name="name"
                                            value=""
                                            className="mt-1 block w-full"
                                            autoComplete="name"
                                            isFocused={true}
                                            required
                                            onChange={(e) =>
                                                setData("name", e.target.value)
                                            }
                                        />
                                        {/* <InputError
                                        message={errors.name}
                                        className="mt-2"
                                    /> */}
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/2 p-4 bg-green-500 text-white rounded-lg mr-4">
                                        <p>Capital / Current Balance</p>
                                        <p className="text-3xl font-bold">
                                            {-current_balance.toLocaleString()}{" "}
                                            BDT
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-red-500 text-white rounded-lg">
                                        <p>Total Expense</p>
                                        <p className="text-3xl font-bold">
                                            {total_expense.toLocaleString()} BDT
                                        </p>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Total Visa</p>
                                        <p className="text-3xl font-bold">
                                            {-current_balance.toLocaleString()}{" "}
                                            BDT
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg">
                                        <p>Total Air Ticket</p>
                                        <p className="text-3xl font-bold">
                                            {total_expense.toLocaleString()} BDT
                                        </p>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Visa</p>
                                        <p className="text-1xl">
                                            Payable:{" "}
                                            {visa_payable.toLocaleString()} BDT
                                        </p>
                                        <p className="text-1xl">
                                            Receivable{" "}
                                            {visa_receivable.toLocaleString()}{" "}
                                            BDT
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Air</p>
                                        <p className="text-1xl">
                                            Total Payable: {totalVendor} BDT
                                        </p>
                                        <p className="text-1xl">
                                            Total Receivable: {totalVendor} BDT
                                        </p>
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
                                    <div className="w-1/2 p-4 bg-blue-100 rounded-lg mr-4">
                                        <p className="mb-1">
                                            Total Payable Amount:{" "}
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
                                    <div className="w-1/2 p-4 bg-blue-100 rounded-lg mr-4">
                                        <p className="mb-1">
                                            Total Receivable Amount:{" "}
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
