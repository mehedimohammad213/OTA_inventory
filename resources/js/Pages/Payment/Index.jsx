import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import { useState } from "react";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import { router } from '@inertiajs/react';
import Modal from "@/Components/Modal";
import Pagination from "@/Components/Pagination";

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
                    <div className="flex flex-col p-5 sm:p-1 sm:flex-row sm:justify-between items-start sm:items-end mb-6">
                        <form
                            className="w-full"
                            onSubmit={(e) => {
                            e.preventDefault();
                            applyFilters();
                            }}
                        >
                            <div className="w-full space-y-4">
                            {/* Top Row: Search + Create Transaction */}
                            <div className="flex flex-col sm:flex-row sm:items-end sm:space-x-4 space-y-4 sm:space-y-0">
                                <div className="flex-grow">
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
                                className="bg-blue-500 text-xs font-bold text-white uppercase h-9 w-full sm:w-48 rounded-md flex items-center justify-center"
                                >
                                Create transaction
                                </Link>
                            </div>

                            {/* Bottom Row: Filters */}
                            <div className="flex flex-col sm:flex-row sm:items-end sm:space-x-4 space-y-4 sm:space-y-0">
                                <div className="w-full sm:w-1/3">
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
                                <div className="w-full sm:w-1/4">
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

                                <div className="w-full sm:w-1/3">
                                <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
                                    From
                                </label>
                                <input
                                    type="date"
                                    id="startDate"
                                    value={startDate}
                                    onChange={handleStartDateChange}
                                    className="h-9 px-2 block w-full rounded-md border border-gray-300"
                                />
                                </div>

                                <div className="w-full sm:w-1/3">
                                <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
                                    To
                                </label>
                                <input
                                    type="date"
                                    id="endDate"
                                    value={endDate}
                                    onChange={handleEndDateChange}
                                    className="h-9 px-2 block w-full rounded-md border border-gray-300"
                                />
                                </div>

                                <button
                                type="submit"
                                className="bg-green-500 text-xs font-bold text-white uppercase h-9 w-full sm:w-32 rounded-md flex items-center justify-center"
                                >
                                Apply
                                </button>
                            </div>
                            </div>
                        </form>
                        </div>

                    <div className="bg-white overflow-auto shadow-sm sm:rounded-lg">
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
                                                           
                                                            {
                                                                transaction.group_id?
                                                                <button
                                                                className="bg-green-500 text-xs font-bold text-white uppercase px-2 h-9 w-20 rounded-md"
                                                                onClick={() => handleDetailsClick(transaction)}
                                                            >
                                                                Details
                                                            </button>:"N/A"
                                                            }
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
                                 <Pagination
                                 currentPage={transactions.current_page}
                                    lastPage={transactions.last_page}
                                    prevPageUrl={transactions.prev_page_url}
                                    nextPageUrl={transactions.next_page_url}
                                onPageChange={(page) => {
                                const params = {
                                    page,
                                     searchKeyword,
                                    startDate,
                                    endDate,
                                    vendorStatus,
                                    selectedSubName
                                };

                                router.get(route('payment.index'), params, {
                                    preserveState: true,
                                    replace: true,
                                });
                                }}
                            />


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