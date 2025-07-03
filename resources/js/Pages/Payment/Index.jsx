import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import { useState } from "react";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import { router } from '@inertiajs/react';
import Modal from "@/Components/Modal";

export default function Add({ auth, transactions, filters, allSubNames }) {
    const [searchKeyword, setSearchKeyword] = useState(filters.searchKeyword || "");
    const [startDate, setStartDate] = useState(filters.startDate || "");
    const [endDate, setEndDate] = useState(filters.endDate || "");
    const [vendorStatus, setVendorStatus] = useState(filters.vendorStatus || "ALL");
    const [selectedSubName, setSelectedSubName] = useState(filters.selectedSubName || "");
    const [subNames, setSubNames] = useState([]);
    const [subNamesByAccount, setSubNamesByAccount] = useState(() => {
        const grouped = {};
        allSubNames?.forEach(account => {
            grouped[account.name] = account.subNames;
        });
        return grouped;
    });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState(null);

    const currentSubNames = subNamesByAccount[vendorStatus] || [];

    const prettifyDate = (date) => {
        return new Date(date).toLocaleString("en-US", {
            day: "2-digit",
            month: "2-digit",
            year: "2-digit",
        });
    };

    const handleSubNameChange = (e) => {
        setSelectedSubName(e.target.value);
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

    const applyFilters = () => {
        const filters = {
            searchKeyword,
            startDate,
            endDate,
            vendorStatus,
            selectedSubName,
        };
        router.get(route('payment.index'), filters, {
            preserveState: true,
            replace: true,
        });
    };

    const handlePageChange = (page) => {
        const filters = {
            searchKeyword,
            startDate,
            endDate,
            vendorStatus,
            selectedSubName,
            page,
        };
        router.get(route('payment.index'), filters, {
            preserveState: true,
            replace: true,
        });
    };

    const handleVendorStatusChange = (e) => {
        const status = e.target.value;
        setVendorStatus(status);
        setSelectedSubName("");
        if (status === "Loan" || status === "Expense" || status === "Capital") {
            const filteredSubNames = transactions.data
                .filter((transaction) => transaction.account?.name === status)
                .flatMap((transaction) => {
                    try {
                        return JSON.parse(transaction.account?.subNames || "[]");
                    } catch (error) {
                        console.error("Error parsing subNames:", error);
                        return [];
                    }
                });

            const uniqueSubNames = Array.from(
                new Set(filteredSubNames.map((subName) => subName.id))
            ).map((uniqueId) => {
                const subName = filteredSubNames.find((sn) => sn.id === uniqueId);
                return {
                    id: subName.id,
                    name: subName.name,
                };
            });

            setSubNames(uniqueSubNames);
        } else {
            setSubNames([]);
            setSelectedSubName("");
        }
    };

    const groupedTransactions = () => {
        const seenGroupIds = new Set();
        const filtered = transactions.data.filter((transaction) => {
            // Use group_id or fallback to id for null group_id
            const effectiveGroupId = transaction.group_id || `legacy_${transaction.id}`;
            
            if (seenGroupIds.has(effectiveGroupId)) {
                return false;
            }

            seenGroupIds.add(effectiveGroupId);
            const groupTransactions = transactions.data.filter(
                (t) => (t.group_id || `legacy_${t.id}`) === effectiveGroupId
            );
            const preferred = groupTransactions.find(
                (t) => parseFloat(t.creditAmount || 0) !== 0 || parseFloat(t.debitAmount || 0) !== 0
            ) || groupTransactions[0];

            return transaction.id === preferred.id;
        });

        return filtered;
    };

    const getRelatedTransactions = (groupId, transactionId) => {
        // Handle null group_id by matching transactionId
        if (!groupId) {
            return transactions.data.filter((t) => t.id === transactionId);
        }
        return transactions.data.filter((t) => t.group_id === groupId);
    };

    const handleDetailsClick = (transaction) => {
        setSelectedTransaction(transaction);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedTransaction(null);
    };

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
                        <form className="w-full" onSubmit={(e) => {
                            e.preventDefault();
                            applyFilters();
                        }}>
                            <div className="w-full">
                                <div className="flex items-end space-x-4 mb-3">
                                    <div className="flex-grow w-1/2">
                                        <label htmlFor="searchKeyword" className="block text-sm font-medium text-gray-700">
                                            Search
                                        </label>
                                        <TextInput
                                            id="searchKeyword"
                                            type="text"
                                            name="searchKeyword"
                                            value={searchKeyword}
                                            className="h-9 block w-full"
                                            autoComplete="searchKeyword"
                                            placeholder="Search with ID, Transaction Details, Client, Vendor, Account"
                                            onChange={handleSearchChange}
                                        />
                                    </div>
                                    <Link
                                        href={route("payment.create")}
                                        className="bg-blue-500 text-xs w-48 ml-5 font-bold text-white uppercase px-2 h-9 rounded-md flex items-center justify-center self-end"
                                    >
                                        Create transaction
                                    </Link>
                                </div>
                                <div className="flex items-end space-x-4">
                                    <div className="w-1/3 mr-4">
                                        <label htmlFor="vendorStatus" className="block text-sm font-medium text-gray-700">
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
                                    {(vendorStatus === "Loan" || vendorStatus === "Expense" || vendorStatus === "Capital") && (
                                        <div className="w-1/4 mr-4">
                                            <label htmlFor="subName" className="block text-sm font-medium text-gray-700">
                                                Category
                                            </label>
                                            <select
                                                id="subName"
                                                name="subName"
                                                className="block w-full h-9 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                value={selectedSubName}
                                                onChange={handleSubNameChange}
                                            >
                                                <option value="">All</option>
                                                {currentSubNames.map((subName) => (
                                                    <option key={subName.id} value={subName.id}>
                                                        {subName.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                    <div className="w-1/3 mr-4">
                                        <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
                                            From
                                        </label>
                                        <input
                                            type="date"
                                            id="startDate"
                                            value={startDate}
                                            onChange={handleStartDateChange}
                                            className="h-9 px-2 block w-full rounded-md flex-grow border border-gray-300"
                                        />
                                    </div>
                                    <div className="w-1/3 mr-4">
                                        <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
                                            To
                                        </label>
                                        <input
                                            type="date"
                                            id="endDate"
                                            value={endDate}
                                            onChange={handleEndDateChange}
                                            className="h-9 px-2 block w-full rounded-md flex-grow border border-gray-300"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        className="bg-green-500 text-xs font-bold text-white uppercase px-12 h-9 rounded-md flex items-center justify-center"
                                    >
                                        Apply
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            {groupedTransactions().length > 0 ? (
                                <div className="overflow-x-auto overflow-y-auto h-70vh">
                                    <table className="table-fixed w-full bg-white border border-gray-300">
                                        <thead className="bg-white sticky top-[-1px]">
                                            <tr>
                                                <th className="py-2 px-4 border-b text-center w-16">ID</th>
                                                <th className="py-2 px-4 border-b text-center w-28">Issue Date</th>
                                                <th className="py-2 px-4 border-b text-center w-64">Transaction Details</th>
                                                <th className="py-2 px-4 border-b text-center w-48">Client</th>
                                                <th className="py-2 px-4 border-b text-center w-48">Vendor</th>
                                                <th className="py-2 px-4 border-b text-center w-32">Account</th>
                                                <th className="py-2 px-4 border-b text-center w-48">Category</th>
                                                <th className="py-2 px-4 border-b text-center w-64">Note</th>
                                                <th className="py-2 px-4 border-b text-center w-64">Amount (BDT)</th>
                                                <th className="py-2 px-4 border-b text-center w-32">Balance (BDT)</th>
                                                <th className="py-2 px-4 border-b text-center w-32">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {groupedTransactions().map((transaction) => (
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
                                                                      const matchedSubName = parsedSubNames.find(
                                                                          (sub) => sub.id.toString() === transaction.subType?.toString()
                                                                      );
                                                                      return matchedSubName ? matchedSubName.name : "N/A";
                                                                  } catch (error) {
                                                                      console.error("Error parsing subNames:", error);
                                                                      return "N/A";
                                                                  }
                                                              })()
                                                            : "N/A"}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center w-48 overflow-hidden text-ellipsis">
                                                        {transaction.note || "N/A"}
                                                    </td>
                                                   <td className="py-2 px-4 border-b text-center">
                                                        {(transaction.creditAmount !== "0.00" ? Number(transaction.creditAmount) : Number(transaction.debitAmount)).toLocaleString(undefined, {
                                                            minimumFractionDigits: 2,
                                                            maximumFractionDigits: 2,
                                                        })}
                                                        </td>

                                                    <td className="py-2 px-4 border-b text-center">
                                                        {transaction.balance.toLocaleString()}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center w-32">
                                                        <div className="flex gap-2 items-center justify-center">
                                                            <button
                                                                className="bg-green-500 text-xs font-bold text-white uppercase px-2 h-9 w-20 rounded-md"
                                                                onClick={() => handleDetailsClick(transaction)}
                                                            >
                                                                Details
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <h3 className="text-center">No data</h3>
                            )}
                            {groupedTransactions().length > 0 && (
                                <div className="flex justify-between items-center mt-4">
                                    <button
                                        className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${
                                            !transactions.prev_page_url ? "opacity-50 cursor-not-allowed" : ""
                                        }`}
                                        onClick={() => handlePageChange(transactions.current_page - 1)}
                                        disabled={!transactions.prev_page_url}
                                    >
                                        Previous
                                    </button>
                                    <div className="flex space-x-2">
                                        {Array.from({ length: transactions.last_page }, (_, i) => i + 1).map((page) => {
                                            if (page <= 10) {
                                                return (
                                                    <button
                                                        key={page}
                                                        className={`px-3 py-1 rounded ${
                                                            page === transactions.current_page
                                                                ? "bg-blue-500 text-white"
                                                                : "bg-gray-200 hover:bg-gray-300"
                                                        }`}
                                                        onClick={() => handlePageChange(page)}
                                                    >
                                                        {page}
                                                    </button>
                                                );
                                            }
                                            if (page === 11 && transactions.last_page > 10) {
                                                return (
                                                    <span key="ellipsis" className="px-3 py-1 text-gray-500">
                                                        ...
                                                    </span>
                                                );
                                            }
                                            if (page === transactions.last_page && transactions.last_page > 10) {
                                                return (
                                                    <button
                                                        key={page}
                                                        className={`px-3 py-1 rounded ${
                                                            page === transactions.current_page
                                                                ? "bg-blue-500 text-white"
                                                                : "bg-gray-200 hover:bg-gray-300"
                                                        }`}
                                                        onClick={() => handlePageChange(page)}
                                                    >
                                                        {page}
                                                    </button>
                                                );
                                            }
                                            return null;
                                        })}
                                    </div>
                                    <button
                                        className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${
                                            !transactions.next_page_url ? "opacity-50 cursor-not-allowed" : ""
                                        }`}
                                        onClick={() => handlePageChange(transactions.current_page + 1)}
                                        disabled={!transactions.next_page_url}
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <Modal
                show={isModalOpen}
                onClose={closeModal}
                className="w-[95vw] sm:w-[85vw] md:w-[95vw] lg:w-[95vw] xl:w-[80vw] 2xl:w-[76vw]"
            >
                {selectedTransaction && (
                    <div className="p-6">
                        <h2 className="text-lg font-semibold mb-4 text-center">
                            Transaction Details 
                            {/* (Group ID: {selectedTransaction.group_id || "N/A"}) */}
                        </h2>
                        <div className="overflow-x-auto">
                            <table className="table-fixed w-full border-collapse border border-gray-300">
                                <thead>
                                    <tr className="bg-gray-100">
                                        <th className="py-2 px-4 border-b text-center w-16">ID</th>
                                        <th className="py-2 px-4 border-b text-center w-28">Issue Date</th>
                                        <th className="py-2 px-4 border-b text-center w-80">Transaction Details</th>
                                        <th className="py-2 px-4 border-b text-center w-64">Client</th>
                                        <th className="py-2 px-4 border-b text-center w-64">Vendor</th>
                                        <th className="py-2 px-4 border-b text-center w-48">Account</th>
                                        <th className="py-2 px-4 border-b text-center w-64">Category</th>
                                        <th className="py-2 px-4 border-b text-center w-80">Note</th>
                                        <th className="py-2 px-4 border-b text-center w-48">Amount (BDT)</th>
                                        <th className="py-2 px-4 border-b text-center w-48">Balance (BDT)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {getRelatedTransactions(selectedTransaction.group_id, selectedTransaction.id).map((transaction) => (
                                        <tr key={transaction.id}>
                                            <td className="py-2 px-4 border-b text-center">{transaction.id}</td>
                                            <td className="py-2 px-4 border-b text-center">{prettifyDate(transaction.issueDate)}</td>
                                            <td className="py-2 px-4 border-b text-center truncate">{transaction.transactionDetails}</td>
                                            <td className="py-2 px-4 border-b text-center">{transaction.client?.name || "N/A"}</td>
                                            <td className="py-2 px-4 border-b text-center">{transaction.vendor?.name || "N/A"}</td>
                                            <td className="py-2 px-4 border-b text-center">{transaction.account?.name || "N/A"}</td>
                                            <td className="py-2 px-4 border-b text-center">
                                                {transaction.account && transaction.account.subNames
                                                    ? (() => {
                                                          try {
                                                              const parsedSubNames = JSON.parse(transaction.account.subNames);
                                                              const matchedSubName = parsedSubNames.find(
                                                                  (sub) => sub.id.toString() === transaction.subType?.toString()
                                                              );
                                                              return matchedSubName ? matchedSubName.name : "N/A";
                                                          } catch (error) {
                                                              console.error("Error parsing subNames:", error);
                                                              return "N/A";
                                                          }
                                                      })()
                                                    : "N/A"}
                                            </td>
                                            <td className="py-2 px-4 border-b text-center truncate">{transaction.note || "N/A"}</td>

                                            <td className="py-2 px-4 border-b text-center">
                                            {(transaction.creditAmount !== "0.00" ? Number(transaction.creditAmount) : Number(transaction.debitAmount)).toLocaleString(undefined, {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            })}
                                            </td>

                                            <td className="py-2 px-4 border-b text-center">{transaction.balance.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                       <div className="flex justify-end mt-4">
                         <button
                            className="mt-4 bg-red-500 text-white px-4 py-2 rounded "
                            onClick={closeModal}
                        >
                            Close
                        </button>
                       </div>
                    </div>
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}