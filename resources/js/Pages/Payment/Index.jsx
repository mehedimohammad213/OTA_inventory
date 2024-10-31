import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import DangerButton from "@/Components/DangerButton.jsx";
import { useState } from "react";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import Modal from "@/Components/Modal.jsx";

export default function Add({ auth, transactions }) {
    const [searchKeyword, setSearchKeyword] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const prettifyDate = (date) => {
        return new Date(date).toLocaleString("en-US", {
            day: "2-digit",
            month: "2-digit",
            year: "2-digit",
        });
    };

    const handleSearchChange = (e) => {
        setSearchKeyword(e.target.value);
    };
    console.log("transactions",transactions)
    const handleStartDateChange = (e) => {
        setStartDate(e.target.value);
    };

    const handleEndDateChange = (e) => {
        setEndDate(e.target.value);
    };

    const filteredTransactions = transactions.filter((transaction) => {
        const clientName = transaction.client?.name || "";
        const vendorName = transaction.vendor?.name || "";
        const accountName = transaction.account?.name || "";
        const transactionDetails = transaction.transactionDetails || "";
        const transactionDate = new Date(transaction.issueDate);
        const start = new Date(startDate);
        const end = new Date(endDate);

        return (
            (clientName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
            vendorName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
            accountName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
            transactionDetails.toLowerCase().includes
            (searchKeyword.toLowerCase())) &&
            (!startDate || transactionDate >= start) &&
            (!endDate || transactionDate <= end)
        );
    });

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Payment
                </h2>
            }
        >
            <Head title="Payment" />

            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex justify-between items-end mb-6">
                        <div className="w-full flex items-end space-x-4">
                            <div className="flex-grow">
                                <TextInput
                                    id="searchKeyword"
                                    type="text"
                                    name="searchKeyword"
                                    value={searchKeyword}
                                    className="h-9 block w-full"
                                    autoComplete="searchKeyword"
                                    placeholder="Search"
                                    onChange={handleSearchChange}
                                    required
                                />
                            </div>
                            <div className="flex items-center space-x-4">
                                <label htmlFor="startDate" className="flex-grow">From</label>
                                <input
                                    type="date"
                                    id="startDate"
                                    value={startDate}
                                    onChange={handleStartDateChange}
                                    className="h-9 px-2 block w-full rounded-md flex-grow border border-gray-300"
                                />
                            </div>
                            <div className="flex items-center space-x-4">
                                <label htmlFor="endDate" className="flex-grow">To</label>
                                <input
                                    type="date"
                                    id="endDate"
                                    value={endDate}
                                    onChange={handleEndDateChange}
                                      className="h-9 px-2 block w-full rounded-md flex-grow border border-gray-300"
                                />
                            </div>
                        </div>
                        <Link
                            href={route("payment.create")}
                            className="bg-blue-500 text-xs w-48 ml-5 font-bold text-white uppercase px-2 h-9 rounded-md flex items-center justify-center"
                        >
                            Create transaction
                        </Link>
                    </div>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            {filteredTransactions.length > 0 ? (
                                <div className="overflow-x-auto overflow-y-auto h-70vh">
                                    <table className="w-full bg-white border border-gray-300">
                                    <thead className="bg-white sticky top-[-1px] ">
                                            <tr>
                                                <th className="py-2 px-4 border-b text-center">
                                                    ID
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Issue Date
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Transaction Details
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Client
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Vendor
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Account
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Debit (BDT)
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Credit (BDT)
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Balance (BDT)
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredTransactions.map(
                                                (transaction) => (
                                                    <tr key={transaction.id}>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {transaction.id}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {prettifyDate(
                                                                transaction.issueDate
                                                            )}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {
                                                                transaction.transactionDetails
                                                            }
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {transaction.client
                                                                ? transaction
                                                                      .client
                                                                      .name
                                                                : "N/A"}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {transaction.vendor
                                                                ? transaction
                                                                      .vendor
                                                                      .name
                                                                : "N/A"}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {transaction.account
                                                                ? transaction
                                                                      .account
                                                                      .name
                                                                : "N/A"}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {
                                                                transaction.debitAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                                                            }
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {
                                                                transaction.creditAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                                                            }
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {
                                                                transaction.balance.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                                                            }
                                                        </td>
                                                    </tr>
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <h3 className="text-center">No data</h3>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
