import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";

export default function Dashboard({
    auth,
    totalClient,
    totalVendor,
    totalProfit,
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
                                        {totalClient}
                                    </p>
                                </div>
                                <div className="w-1/4 p-4 bg-yellow-500 text-white rounded-lg">
                                    <p>Total Pending Service:</p>
                                    <p className="text-3xl font-bold">
                                        {totalVendor}
                                    </p>
                                </div>
                                <div className="w-1/4 p-4 bg-green-500 text-white rounded-lg ml-4">
                                    <p>Total Approved Service:</p>
                                    <p className="text-3xl font-bold">
                                        {totalVendor}
                                    </p>
                                </div>
                                <div className="w-1/4 p-4 bg-red-500 text-white rounded-lg ml-4">
                                    <p>Total Rejected Service:</p>
                                    <p className="text-3xl font-bold">
                                        {totalVendor}
                                    </p>
                                </div>
                            </div>
                        )}
                        {auth.user.role === "ACCOUNTANT" && (
                            <div className="flex p-6 pb-0">
                                <div className="w-1/2 p-4 bg-yellow-500 text-white rounded-lg mr-4">
                                    <p>Total Pending Service:</p>
                                    <p className="text-3xl font-bold">
                                        {totalClient}
                                    </p>
                                </div>
                                <div className="w-1/2 p-4 bg-green-500 text-white rounded-lg">
                                    <p>Total Approved Service:</p>
                                    <p className="text-3xl font-bold">
                                        {totalVendor}
                                    </p>
                                </div>
                                <div className="w-1/2 p-4 bg-red-500 text-white rounded-lg ml-4">
                                    <p>Total Rejected Service:</p>
                                    <p className="text-3xl font-bold">
                                        {totalVendor}
                                    </p>
                                </div>
                            </div>
                        )}
                        {auth.user.role === "ACCOUNTANT" && (
                            <div className="flex p-6 pb-0">
                                <div className="w-1/3 p-4 bg-yellow-500 text-white rounded-lg mr-4">
                                    <p>Total Payable Amount:</p>
                                    <p className="text-3xl font-bold">
                                        {totalClient} BDT
                                    </p>
                                </div>
                                <div className="w-1/3 p-4 bg-green-500 text-white rounded-lg">
                                    <p>Total Receivable Amount:</p>
                                    <p className="text-3xl font-bold">
                                        {totalVendor} BDT
                                    </p>
                                </div>
                                <div className="w-1/3 p-4 bg-red-500 text-white rounded-lg ml-4">
                                    <p>Total Expense:</p>
                                    <p className="text-3xl font-bold">
                                        {totalProfit} BDT
                                    </p>
                                </div>
                            </div>
                        )}
                        {auth.user.role === "ADMIN" && (
                            <>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/2 p-4 bg-green-500 text-white rounded-lg mr-4">
                                        <p>Current Balance:</p>
                                        <p className="text-3xl font-bold">
                                            {totalClient} BDT
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-red-500 text-white rounded-lg">
                                        <p>Total Expense:</p>
                                        <p className="text-3xl font-bold">
                                            {totalVendor} BDT
                                        </p>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    <div className="w-full p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Visa:</p>
                                        <p className="text-1xl">
                                            Payable: {totalVendor} BDT
                                        </p>
                                        <p className="text-1xl">
                                            Receivable: {totalVendor} BDT
                                        </p>
                                    </div>
                                    {/* <div className="w-1/3 p-4 bg-yellow-500 text-white rounded-lg mr-4">
                                        <p>Air</p>
                                        <p className="text-1xl">
                                            Total Payable: {totalVendor} BDT
                                        </p>
                                        <p className="text-1xl">
                                            Total Receivable: {totalVendor} BDT
                                        </p>
                                    </div>
                                    <div className="w-1/3 p-4 bg-yellow-500 text-white rounded-lg mr-4">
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
                                <div className="flex p-6 pt-0 pb-0">
                                    <div className="w-1/2 p-4 rounded-lg mr-4">
                                        <p>Total Payable Amount: 23 BDT</p>
                                        <div className="overflow-x-auto overflow-y-auto h-37vh">
                                            <table className="w-full bg-white border border-gray-300">
                                                <thead>
                                                    <tr>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Name
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Amount (BDT)
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    <tr>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            VFS Global
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            10000
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    <div className="w-1/2 p-4 rounded-lg mr-4">
                                        <p>Total Receivable Amount: 230 BDT</p>
                                        <div className="overflow-x-auto overflow-y-auto h-37vh">
                                            <table className="w-full bg-white border border-gray-300">
                                                <thead>
                                                    <tr>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Name
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Amount (BDT)
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    <tr>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            Star Tech Ltd.
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            100000
                                                        </td>
                                                    </tr>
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
