import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import InputLabel from "@/Components/InputLabel.jsx";
import TextInput from "@/Components/TextInput.jsx";
import InputError from "@/Components/InputError.jsx";
import PrimaryButton from "@/Components/PrimaryButton.jsx";
import { useState, useEffect } from "react";

export default function Create({ auth, invoice, clients }) {
    const [services_for_client, setServices_for_client] = useState([]);
    const [loadingServices, setLoadingServices] = useState(false);
    const [serviceIdSearch, setServiceIdSearch] = useState("");
    const [serviceTypeFilter, setServiceTypeFilter] = useState("");
    const [selectedRows, setSelectedRows] = useState([]);

    const { data, setData, patch, processing, errors, reset } = useForm({
        invoice_no: invoice.invoice_no,
        service_type: invoice.service_type,
        total: invoice.total,
        selectedServiceIds: invoice.services.map((item) => item.id),
        additional_info: JSON.parse(invoice.additional_info),
    });

    useEffect(() => {
        if (data.additional_info.client_details.id) {
            handleClientChange({
                target: { value: data.additional_info.client_details.id },
            });
        }
    }, []); // Empty dependency array ensures this runs once on mount

    const bankList = [
        {
            id: 1,
            account_name: "",
            account_number: "",
            bank_name: "Cash",
            branch_name: "",
            routing_number: "",
            swift_code: "",
        },
        {
            id: 2,
            account_name: "Navigator Tourism",
            account_number: "8765435678765",
            bank_name: "Brac Bank",
            branch_name: "Gulshan North",
            routing_number: "765674",
            swift_code: "SWTRERERRW",
        },
        {
            id: 3,
            account_name: "Navigator Tourism",
            account_number: "8765435678765",
            bank_name: "Prime Bank",
            branch_name: "Gulshan North",
            routing_number: "765674",
            swift_code: "SWTRERERRW",
        },
        {
            id: 4,
            account_name: "Navigator Tourism",
            account_number: "8765435678765",
            bank_name: "UCBL",
            branch_name: "Gulshan North",
            routing_number: "765674",
            swift_code: "SWTRERERRW",
        },
    ];

    const receiverList = [
        {
            id: 1,
            name: "Mr. Rahim",
            designation: "Accountant",
            phone: "8765434567543",
            email: "trertytrew@gmail.com",
        },
        {
            id: 2,
            name: "Mr. Karim",
            designation: "Accountant",
            phone: "987654587654",
            email: "uytrjuyt@gmail.com",
        },
        {
            id: 3,
            name: "Mr. Halim",
            designation: "Accountant",
            phone: "3456765432345t",
            email: "trertgtrew@gmail.com",
        },
    ];

    function prettifyDate(dateStr) {
        if (!dateStr) return "N/A";
        const date = new Date(dateStr);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    function handleSubmit(e) {
        e.preventDefault();

        patch(route("invoice.update", invoice.id), {
            data: {
                ...data,
                service_ids: selectedRows,
            },
        });
    }

    const handleClientChange = async (e) => {
        const selectedId = e.target.value;

        const selectedClient = clients.find(
            (client) => String(client.id) === String(selectedId)
        );
        setData((prev) => ({
            ...prev,
            additional_info: {
                ...prev.additional_info,
                client_details: {
                    id: selectedId,
                    name: selectedClient ? selectedClient.name : "",
                },
            },
        }));

        setLoadingServices(true);
        setServices_for_client([]);

        if (selectedId) {
            const res = await fetch(`/api/client/${selectedId}/services`);
            const data = await res.json();
            setServices_for_client(data);
            const selectedServices = data.filter((s) =>
                data.selectedServiceIds.includes(s.id)
            );
            const totalSale = selectedServices.reduce(
                (sum, s) => sum + (Number(s.sale) || 0),
                0
            );
            setData("total", totalSale);
        } else {
            setData("total", 0);
        }
        setLoadingServices(false);
    };

    const handleServiceCheckbox = (serviceId) => (e) => {
        let updatedIds;
        if (e.target.checked) {
            updatedIds = [...data.selectedServiceIds, serviceId];
        } else {
            updatedIds = data.selectedServiceIds.filter(
                (id) => id !== serviceId
            );
        }
        setData("selectedServiceIds", updatedIds);

        const selectedServices = services_for_client.filter((s) =>
            updatedIds.includes(s.id)
        );
        const totalSale = selectedServices.reduce(
            (sum, s) => sum + (Number(s.sale) || 0),
            0
        );
        setData("total", totalSale);
    };

    function prettifyDate(dateStr) {
        if (!dateStr) return "N/A";
        const date = new Date(dateStr);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    const filteredServices = services_for_client.filter(
        (s) =>
            (serviceIdSearch === "" ||
                String(s.id).includes(serviceIdSearch.trim())) &&
            (serviceTypeFilter === "" || s.service === serviceTypeFilter)
    );

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Edit Invoice
                </h2>
            }
        >
            <Head title="Edit Invoice" />

<<<<<<< HEAD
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
=======
            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <Link
                        href={route("invoice.index")}
                        className="bg-blue-500 mr-5 text-xs font-bold text-white uppercase px-2 h-9 w-32 rounded-md flex items-center justify-center mb-5"
                    >
                        Back
                    </Link>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <h2 className="mb-5 font-semibold">Edit invoice</h2>
                            <form onSubmit={handleSubmit}>
                                <div className="flex space-x-4">
                                    <div className="w-1/2">
                                        <InputLabel
                                            htmlFor="invoice_no"
                                            value={
                                                <>
                                                    Invoice No
                                                    <span className="text-red-400">
                                                        {" "}
                                                        *
                                                    </span>
                                                </>
                                            }
                                        />
                                        <TextInput
                                            id="invoice_no"
                                            type="text"
                                            name="invoice_no"
                                            value={data.invoice_no}
                                            className="mt-1 block w-full"
                                            autoComplete="invoice_no"
                                            isFocused={true}
                                            required
                                            disabled
                                            onChange={(e) =>
                                                setData(
                                                    "invoice_no",
                                                    e.target.value
                                                )
                                            }
                                        />
                                        <InputError
                                            message={errors.invoice_no}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="w-1/2">
                                        <InputLabel
                                            htmlFor="client_id"
                                            value={
                                                <>
                                                    Client
                                                    <span className="text-red-400">
                                                        {" "}
                                                        *
                                                    </span>
                                                </>
                                            }
                                        />
                                        <select
                                            id="client_id"
                                            name="client_id"
                                            value={
                                                data.additional_info
                                                    .client_details.id || ""
                                            }
                                            onChange={handleClientChange}
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring focus:ring-indigo-200"
                                            required
                                            disabled
                                        >
                                            <option value="" disabled>
                                                Select a client
                                            </option>
                                            {clients.map((client) => (
                                                <option
                                                    key={client.id}
                                                    value={client.id}
                                                >
                                                    {client.name}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError
                                            message={errors.client_id}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="w-1/2">
                                        <InputLabel
                                            htmlFor="total"
                                            value={
                                                <>
                                                    Total
                                                    <span className="text-red-400">
                                                        {" "}
                                                        *
                                                    </span>
                                                </>
                                            }
                                        />
                                        <TextInput
                                            id="total"
                                            type="text"
                                            name="total"
                                            value={
                                                data.total
                                                    ? Number(
                                                          data.total
                                                      ).toLocaleString()
                                                    : "0"
                                            }
                                            onChange={(e) =>
                                                setData("total", e.target.value)
                                            }
                                            className="mt-1 block w-full"
                                            autoComplete="total"
                                            required
                                            disabled
                                        />
                                        <InputError
                                            message={errors.total}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>
                                <div className="flex space-x-4 mt-3">
                                    <div className="w-1/2">
                                        <InputLabel
                                            htmlFor="payment_method"
                                            value={
                                                <>
                                                    Payment Method
                                                    <span className="text-red-400">
                                                        {" "}
                                                        *
                                                    </span>
                                                </>
                                            }
                                        />
                                        <select
                                            id="bank_select"
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring focus:ring-indigo-200"
                                            value={
                                                data.additional_info
                                                    ?.bank_details?.id || ""
                                            }
                                            required
                                            onChange={(e) => {
                                                const selectedBank =
                                                    bankList.find(
                                                        (b) =>
                                                            b.id ===
                                                            Number(
                                                                e.target.value
                                                            )
                                                    );
                                                setData((prev) => ({
                                                    ...prev,
                                                    additional_info: {
                                                        ...prev.additional_info,
                                                        bank_details:
                                                            selectedBank
                                                                ? selectedBank
                                                                : {
                                                                      id: "",
                                                                      account_name:
                                                                          "",
                                                                      account_number:
                                                                          "",
                                                                      bank_name:
                                                                          "",
                                                                      branch_name:
                                                                          "",
                                                                      routing_number:
                                                                          "",
                                                                      swift_code:
                                                                          "",
                                                                  },
                                                    },
                                                }));
                                            }}
                                        >
                                            <option value="" disabled>
                                                Select a method
                                            </option>
                                            {bankList.map((bank) => (
                                                <option
                                                    key={bank.id}
                                                    value={bank.id}
                                                >
                                                    {bank.bank_name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="w-1/2">
                                        <InputLabel
                                            htmlFor="receiver"
                                            value={
                                                <>
                                                    Receiver
                                                    <span className="text-red-400">
                                                        {" "}
                                                        *
                                                    </span>
                                                </>
                                            }
                                        />
                                        <select
                                            id="receiver_select"
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring focus:ring-indigo-200"
                                            value={
                                                data.additional_info
                                                    ?.receiver_details?.id || ""
                                            }
                                            required
                                            onChange={(e) => {
                                                const selectedReceiver =
                                                    receiverList.find(
                                                        (r) =>
                                                            r.id ===
                                                            Number(
                                                                e.target.value
                                                            )
                                                    );
                                                setData((prev) => ({
                                                    ...prev,
                                                    additional_info: {
                                                        ...prev.additional_info,
                                                        receiver_details:
                                                            selectedReceiver
                                                                ? selectedReceiver
                                                                : {
                                                                      id: "",
                                                                      name: "",
                                                                      designation:
                                                                          "",
                                                                      phone: "",
                                                                      email: "",
                                                                  },
                                                    },
                                                }));
                                            }}
                                        >
                                            <option value="" disabled>
                                                Select a receiver
                                            </option>
                                            {receiverList.map((receiver) => (
                                                <option
                                                    key={receiver.id}
                                                    value={receiver.id}
                                                >
                                                    {receiver.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="w-1/2">
                                        <InputLabel
                                            htmlFor="issuedate"
                                            value={
                                                <>
                                                    Date
                                                    <span className="text-red-400">
                                                        {" "}
                                                        *
                                                    </span>
                                                </>
                                            }
                                        />
                                        <TextInput
                                            id="issuedate"
                                            type="date"
                                            name="issuedate"
                                            value={
                                                data.additional_info
                                                    ?.issue_date || ""
                                            }
                                            onChange={(e) =>
                                                setData((prev) => ({
                                                    ...prev,
                                                    additional_info: {
                                                        ...prev.additional_info,
                                                        issue_date:
                                                            e.target.value,
                                                    },
                                                }))
                                            }
                                            className="mt-1 block w-full"
                                            autoComplete="off"
                                            required
                                        />
                                        <InputError
                                            message={
                                                errors?.additional_info
                                                    ?.issue_date
                                            }
                                            className="mt-2"
                                        />
                                    </div>
                                </div>

                                {filteredServices && (
                                    <div className="mt-3">
                                        <h3 className="font-semibold mb-2">
                                            All Services
                                        </h3>
                                        <div className="mb-4 flex items-center space-x-4">
                                            <input
                                                type="text"
                                                placeholder="Search by Service ID"
                                                value={serviceIdSearch}
                                                onChange={(e) =>
                                                    setServiceIdSearch(
                                                        e.target.value
                                                    )
                                                }
                                                className="border border-gray-300 rounded-md p-2 w-64"
                                            />
                                            <select
                                                value={serviceTypeFilter}
                                                onChange={(e) =>
                                                    setServiceTypeFilter(
                                                        e.target.value
                                                    )
                                                }
                                                className="border border-gray-300 rounded-md p-2 w-64"
                                            >
                                                <option value="">
                                                    All Service Types
                                                </option>
                                                {[
                                                    ...new Set(
                                                        services_for_client.map(
                                                            (s) => s.service
                                                        )
                                                    ),
                                                ]
                                                    .filter(Boolean)
                                                    .map((type) => (
                                                        <option
                                                            key={type}
                                                            value={type}
                                                        >
                                                            {type}
                                                        </option>
                                                    ))}
                                            </select>
                                        </div>
                                        {filteredServices.length > 0 ? (
                                            <div className="overflow-x-auto">
                                                <table className="min-w-full bg-white border border-gray-300">
                                                    <thead className="bg-gray-50">
                                                        <tr>
                                                            <th className="py-2 px-4 border-b text-left">
                                                                Select
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-left">
                                                                ID
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-left">
                                                                Issue Date
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-left">
                                                                Vendor
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-left">
                                                                Pax Name
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-left">
                                                                Service Type
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-left">
                                                                Cost
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-left">
                                                                Sale
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-left">
                                                                Profit
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-left">
                                                                Status
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {filteredServices.map(
                                                            (service) => (
                                                                <tr
                                                                    key={
                                                                        service.id
                                                                    }
                                                                    className="hover:bg-gray-50"
                                                                >
                                                                    <td className="py-2 px-4 border-b">
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={
                                                                                Array.isArray(
                                                                                    data.selectedServiceIds
                                                                                ) &&
                                                                                data.selectedServiceIds.includes(
                                                                                    service.id
                                                                                )
                                                                            }
                                                                            onChange={handleServiceCheckbox(
                                                                                service.id
                                                                            )}
                                                                            style={{
                                                                                cursor: "pointer",
                                                                            }}
                                                                        />
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b">
                                                                        {
                                                                            service.id
                                                                        }
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b">
                                                                        {prettifyDate(
                                                                            service.issueDate
                                                                        )}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b">
                                                                        {service
                                                                            .vendor
                                                                            ?.name ||
                                                                            "N/A"}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b">
                                                                        {service.customerName ||
                                                                            "N/A"}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b">
                                                                        {service.service ||
                                                                            "N/A"}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b">
                                                                        {service.cost?.toLocaleString() ||
                                                                            "0"}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b">
                                                                        {service.sale?.toLocaleString() ||
                                                                            "0"}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b">
                                                                        {service.profit?.toLocaleString() ||
                                                                            "0"}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b">
                                                                        <span
                                                                            className={`inline-block px-2 py-1 rounded-full text-xs ${
                                                                                service.status ===
                                                                                "APPROVED"
                                                                                    ? "bg-green-100 text-green-800"
                                                                                    : service.status ===
                                                                                      "REJECTED"
                                                                                    ? "bg-red-100 text-red-800"
                                                                                    : "bg-yellow-100 text-yellow-800"
                                                                            }`}
                                                                        >
                                                                            {service.status ||
                                                                                "N/A"}
                                                                        </span>
                                                                    </td>
                                                                </tr>
                                                            )
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : loadingServices ? (
                                            "Loading services..."
                                        ) : (
                                            "No approved services found for this client."
                                        )}
                                    </div>
                                )}
                                <div className="flex items-center justify-end mt-4">
                                    <PrimaryButton
                                        className="ms-4 bg-green-500"
                                        disabled={processing}
                                    >
                                        Save
                                    </PrimaryButton>
                                </div>
                            </form>
                        </div>
                    </div>
>>>>>>> d5201f9b77802b351a857b25a46e3d133a41f8de
                </div>
            </div>
        )}
    </div>
            </div>
        </AuthenticatedLayout>
    );
}
