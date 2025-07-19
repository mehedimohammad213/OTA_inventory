import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import InputLabel from "@/Components/InputLabel.jsx";
import TextInput from "@/Components/TextInput.jsx";
import InputError from "@/Components/InputError.jsx";
import PrimaryButton from "@/Components/PrimaryButton.jsx";
import { useState, useEffect } from "react";
import { router, usePage } from "@inertiajs/react";
export default function Edit({ auth, invoice, services }) {
    const { props } = usePage();
    const [searchQuery, setSearchQuery] = useState(props.searchKeyword || "");
    const [selectedFilter, setSelectedFilter] = useState(
        props.filteredService || "All"
    );
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState(null);
    const [currentRowIndex, setCurrentRowIndex] = useState(null);
    const [selectedRows, setSelectedRows] = useState([]);
    const { data, setData, post, patch, processing, errors } = useForm({
        invoice_no: invoice.invoice_no || "",
        name: invoice.name || "",
        service_type: invoice.service_type || "",
        total: invoice.total || "",
    });

    //   function handleSubmit(e) {
    //     e.preventDefault();
    //     patch(route('invoice.update', invoice.id));
    //   }
    function handleSubmit(e) {
        e.preventDefault();

        // 👉 Log selected service IDs
        console.log("Selected Service IDs:", selectedRows);

        // You can post it along with your invoice data:
        patch(route("invoice.update", invoice.id), {
            data: {
                ...data,
                service_ids: selectedRows, // <-- send selected service IDs
            },
        });
    }
    console.log("invoice", invoice);
    function prettifyDate(dateStr) {
        if (!dateStr) return "N/A";
        const date = new Date(dateStr);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }
    const handleButtonClick = (services, e, index) => {
        e?.preventDefault();
        setSelectedRows(services.tagged_services || []); // Or your logic
        setIsModalOpen(true);
    };
    function prettifyDate(dateStr) {
        if (!dateStr) return "N/A";
        const date = new Date(dateStr);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }
    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchQuery(value);
        router.get(
            route("invoice.edit", invoice.id),
            {
                searchKeyword: value,
                filteredService: selectedFilter,
            },
            {
                preserveState: true,
                replace: true,
            }
        );
    };

    const handleFilterChange = (e) => {
        const value = e.target.value;
        setSelectedFilter(value);
        router.get(
            route("invoice.edit", invoice.id),
            {
                searchKeyword: searchQuery,
                filteredService: value,
            },
            {
                preserveState: true,
                replace: true,
            }
        );
    };

    const handlePageChange = (page) => {
        router.get(
            route("invoice.edit", invoice.id),
            {
                page,
                searchKeyword: searchQuery, // 🔄 FIXED: use searchQuery
                filteredService: selectedFilter,
            },
            {
                preserveState: true,
                replace: true,
            }
        );
    };
    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Invoice
                </h2>
            }
        >
            <Head title="Invoice" />

           <div className="py-5 px-4 sm:px-6">
    <div className="max-w-7xl mx-auto">
        <Link
            href={route("invoice.index")}
            className="bg-blue-500 mr-4 text-xs font-bold text-white uppercase px-4 py-2 rounded-md flex items-center justify-center mb-4 w-full sm:w-32"
        >
            Back
        </Link>
        <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
            <div className="p-4 sm:p-6 text-gray-900">
                <h2 className="mb-4 text-lg sm:text-xl font-semibold">
                    Edit invoice #{invoice.id}
                </h2>
                <form onSubmit={handleSubmit}>
                    <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-4 sm:space-y-0">
                        <div className="w-full sm:w-1/2">
                            <InputLabel
                                htmlFor="invoice_no"
                                value={
                                    <>
                                        Invoice No
                                        <span className="text-red-400"> *</span>
                                    </>
                                }
                            />
                            <TextInput
                                id="invoice_no"
                                type="text"
                                name="invoice_no"
                                value={data.invoice_no}
                                className="mt-1 block w-full text-sm"
                                autoComplete="invoice_no"
                                isFocused={true}
                                required
                                onChange={(e) =>
                                    setData("invoice_no", e.target.value)
                                }
                            />
                            <InputError
                                message={errors.invoice_no}
                                className="mt-2 text-sm"
                            />
                        </div>
                        <div className="w-full sm:w-1/2">
                            <InputLabel
                                htmlFor="name"
                                value={
                                    <>
                                        Name
                                        <span className="text-red-400"> *</span>
                                    </>
                                }
                            />
                            <TextInput
                                id="name"
                                type="text"
                                name="name"
                                value={data.name}
                                className="mt-1 block w-full text-sm"
                                autoComplete="name"
                                required
                                onChange={(e) =>
                                    setData("name", e.target.value)
                                }
                            />
                            <InputError
                                message={errors.name}
                                className="mt-2 text-sm"
                            />
                        </div>
                        <div className="w-full sm:w-1/2">
                            <InputLabel
                                htmlFor="service_type"
                                value={
                                    <>
                                        Service Type
                                        <span className="text-red-400"> *</span>
                                    </>
                                }
                            />
                            <TextInput
                                id="service_type"
                                type="text"
                                name="service_type"
                                value={data.service_type}
                                onChange={(e) =>
                                    setData("service_type", e.target.value)
                                }
                                className="mt-1 block w-full text-sm"
                                autoComplete="service_type"
                                required
                                disabled={auth.user.role === "USER"}
                            />
                            <InputError
                                message={errors.service_type}
                                className="mt-2 text-sm"
                            />
                        </div>
                        <div className="w-full sm:w-1/2">
                            <InputLabel
                                htmlFor="total"
                                value={
                                    <>
                                        Total
                                        <span className="text-red-400"> *</span>
                                    </>
                                }
                            />
                            <TextInput
                                id="total"
                                type="number"
                                name="total"
                                value={data.total}
                                onChange={(e) =>
                                    setData("total", e.target.value)
                                }
                                className="mt-1 block w-full text-sm"
                                autoComplete="total"
                                required
                                disabled={auth.user.role === "USER"}
                            />
                            <InputError
                                message={errors.total}
                                className="mt-2 text-sm"
                            />
                        </div>
                        <PrimaryButton
                            className="bg-yellow-500 mt-4 w-full sm:w-[100px] py-3 text-sm"
                            onClick={(e) => handleButtonClick(services, e)}
                        >
                            Services
                        </PrimaryButton>
                    </div>

                    <div className="flex items-center justify-end mt-4">
                        <PrimaryButton
                            className="bg-green-500 w-full sm:w-auto py-3 px-6 text-sm"
                            disabled={processing}
                        >
                            Save
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </div>
        {isModalOpen && (
            <div
                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
                onClick={() => {
                    setIsModalOpen(false);
                    setCurrentRowIndex(null);
                }}
            >
                <div
                    className="bg-white w-full sm:w-4/5 md:w-3/5 max-h-[90vh] p-4 sm:p-8 overflow-auto rounded-lg shadow-xl relative"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-2 space-y-2 sm:space-y-0 mb-4">
                        <input
                            type="text"
                            placeholder="Search by ID, Name, or Mobile"
                            value={searchQuery}
                            onChange={handleSearchChange}
                            className="border border-gray-300 rounded-md p-2 w-full sm:w-80 text-sm"
                            aria-label="Search services"
                        />
                        <div className="relative w-full sm:w-64">
                            <select
                                value={selectedFilter}
                                onChange={handleFilterChange}
                                className="border border-gray-300 rounded-md px-2 py-2 bg-white appearance-none w-full text-sm h-10"
                                aria-label="Filter services by type"
                            >
                                <option value="All">All</option>
                                <option value="Visa">Visa</option>
                                <option value="Flight">Flight</option>
                            </select>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="table-auto w-full border-collapse text-center text-xs sm:text-sm">
                            <thead>
                                <tr>
                                    <th
                                        scope="col"
                                        className="px-2 py-2 border-l border-gray-300"
                                    >
                                        Select
                                    </th>
                                    <th className="py-2 px-2 border-b">ID</th>
                                    <th className="py-2 px-2 border-b">Issue Date</th>
                                    {selectedFilter === "Flight" && (
                                        <>
                                            <th className="py-2 px-2 border-b">Travel Date</th>
                                            <th className="py-2 px-2 border-b">Travel Sector</th>
                                        </>
                                    )}
                                    <th className="py-2 px-2 border-b">Client / Company Name</th>
                                    <th className="py-2 px-2 border-b">Vendor / Company Name</th>
                                    <th className="py-2 px-2 border-b">Pax Name</th>
                                    {(selectedFilter === "Visa" || selectedFilter === "All") && (
                                        <>
                                            <th className="py-2 px-2 border-b">Passport No</th>
                                            <th className="py-2 px-2 border-b">Mobile No</th>
                                            <th className="py-2 px-2 border-b">Service Type</th>
                                            <th className="py-2 px-2 border-b">Cost</th>
                                            <th className="py-2 px-2 border-b">Sale</th>
                                            <th className="py-2 px-2 border-b">Profit</th>
                                            <th className="py-2 px-2 border-b">Client Payment Amount</th>
                                            <th className="py-2 px-2 border-b">Client Payment Status</th>
                                            <th className="py-2 px-2 border-b">Vendor Payment Amount</th>
                                            <th className="py-2 px-2 border-b">Vendor Payment Status</th>
                                            <th className="py-2 px-2 border-b">Pax Type</th>
                                            <th className="py-2 px-2 border-b">Family/Group Name</th>
                                            <th className="py-2 px-2 border-b">Note</th>
                                            {auth.user.role === "ACCOUNTANT" && (
                                                <th className="py-2 px-2 border-b">Added By</th>
                                            )}
                                            {auth.user.role === "USER" && (
                                                <th className="py-2 px-2 border-b">Reviewed By</th>
                                            )}
                                            <th className="py-2 px-2 border-b">Ledger Status</th>
                                            <th className="py-2 px-2 border-b">Visa Status</th>
                                            <th className="py-2 px-2 border-b">Customer Paid</th>
                                            <th className="py-2 px-2 border-b">Customer Due</th>
                                        </>
                                    )}
                                    {selectedFilter === "Flight" && (
                                        <>
                                            <th className="py-2 px-2 border-b">Ticket No</th>
                                            <th className="py-2 px-2 border-b">PNR</th>
                                            <th className="py-2 px-2 border-b">Airlines</th>
                                            <th className="py-2 px-2 border-b">Cabin</th>
                                            <th className="py-2 px-2 border-b">Base Fare</th>
                                            <th className="py-2 px-2 border-b">Gross Fare</th>
                                            <th className="py-2 px-2 border-b">Sell Price</th>
                                            <th className="py-2 px-2 border-b">Taxes & Sub Charges</th>
                                            <th className="py-2 px-2 border-b">Discount</th>
                                            <th className="py-2 px-2 border-b">Commission</th>
                                            <th className="py-2 px-2 border-b">Total Amount</th>
                                            <th className="py-2 px-2 border-b">Invoice/Bill Status</th>
                                        </>
                                    )}
                                </tr>
                            </thead>
                            <tbody>
                                {services.data.length > 0 ? (
                                    services.data.map((service) => (
                                        <tr
                                            key={service.id}
                                            className="hover:bg-gray-50 border-b border-gray-300"
                                        >
                                            <td className="px-2 py-2 border-l border-gray-300">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedRows.includes(service.id)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedRows((prev) => [
                                                                ...prev,
                                                                service.id,
                                                            ]);
                                                        } else {
                                                            setSelectedRows((prev) =>
                                                                prev.filter((id) => id !== service.id)
                                                            );
                                                        }
                                                    }}
                                                    aria-label={`Select service ${service.id}`}
                                                />
                                            </td>
                                            <td className="py-2 px-2 border-b">{service.id}</td>
                                            <td className="py-2 px-2 border-b">
                                                {prettifyDate(service.issueDate || "N/A")}
                                            </td>
                                            {selectedFilter === "Flight" && (
                                                <>
                                                    <td className="py-2 px-2 border-b">
                                                        {prettifyDate(service.travel_date || "N/A")}
                                                    </td>
                                                    <td className="py-2 px-2 border-b">{service.sector || "N/A"}</td>
                                                </>
                                            )}
                                            <td className="py-2 px-2 border-b">{service.client?.name || "N/A"}</td>
                                            <td className="py-2 px-2 border-b">{service.vendor?.name || "N/A"}</td>
                                            <td className="py-2 px-2 border-b">{service.customerName || "N/A"}</td>
                                            {(selectedFilter === "Visa" || selectedFilter === "All") && (
                                                <>
                                                    <td className="py-2 px-2 border-b">{service.passportNo || "N/A"}</td>
                                                    <td className="py-2 px-2 border-b">{service.mobileNo || "N/A"}</td>
                                                    <td className="py-2 px-2 border-b">{service.service}</td>
                                                    <td className="py-2 px-2 border-b">
                                                        {(service.cost ?? 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                                    </td>
                                                    <td className="py-2 px-2 border-b">
                                                        {(service.sale ?? 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                                    </td>
                                                    <td className="py-2 px-2 border-b">
                                                        {(service.profit ?? 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                                    </td>
                                                    <td className="py-2 px-2 border-b">
                                                        {(service.payment_amount ?? 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                                    </td>
                                                    <td className="py-2 px-2 border-b">
                                                        <div
                                                            className={`inline-block ${
                                                                service.payment_status === "Paid"
                                                                    ? "bg-green-500"
                                                                    : service.payment_status === "Not Paid"
                                                                    ? "bg-red-500"
                                                                    : "bg-yellow-500"
                                                            } text-white rounded-full px-2 py-1 text-xs`}
                                                        >
                                                            {service.payment_status}
                                                        </div>
                                                    </td>
                                                    <td className="py-2 px-2 border-b">
                                                        {(service.payment_amount_vendor ?? 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                                    </td>
                                                    <td className="py-2 px-2 border-b">
                                                        <div
                                                            className={`inline-block ${
                                                                service.payment_status_vendor === "Paid"
                                                                    ? "bg-green-500"
                                                                    : service.payment_status_vendor === "Not Paid"
                                                                    ? "bg-red-500"
                                                                    : "bg-yellow-500"
                                                            } text-white rounded-full px-2 py-1 text-xs`}
                                                        >
                                                            {service.payment_status_vendor}
                                                        </div>
                                                    </td>
                                                    <td className="py-2 px-2 border-b">{service.paxType || "N/A"}</td>
                                                    <td className="py-2 px-2 border-b">{service.paxTypeName || "N/A"}</td>
                                                    <td className="py-2 px-2 border-b">{service.remarks || "N/A"}</td>
                                                    {auth.user.role === "ACCOUNTANT" && (
                                                        <td className="py-2 px-2 border-b">{service.added_by?.name}</td>
                                                    )}
                                                    {auth.user.role === "USER" && (
                                                        <td className="py-2 px-2 border-b">
                                                            {service.reviewer ? service.reviewer.name : "N/A"}
                                                        </td>
                                                    )}
                                                    <td className="py-2 px-2 border-b">
                                                        <div
                                                            className={`inline-block ${
                                                                service.status === "APPROVED"
                                                                    ? "bg-green-500"
                                                                    : service.status === "REJECTED"
                                                                    ? "bg-red-500"
                                                                    : "bg-yellow-500"
                                                            } text-white rounded-full px-2 py-1 text-xs`}
                                                        >
                                                            {service.status}
                                                        </div>
                                                    </td>
                                                    <td className="py-2 px-2 border-b">
                                                        <div
                                                            className={`inline-block ${
                                                                service.visa_status === "APPROVED"
                                                                    ? "bg-green-500 text-white"
                                                                    : service.visa_status === "REJECTED"
                                                                    ? "bg-red-500 text-white"
                                                                    : service.visa_status === "PENDING" || "SUBMITTED"
                                                                    ? "bg-yellow-500 text-white"
                                                                    : "text-black"
                                                            } text-xs rounded-full px-2 py-1`}
                                                        >
                                                            {service.visa_status ? service.visa_status : "N/A"}
                                                        </div>
                                                    </td>
                                                    <td className="py-2 px-2 border-b">
                                                        {service.invoice ? service.invoice.paid || "N/A" : "N/A"}
                                                    </td>
                                                    <td className="py-2 px-2 border-b">
                                                        {service.invoice ? service.invoice.due || "N/A" : "N/A"}
                                                    </td>
                                                </>
                                            )}
                                            {selectedFilter === "Flight" && (
                                                <>
                                                    <td className="py-2 px-2 border-b">{service.ticket_no || "N/A"}</td>
                                                    <td className="py-2 px-2 border-b">{service.pnr || "N/A"}</td>
                                                    <td className="py-2 px-2 border-b">{service.airlines || "N/A"}</td>
                                                    <td className="py-2 px-2 border-b">{service.cabin || "N/A"}</td>
                                                    <td className="py-2 px-2 border-b">
                                                        {(service.baseFare ?? 0)?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") || "N/A"}
                                                    </td>
                                                    <td className="py-2 px-2 border-b">
                                                        {(service.grossFare ?? 0)?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") || "N/A"}
                                                    </td>
                                                    <td className="py-2 px-2 border-b">
                                                        {(service.sale ?? 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                                    </td>
                                                    <td className="py-2 px-2 border-b">
                                                        {(service.penalty ?? 0)?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") || "N/A"}
                                                    </td>
                                                    <td className="py-2 px-2 border-b">
                                                        {(service.gross_profit ?? 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                                    </td>
                                                    <td className="py-2 px-2 border-b">
                                                        {(service.com ?? 0)?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") || "N/A"}
                                                    </td>
                                                    <td className="py-2 px-2 border-b">
                                                        {(service.final_cost ?? 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                                    </td>
                                                    <td className="py-2 px-2 border-b">{service.billStatus || "N/A"}</td>
                                                </>
                                            )}
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="100%" className="text-center py-4">
                                            No matching services found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    {services.total > services.per_page && (
                        <div className="flex flex-col sm:flex-row justify-between items-center mt-4 space-y-2 sm:space-y-0">
                            <button
                                className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 text-sm ${
                                    !services.prev_page_url ? "opacity-50 cursor-not-allowed" : ""
                                }`}
                                onClick={() => handlePageChange(services.current_page - 1)}
                                disabled={!services.prev_page_url}
                            >
                                Previous
                            </button>
                            <div className="flex flex-wrap gap-1 justify-center">
                                {Array.from({ length: services.last_page }, (_, i) => i + 1).map((page) => {
                                    const isVisible =
                                        page <= 2 ||
                                        page > services.last_page - 2 ||
                                        Math.abs(page - services.current_page) <= 2;

                                    if (isVisible) {
                                        return (
                                            <button
                                                key={page}
                                                onClick={() => handlePageChange(page)}
                                                className={`px-3 py-1 rounded text-sm ${
                                                    page === services.current_page
                                                        ? "bg-blue-500 text-white"
                                                        : "bg-gray-200 hover:bg-gray-300"
                                                }`}
                                            >
                                                {page}
                                            </button>
                                        );
                                    }

                                    if (
                                        (page === 3 && services.current_page > 5) ||
                                        (page === services.last_page - 2 && services.current_page < services.last_page - 4)
                                    ) {
                                        return (
                                            <span key={`ellipsis-${page}`} className="px-2 py-1 text-gray-400">
                                                ...
                                            </span>
                                        );
                                    }

                                    return null;
                                })}
                            </div>
                            <button
                                className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 text-sm ${
                                    !services.next_page_url ? "opacity-50 cursor-not-allowed" : ""
                                }`}
                                onClick={() => handlePageChange(services.current_page + 1)}
                                disabled={!services.next_page_url}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </div>
        )}
    </div>
            </div>
        </AuthenticatedLayout>
    );
}
