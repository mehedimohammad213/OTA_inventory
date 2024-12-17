import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import { useState } from "react";
import SecondaryButton from "@/Components/SecondaryButton.jsx";

export default function Add({ auth, transactions }) {
    const [searchKeyword, setSearchKeyword] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [vendorStatus, setVendorStatus] = useState("ALL");
    const [subNames, setSubNames] = useState([]);
    const [selectedSubName, setSelectedSubName] = useState("");

    const prettifyDate = (date) => {
        return new Date(date).toLocaleString("en-US", {
            day: "2-digit",
            month: "2-digit",
            year: "2-digit",
        });
    };

    const handleVendorStatusChange = (e) => {
        const status = e.target.value;
        setVendorStatus(status);

        if (status === "Loan" || status === "Expense" || status === "Capital") {
            const filteredSubNames = transactions
                .filter((transaction) => transaction.account?.name === status)
                .flatMap((transaction) => {
                    return JSON.parse(transaction.account?.subNames || "[]");
                });

            // Use a Set to remove duplicates and convert back to an array
            const uniqueSubNames = Array.from(
                new Set(filteredSubNames.map((subName) => subName.name))
            ).map((uniqueName) => ({
                name: uniqueName,
            }));

            setSubNames(uniqueSubNames);
        } else {
            setSubNames([]);
            setSelectedSubName(""); // Reset sub-name selection
        }
    };

    const handleSubNameChange = (e) => {
        const selectedValue = e.target.value;
        setSelectedSubName(selectedValue); // Update the selected subName
    };

    const handleSearchChange = (e) => {
        setSearchKeyword(e.target.value);
    };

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
        const transactionId = transaction.id?.toString() || "";
        const start = new Date(startDate);
        const end = new Date(endDate);

        let subTypeMatches = true;
        if (selectedSubName) {
            if (transaction.account && transaction.account.subNames) {
                try {
                    const parsedSubNames = JSON.parse(transaction.account.subNames);
                    if (Array.isArray(parsedSubNames) && parsedSubNames.length > 0) {
                        const matchedSubName = parsedSubNames.find(
                            (sub) => sub.id == transaction.subType
                        );
                        subTypeMatches =
                            matchedSubName?.name === selectedSubName ||
                            transaction.subType === null;
                    } else {
                        subTypeMatches = false;
                    }
                } catch (error) {
                    console.error("Error parsing subNames:", error);
                    subTypeMatches = false;
                }
            } else {
                subTypeMatches = false;
            }
        }

        return (
            (clientName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
                vendorName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
                accountName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
                transactionDetails.toLowerCase().includes(searchKeyword.toLowerCase()) ||
                transactionId.includes(searchKeyword)) && // Add id check here
            (!startDate || transactionDate >= start) &&
            (!endDate || transactionDate <= end) &&
            (vendorStatus === "ALL" || accountName === vendorStatus) &&
            subTypeMatches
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
                            <div className="flex-grow w-1/2">
                            <label htmlFor="client" className="block text-sm font-medium text-gray-700">
      ID, Transaction Details, Client, Vendor, Account
    </label>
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
                            <div className="w-1/4 mr-4">
                            <label htmlFor="client" className="block text-sm font-medium text-gray-700">
      Account
    </label>
                                <select
                                    id="vendorStatus"
                                    name="vendorStatus"
                                    className="block w-full h-9 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                    value={vendorStatus}
                                    onChange={handleVendorStatusChange}
                                >
                                    <option value="ALL">All</option>
                                    <option value="Loan">Loan</option>
                                    <option value="Expense">Expense</option>
                                    <option value="Capital">Capital</option>
                                </select>
                            </div>

                            {(vendorStatus === "Loan" ||
                                vendorStatus === "Expense" ||
                                vendorStatus === "Capital") && (
                                <div className="w-1/4 mr-4">
                                                     <label htmlFor="client" className="block text-sm font-medium text-gray-700">
      Category
    </label>
                                    <select
                                        id="subName"
                                        name="subName"
                                        className="block w-full h-9 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                        value={selectedSubName}
                                        onChange={handleSubNameChange}
                                    >
                                        <option value="">All </option>
                                        {subNames.map((subName, index) => (
                                            <option key={index} value={subName.name}>
                                                {subName.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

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
                                        <thead className="bg-white sticky top-[-1px]">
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
                                                    Category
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
                                            {filteredTransactions.map((transaction) => (
                                                <tr key={transaction.id}>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {transaction.id}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {prettifyDate(transaction.issueDate)}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {transaction.transactionDetails}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {transaction.client?.name || "N/A"}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {transaction.vendor?.name || "N/A"}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {transaction.account?.name || "N/A"}
                                                    </td>

                                <td className="py-2 px-4 border-b text-center">
                                    {transaction.account && transaction.account.subNames
                                        ? (() => {
                                            try {
                                                const parsedSubNames = JSON.parse(transaction.account.subNames);

                                                if (Array.isArray(parsedSubNames) && parsedSubNames.length > 0) {
                                                    const matchedSubName = parsedSubNames.find(sub => sub.id == transaction.subType);

                                                    return matchedSubName ? matchedSubName.name : "N/A";
                                                } else {
                                                    return "N/A";
                                                }
                                            } catch (error) {
                                                console.error("Error parsing subNames:", error);
                                                return "N/A";
                                            }
                                        })()
                                        : "N/A"}
                                </td>

                                                    <td className="py-2 px-4 border-b text-center">
                                                        {transaction.debitAmount.toLocaleString()}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {transaction.creditAmount.toLocaleString()}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {transaction.balance.toLocaleString()}
                                                    </td>
                                                </tr>
                                            ))}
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
