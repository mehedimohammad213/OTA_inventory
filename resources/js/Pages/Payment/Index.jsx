import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import { useState } from "react";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import { router } from '@inertiajs/react';
import Modal from "@/Components/Modal";

export default function Add({ auth, transactions, filters,allSubNames}) {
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
    // State for modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState(null);

    // Helper to get current subNames
    const currentSubNames = subNamesByAccount[vendorStatus] || [];

    // console.log("Sub Names:", subNames);
    // console.log("Selected Sub Name:", selectedSubName);
    // console.log("Transactions:", transactions.data);
    // console.log("All Sub Names:", allSubNames);
    // console.log("Sub Names By Account:", subNamesByAccount);
    
    // Helper function to format dates
    const prettifyDate = (date) => {
        return new Date(date).toLocaleString("en-US", {
            day: "2-digit",
            month: "2-digit",
            year: "2-digit",
        });
    };

    // Handle sub-name dropdown change
    const handleSubNameChange = (e) => {
    setSelectedSubName(e.target.value);
    };

    // Handle search keyword input change
    const handleSearchChange = (e) => {
        setSearchKeyword(e.target.value);
    };

   

    // Handle date range changes
    const handleStartDateChange = (e) => {
        setStartDate(e.target.value);
    };
    const handleEndDateChange = (e) => {
        setEndDate(e.target.value);
    };

    // Apply filters and send request to the backend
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

    // Handle pagination page changes
    const handlePageChange = (page) => {
        const filters = {
            searchKeyword,
            startDate,
            endDate,
            vendorStatus,
            selectedSubName,
            page, // Include the page number
        };
        router.get(route('payment.index'), filters, {
            preserveState: true,
            replace: true,
        });
    };

    // Handle vendor status dropdown change
    //version-1
    // const handleVendorStatusChange = (e) => {
    //     const status = e.target.value;
    //     setVendorStatus(status);
         

    //     if (status === "Loan" || status === "Expense" || status === "Capital") {
    //         // Filter sub-names based on the selected account type
    //         const filteredSubNames = transactions.data
    //             .filter((transaction) => transaction.account?.name === status)
    //             .flatMap((transaction) => {
    //                 return JSON.parse(transaction.account?.subNames || "[]");
    //             });

    //         // Remove duplicates and update the sub-names dropdown
    //         const uniqueSubNames = Array.from(
    //             new Set(filteredSubNames.map((subName) => subName.name))
    //         ).map((uniqueName) => ({
    //             name: uniqueName,
    //         }));

    //         setSubNames(uniqueSubNames);
    //     } else {
    //         setSubNames([]); // Reset sub-names
    //         setSelectedSubName(""); // Reset selected sub-name
    //     }
    // };

    // version-2
    const handleVendorStatusChange = (e) => {
    const status = e.target.value;
    setVendorStatus(status);
    setSelectedSubName(""); // Reset selection when account changes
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


    // Open modal with transaction details
    const handleDetailsClick = (transaction) => {
        setSelectedTransaction(transaction);
        setIsModalOpen(true);
    };

    // Close modal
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
                        <form className="w-full" onSubmit={(e) =>
                             e.preventDefault()
                            || applyFilters()
                             
                             } >
                            <div className="w-full">
                            <div className="flex items-end space-x-4 mb-3">
                                <div className="flex-grow w-1/2">
                                    <label htmlFor="client" className="block text-sm font-medium text-gray-700">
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
                                {/* Create Transaction Button */}
                                <Link
                                    href={route("payment.create")}
                                    className="bg-blue-500 text-xs w-48 ml-5 font-bold text-white uppercase px-2 h-9 rounded-md flex items-center justify-center self-end"
                                >
                                    Create transaction
                                </Link>
                            </div>
                            <div className="flex items-end space-x-4">
                                <div className="w-1/3 mr-4">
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
                                 {(vendorStatus === "Loan" || vendorStatus === "Expense" || vendorStatus === "Capital") && (
                                    <div className="w-1/4 mr-4">
                                        <label htmlFor="client" className="block text-sm font-medium text-gray-700">
                                            Category
                                        </label>
                                        {/* v1 */}
                                        {/* <select
                                            id="subName"
                                            name="subName"
                                            className="block w-full h-9 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                            value={selectedSubName}
                                            onChange={handleSubNameChange}
                                        >
                                            <option value="">All</option>
                                            {subNames.map((subName, index) => (
                                                <option key={index} value={subName.name}>
                                                    {subName.name}
                                                </option>
                                            ))}
                                        </select> */}

                                        {/* v2 */}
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
                                    <label htmlFor="client" className="block text-sm font-medium text-gray-700">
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
                                    <label htmlFor="client" className="block text-sm font-medium text-gray-700">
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
                            {transactions.data.length > 0 ? (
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
                                            {transactions.data.map((transaction) => (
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
                                                    {/* version-1 */}
                                                    {/* <td className="py-2 px-4 border-b text-center">
                                                        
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
                                                    </td> */}
                                                    {/* version-2 */}
                                                    <td className="py-2 px-4 border-b text-center">
    {transaction.account && transaction.account.subNames
        ? (() => {
              try {
                  const parsedSubNames = JSON.parse(transaction.account.subNames);
                  if (Array.isArray(parsedSubNames) && parsedSubNames.length > 0) {
                      const matchedSubName = parsedSubNames.find(
                          (sub) => sub.id.toString() === transaction.subType?.toString()
                      );
                      return matchedSubName ? matchedSubName.name : "N/A";
                  }
                  return "N/A";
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
                                                    {/* <td className="py-2 px-4 border-b text-center">
                                                        {transaction.debitAmount.toLocaleString()}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {transaction.creditAmount.toLocaleString()}
                                                    </td> */}
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {transaction.creditAmount.toLocaleString()}
                                                    
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {transaction.balance.toLocaleString()}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center w-32">
                                                        <div className="flex gap-2 items-center justify-center">
                                                        
                                                        
                                                        <button className="bg-green-500 text-xs font-bold text-white uppercase px-2 h-9 w-20 rounded-md"
                                                        onClick={() => handleDetailsClick(transaction)}
                                                        >Details</button>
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
                           {transactions.data.length>0 &&(
                             <div className="flex justify-between items-center mt-4">
                                {/* Previous Button */}
                                <button
                                    className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${
                                        !transactions.prev_page_url ? "opacity-50 cursor-not-allowed" : ""
                                    }`}
                                    onClick={() => handlePageChange(transactions.current_page - 1)}
                                    disabled={!transactions.prev_page_url}
                                >
                                    Previous
                                </button>
                                {/* Page Numbers */}
                                <div className="flex space-x-2">
                                    {Array.from({ length: transactions.last_page }, (_, i) => i + 1).map((page) => {
                                        // Show pages 1 to 10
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
                                        // Show ellipsis after page 10
                                        if (page === 11 && transactions.last_page > 10) {
                                            return (
                                                <span key="ellipsis" className="px-3 py-1 text-gray-500">
                                                    ...
                                                </span>
                                            );
                                        }
                                        // Show the last page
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
                                        // Hide other pages
                                        return null;
                                    })}
                                </div>
                                {/* Next Button */}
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
          
        {/* Modal for Transaction Details */}
            <Modal show={isModalOpen} onClose={closeModal} 
            className="w-[90vw] sm:w-[85vw] md:w-[85vw] lg:w-[95vw] xl:w-[70vw] 2xl:w-[65vw] max-w-[1200px]">
                {selectedTransaction && (
                    <div className="p-6">
                        <h2 className="text-lg font-semibold mb-4 text-center">Transaction Details</h2>
                        <div className="overflow-x-auto">
                            <table className="table-fixed w-5/4 border-collapse border border-gray-300">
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
                                    <tr>
                                        <td className="py-2 px-4 border-b text-center">{selectedTransaction.id}</td>
                                        <td className="py-2 px-4 border-b text-center">{prettifyDate(selectedTransaction.issueDate)}</td>
                                        <td className="py-2 px-4 border-b text-center truncate">{selectedTransaction.transactionDetails}</td>
                                        <td className="py-2 px-4 border-b text-center">{selectedTransaction.client?.name || "N/A"}</td>
                                        <td className="py-2 px-4 border-b text-center">{selectedTransaction.vendor?.name || "N/A"}</td>
                                        <td className="py-2 px-4 border-b text-center">{selectedTransaction.account?.name || "N/A"}</td>
                                        <td className="py-2 px-4 border-b text-center">
                                            {selectedTransaction.account && selectedTransaction.account.subNames
                                                ? (() => {
                                                      try {
                                                          const parsedSubNames = JSON.parse(selectedTransaction.account.subNames);
                                                          const matchedSubName = parsedSubNames.find(
                                                              (sub) => sub.id.toString() === selectedTransaction.subType?.toString()
                                                          );
                                                          return matchedSubName ? matchedSubName.name : "N/A";
                                                      } catch (error) {
                                                          console.error("Error parsing subNames:", error);
                                                          return "N/A";
                                                      }
                                                  })()
                                                : "N/A"}
                                        </td>
                                        <td className="py-2 px-4 border-b text-center truncate">{selectedTransaction.note || "N/A"}</td>
                                        <td className="py-2 px-4 border-b text-center">{selectedTransaction.creditAmount.toLocaleString()}</td>
                                        <td className="py-2 px-4 border-b text-center">{selectedTransaction.balance.toLocaleString()}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <button
                            className="mt-4 bg-red-500 text-white px-4 py-2 rounded w-full"
                            onClick={closeModal}
                        >
                            Close
                        </button>
                    </div>
                )}
            </Modal>
         
            
        </AuthenticatedLayout>
    ); 
}