import { useState, useEffect } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import DangerButton from "@/Components/DangerButton.jsx";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import Dropdown from "@/Components/Dropdown";
import Modal from "@/Components/Modal.jsx";
import PrimaryButton from "@/Components/PrimaryButton";
import * as XLSX from "xlsx";
import axios from "axios";
import { router } from "@inertiajs/react";
import jsPDF from "jspdf";
import "jspdf-autotable";

const styles = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  .animate-spin {
    animation: spin 1s linear infinite;
    -webkit-animation: spin 1s linear infinite; /* Safari */
  }
`;

export default function Index({ auth, services }) {
    const {
        data,
        setData,
        delete: destroy,
        patch,
        processing,
        reset,
        errors,
    } = useForm({
        serviceId: "",
    });
    const [searchKeyword, setSearchKeyword] = useState("");
    const [filteredStatus, setFilteredStatus] = useState("All");
    const [filteredService, setFilteredService] = useState("All");
    const [filteredType, setFilteredType] = useState("All");
    const [filteredType1, setFilteredType1] = useState("All");
    const [filteredType2, setFilteredType2] = useState("All");
    const [confirmingServiceDeletion, setConfirmingServiceDeletion] =
        useState(false);
    const [confirmingServiceApproval, setConfirmingServiceApproval] =
        useState(false);
    const [confirmingServiceRejection, setConfirmingServiceRejection] =
        useState(false);
    const [isDownloading, setIsDownloading] = useState(false);

    const handleSearchChange = (e) => {
        setSearchKeyword(e.target.value);
    };

    const handleStatusChange = (e) => {
        setFilteredStatus(e.target.value);
    };

    const handleServiceChange = (e) => {
        setFilteredService(e.target.value);
    };

    const handleTypeChange = (e) => {
        setFilteredType(e.target.value);
    };
    const handleTypeChange1 = (e) => {
        setFilteredType1(e.target.value);
    };
    const handleTypeChange2 = (e) => {
        setFilteredType2(e.target.value);
    };

    const applyFilters = () => {
        const filters = {
            searchKeyword,
            filteredService,
            filteredType,
            filteredStatus,
            filteredType1,
            filteredType2,
        };

        router.get(route("service.index"), filters, {
            preserveState: true,
            replace: true,
        });
    };

    const confirmServiceDeletion = (event, id) => {
        event.preventDefault();
        setConfirmingServiceDeletion(true);
        setData("serviceId", id);
    };

    const confirmServiceApproval = (event, id) => {
        event.preventDefault();
        setConfirmingServiceApproval(true);
        setData("serviceId", id);
    };

    const confirmServiceRejection = (event, id) => {
        event.preventDefault();
        setConfirmingServiceRejection(true);
        setData("serviceId", id);
    };

    const closeModal = () => {
        setConfirmingServiceDeletion(false);
        reset();
    };

    const closeApproveModal = () => {
        setConfirmingServiceApproval(false);
        reset();
    };

    const closeRejectModal = () => {
        setConfirmingServiceRejection(false);
        reset();
    };

    const deleteService = (e) => {
        e.preventDefault();

        destroy(route("service.destroy"), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onFinish: () => reset(),
        });
    };

    const approveService = (e) => {
        e.preventDefault();

        const currentParams = new URLSearchParams(window.location.search);

        patch(route("service.approve"), {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
                closeApproveModal();
                router.get(
                    route("service.index"),
                    Object.fromEntries(currentParams),
                    {
                        preserveState: true,
                        replace: true,
                    }
                );
            },
            onFinish: () => reset(),
        });
    };

    const rejectService = (e) => {
        e.preventDefault();

        patch(route("service.reject"), {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => closeRejectModal(),
            onFinish: () => reset(),
        });
    };

    const prettifyDate = (date) => {
        return new Date(date).toLocaleString("en-US", {
            day: "2-digit",
            month: "2-digit",
            year: "2-digit",
        });
    };

    const generate_invoice = (event, service) => {
        event.preventDefault();
        console.log(service);
        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text("Service Invoice", 14, 18);

        doc.setFontSize(12);
        doc.text(`Service ID: ${service.id || "N/A"}`, 14, 30);
        doc.text(
            `Issue Date: ${
                service.issueDate ? prettifyDate(service.issueDate) : "N/A"
            }`,
            14,
            38
        );
        doc.text(`Client: ${service.client?.name || "N/A"}`, 14, 46);
        doc.text(`Vendor: ${service.vendor?.name || "N/A"}`, 14, 54);
        doc.text(`Pax Name: ${service.customerName || "N/A"}`, 14, 62);
        doc.text(`Service Type: ${service.service || "N/A"}`, 14, 70);

        // Add more fields as needed
        let y = 78;
        if (service.passportNo) {
            doc.text(`Passport No: ${service.passportNo}`, 14, y);
            y += 8;
        }
        if (service.mobileNo) {
            doc.text(`Mobile No: ${service.mobileNo}`, 14, y);
            y += 8;
        }
        if (service.cost !== undefined) {
            doc.text(`Cost: ${service.cost}`, 14, y);
            y += 8;
        }
        if (service.sale !== undefined) {
            doc.text(`Sale: ${service.sale}`, 14, y);
            y += 8;
        }
        if (service.profit !== undefined) {
            doc.text(`Profit: ${service.profit}`, 14, y);
            y += 8;
        }
        if (service.payment_status) {
            doc.text(`Client Payment Status: ${service.payment_status}`, 14, y);
            y += 8;
        }
        if (service.status) {
            doc.text(`Status: ${service.status}`, 14, y);
            y += 8;
        }
        if (service.remarks) {
            doc.text(`Remarks: ${service.remarks}`, 14, y);
            y += 8;
        }

        doc.save(`service_invoice_${service.id || "N/A"}.pdf`);
    };

    const downloadExcel = async () => {
        // if (isDownloading) return; // Prevent multiple clicks
        setIsDownloading(true);

        try {
            const filters = {
                searchKeyword,
                filteredService,
                filteredType,
                filteredStatus,
                filteredType1,
                filteredType2,
            };

            const response = await axios.get(route("service.export"), {
                params: filters,
            });
            const services = response.data.services || [];

            if (!services.length) {
                alert("No services data available to export.");
                return;
            }

            const prettifyDate1 = (dateString) => {
                const date = new Date(dateString);
                const months = [
                    "Jan",
                    "Feb",
                    "Mar",
                    "Apr",
                    "May",
                    "Jun",
                    "Jul",
                    "Aug",
                    "Sep",
                    "Oct",
                    "Nov",
                    "Dec",
                ];
                const day = date.getDate().toString().padStart(2, "0");
                const month = months[date.getMonth()];
                const year = date.getFullYear().toString().slice(-2);
                return `${day}-${month}-${year}`;
            };

            const ws = XLSX.utils.json_to_sheet(
                services.map((service) => {
                    const serviceType = service.service;
                    const commonFields = {
                        ID: service.id || "N/A",
                        "Issue Date": service.issueDate
                            ? prettifyDate1(service.issueDate)
                            : "N/A",
                        "Client / Company Name": service.client?.name || "N/A",
                        "Vendor / Company Name": service.vendor?.name || "N/A",
                        "Pax Name": service.customerName || "N/A",
                        "Service Type": serviceType || "N/A",
                        Notes: service.remarks || "N/A",
                        "Reviewed By": service.reviewer?.name || "N/A",
                        Status: service.status || "N/A",
                    };

                    if (filteredService === "All") {
                        return {
                            ...commonFields,
                            "Mobile No":
                                serviceType === "Visa"
                                    ? service.mobileNo || "N/A"
                                    : "N/A",
                            "Passport No":
                                serviceType === "Visa"
                                    ? service.passportNo || "N/A"
                                    : "N/A",
                            "Passport Type":
                                serviceType === "Visa"
                                    ? service.passportType || "N/A"
                                    : "N/A",
                            "Visa Country":
                                serviceType === "Visa"
                                    ? service.visaCountry || "N/A"
                                    : "N/A",
                            "Visa Type":
                                serviceType === "Visa"
                                    ? service.visaType || "N/A"
                                    : "N/A",
                            Cost:
                                serviceType === "Visa" ||
                                serviceType === "Flight"
                                    ? service.cost || 0
                                    : 0,
                            Sale:
                                serviceType === "Visa" ? service.sale || 0 : 0,
                            Profit:
                                serviceType === "Visa"
                                    ? service.profit || 0
                                    : 0,
                            "Client Payment Amount":
                                serviceType === "Visa"
                                    ? service.payment_amount || 0
                                    : 0,
                            "Client Payment Status":
                                serviceType === "Visa"
                                    ? service.payment_status || "N/A"
                                    : "N/A",
                            "Vendor Payment Amount":
                                serviceType === "Visa"
                                    ? service.payment_amount_vendor || 0
                                    : 0,
                            "Vendor Payment Status":
                                serviceType === "Visa"
                                    ? service.payment_status_vendor || "N/A"
                                    : "N/A",
                            PaxType:
                                serviceType === "Visa"
                                    ? service.paxType || "N/A"
                                    : "N/A",
                            PaxTypeName:
                                serviceType === "Visa"
                                    ? service.paxTypeName || "N/A"
                                    : "N/A",
                            "Ticket No":
                                serviceType === "Flight"
                                    ? service.ticket_no || "N/A"
                                    : "N/A",
                            PNR:
                                serviceType === "Flight"
                                    ? service.pnr || "N/A"
                                    : "N/A",
                            "Travel Date":
                                serviceType === "Flight"
                                    ? service.travel_date
                                        ? prettifyDate1(service.travel_date)
                                        : "N/A"
                                    : "N/A",
                            Airlines:
                                serviceType === "Flight"
                                    ? service.airlines || "N/A"
                                    : "N/A",
                            Cabin:
                                serviceType === "Flight"
                                    ? service.cabin || "N/A"
                                    : "N/A",
                            "Travel Section":
                                serviceType === "Flight"
                                    ? service.sector || "N/A"
                                    : "N/A",
                            "Base Fare":
                                serviceType === "Flight"
                                    ? service.baseFare || 0
                                    : 0,
                            "Gross Fare":
                                serviceType === "Flight"
                                    ? service.grossFare || 0
                                    : 0,
                            "Sell Price":
                                serviceType === "Flight"
                                    ? service.sale || 0
                                    : 0,
                            "Taxes & Sub Charges":
                                serviceType === "Flight"
                                    ? service.penalty || 0
                                    : 0,
                            Discount:
                                serviceType === "Flight"
                                    ? service.gross_profit || 0
                                    : 0,
                            Commission:
                                serviceType === "Flight" ? service.com || 0 : 0,
                            "Total Amount":
                                serviceType === "Flight"
                                    ? service.final_cost || 0
                                    : 0,
                            "Invoice/Bill Status":
                                serviceType === "Flight"
                                    ? service.billStatus || "N/A"
                                    : "N/A",
                        };
                    }

                    if (filteredService === "Visa") {
                        return {
                            ...commonFields,
                            "Mobile No": service.mobileNo || "N/A",
                            "Passport No": service.passportNo || "N/A",
                            "Passport Type": service.passportType || "N/A",
                            "Visa Country": service.visaCountry || "N/A",
                            "Visa Type": service.visaType || "N/A",
                            Cost: service.cost || 0,
                            Sale: service.sale || 0,
                            Profit: service.profit || 0,
                            "Client Payment Amount":
                                service.payment_amount || 0,
                            "Client Payment Status":
                                service.payment_status || "N/A",
                            "Vendor Payment Amount":
                                service.payment_amount_vendor || 0,
                            "Vendor Payment Status":
                                service.payment_status_vendor || "N/A",
                            PaxType: service.paxType || "N/A",
                            PaxTypeName: service.paxTypeName || "N/A",
                        };
                    }

                    if (filteredService === "Flight") {
                        return {
                            ...commonFields,
                            "Ticket No": service.ticket_no || "N/A",
                            PNR: service.pnr || "N/A",
                            "Travel Date": service.travel_date
                                ? prettifyDate1(service.travel_date)
                                : "N/A",
                            Airlines: service.airlines || "N/A",
                            Cabin: service.cabin || "N/A",
                            "Travel Section": service.sector || "N/A",
                            "Base Fare": service.baseFare || 0,
                            "Gross Fare": service.grossFare || 0,
                            "Sell Price": service.sale || 0,
                            "Cost Price": service.cost || 0,
                            "Taxes & Sub Charges": service.penalty || 0,
                            Discount: service.gross_profit || 0,
                            Commission: service.com || 0,
                            "Total Amount": service.final_cost || 0,
                            "Invoice/Bill Status": service.billStatus || "N/A",
                        };
                    }

                    return commonFields;
                })
            );

            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Services");

            const excelBuffer = XLSX.write(wb, {
                bookType: "xlsx",
                type: "array",
            });
            const blob = new Blob([excelBuffer], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", "service_report.xlsx");

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Error downloading Excel:", error);
            // alert("Failed to download Excel file. Please try again.");
        } finally {
            setIsDownloading(false);
        }
    };

    const paymentCounts = services.data.reduce(
        (acc, service) => {
            if (service.payment_status === "Paid") acc.paid++;
            else if (service.payment_status === "Not Paid") acc.notPaid++;
            else if (service.payment_status === "Partial Paid")
                acc.partialPaid++;
            return acc;
        },
        { paid: 0, notPaid: 0, partialPaid: 0 }
    );

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Service
                </h2>
            }
        >
            <Head title="Service" />

            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex flex-col space-y-4">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                applyFilters();
                            }}
                        >
                            <div className="flex space-x-3 items-center mb-1">
                                <input
                                    id="searchKeyword"
                                    type="text"
                                    name="searchKeyword"
                                    value={searchKeyword}
                                    className="block w-full h-9 border-gray-300 rounded-md shadow-sm px-2"
                                    placeholder="Search with ID, Client / Company Name, Vendor / Company Name, Pax Name, Passport No, Mobile No "
                                    onChange={handleSearchChange}
                                />
                                <Link
                                    type="button"
                                    href={route("service.create")}
                                    className="bg-blue-500 text-xs font-bold text-white uppercase px-4 h-9 rounded-md flex items-center justify-center"
                                >
                                    Issue
                                </Link>

                                {auth.user && auth.user.role === "ADMIN" && (
                                    <button
                                        type="button"
                                        className="rounded-full bg-red-500 p-2 flex items-center justify-center"
                                        onClick={async () => {
                                            try {
                                                const response =
                                                    await axios.post(
                                                        "/api/fetch-bookings"
                                                    );
                                                if (response.status === 200) {
                                                    alert(
                                                        "Data uploaded successfully!"
                                                    );
                                                }
                                            } catch (error) {
                                                console.error(
                                                    "Error uploading data:",
                                                    error.response ||
                                                        error.message
                                                );
                                                alert(
                                                    "Failed to upload data. Please try again."
                                                );
                                            }
                                        }}
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="h-5 w-5 text-white"
                                            viewBox="0 0 640 512"
                                        >
                                            <path
                                                fill="#ffffff"
                                                d="M0 336c0 79.5 64.5 144 144 144h368c70.7 0 128-57.3 128-128 0-61.9-44-113.6-102.4-125.4 4.1-10.7 6.4-22.4 6.4-34.6 0-53-43-96-96-96-19.7 0-38.1 6-53.3 16.2C367 64.2 315.3 32 256 32 167.6 32 96 103.6 96 192c0 2.7 .1 5.4 .2 8.1C40.2 219.8 0 273.2 0 336z"
                                            />
                                        </svg>
                                    </button>
                                )}

                                <button
                                    type="button"
                                    className="rounded-full bg-green-500 p-2 flex items-center justify-center"
                                    onClick={() => downloadExcel()}
                                    disabled={isDownloading}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        className="h-5 w-5 text-white"
                                    >
                                        <path
                                            strokeWidth="2"
                                            d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2"
                                        />
                                        <path
                                            strokeWidth="2"
                                            d="M7 11l5 5l5 -5"
                                        />
                                        <path strokeWidth="2" d="M12 4l0 15" />
                                    </svg>
                                </button>
                            </div>

                            {auth.user.role !== "AGENT" && (
                                <div className="grid grid-cols-6 gap-4 items-end">
                                    <div className="col-span-1">
                                        <label
                                            htmlFor="serviceType"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Service Type
                                        </label>
                                        <select
                                            id="serviceType"
                                            name="serviceType"
                                            className="block w-full h-9 border-gray-300 rounded-md shadow-sm"
                                            value={filteredService}
                                            onChange={handleServiceChange}
                                        >
                                            <option value="" disabled>
                                                Select Service
                                            </option>
                                            <option value="All">All</option>
                                            <option value="Visa">Visa</option>
                                            <option value="Flight">
                                                Reservation
                                            </option>
                                        </select>
                                    </div>

                                    <div className="col-span-1">
                                        <label
                                            htmlFor="visaType"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Visa/Flight Type
                                        </label>
                                        <select
                                            id="visaType"
                                            name="visaType"
                                            className="block w-full h-9 border-gray-300 rounded-md shadow-sm"
                                            value={filteredType}
                                            onChange={handleTypeChange}
                                        >
                                            <option value="" disabled>
                                                Select Type
                                            </option>
                                            <option value="All">All</option>
                                            <option value="Group">Group</option>
                                            <option value="Family">
                                                Family
                                            </option>
                                        </select>
                                    </div>

                                    <div className="col-span-1">
                                        <label
                                            htmlFor="visaStatus"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Visa/Flight Status
                                        </label>
                                        <select
                                            id="visaStatus"
                                            name="visaStatus"
                                            className="block w-full h-9 border-gray-300 rounded-md shadow-sm"
                                            value={filteredStatus}
                                            onChange={handleStatusChange}
                                        >
                                            <option value="" disabled>
                                                Status
                                            </option>
                                            <option value="All">All</option>
                                            <option value="PENDING">
                                                PENDING
                                            </option>
                                            <option value="APPROVED">
                                                APPROVED
                                            </option>
                                            <option value="REJECTED">
                                                REJECTED
                                            </option>
                                        </select>
                                    </div>

                                    <div className="col-span-1">
                                        <label
                                            htmlFor="clientStatus"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Client Status
                                        </label>
                                        <select
                                            id="clientStatus"
                                            name="clientStatus"
                                            className="block w-full h-9 border-gray-300 rounded-md shadow-sm"
                                            value={filteredType1}
                                            onChange={handleTypeChange1}
                                        >
                                            <option value="" disabled>
                                                Select Type
                                            </option>
                                            <option value="All">All</option>
                                            <option value="Paid">Paid</option>
                                            <option value="Partial Paid">
                                                Partial Paid
                                            </option>
                                            <option value="Not Paid">
                                                Not Paid
                                            </option>
                                        </select>
                                    </div>

                                    <div className="col-span-1">
                                        <label
                                            htmlFor="vendorStatus"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Vendor Status
                                        </label>
                                        <select
                                            id="vendorStatus"
                                            name="vendorStatus"
                                            className="block w-full h-9 border-gray-300 rounded-md shadow-sm"
                                            value={filteredType2}
                                            onChange={handleTypeChange2}
                                        >
                                            <option value="" disabled>
                                                Select Type
                                            </option>
                                            <option value="All">All</option>
                                            <option value="Paid">Paid</option>
                                            <option value="Partial Paid">
                                                Partial Paid
                                            </option>
                                            <option value="Not Paid">
                                                Not Paid
                                            </option>
                                        </select>
                                    </div>

                                    <div className="col-span-1 flex items-end">
                                        <button
                                            className="bg-green-500 text-xs font-bold text-white uppercase w-full h-9 rounded-md"
                                            type="submit"
                                        >
                                            Apply
                                        </button>
                                    </div>
                                </div>
                            )}
                        </form>
                    </div>

                    {auth.user.role !== "AGENT" && (
                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-5">
                            <div className="flex flex-row">
                                {services.data.length > 0 ? (
                                    <>
                                        <div className="p-6 text-gray-900 w-1/2">
                                            <p className="font-bold">
                                                Client Status Count
                                            </p>
                                            <p className="text-1xl">
                                                Paid: {paymentCounts.paid}
                                            </p>
                                            <p className="text-1xl">
                                                Not Paid:{" "}
                                                {paymentCounts.notPaid}
                                            </p>
                                            <p className="text-1xl">
                                                Partial Paid:{" "}
                                                {paymentCounts.partialPaid}
                                            </p>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex items-center justify-center w-full h-full">
                                        <h3 className="text-center">No data</h3>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-5">
                        <div className="p-6 text-gray-900">
                            {services.data.length > 0 ? (
                                <div className="overflow-x-auto overflow-y-auto h-70vh">
                                    <table className="w-full bg-white border border-gray-300 table-auto">
                                        <thead className="bg-white sticky top-[-1px] z-[1]">
                                            <tr>
                                                <th className="py-2 px-4 border-b text-center">
                                                    ID
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Issue Date
                                                </th>
                                                {filteredService ===
                                                    "Flight" && (
                                                    <>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Travel Date
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Travel Sector
                                                        </th>
                                                    </>
                                                )}
                                                <th className="py-2 px-4 border-b text-center">
                                                    Client / Company Name
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Vendor / Company Name
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Pax Name
                                                </th>
                                                {(filteredService === "Visa" ||
                                                    filteredService ===
                                                        "All") && (
                                                    <>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Passport No
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Mobile No
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Service Type
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Cost
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Sale
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Profit
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Client Payment
                                                            Amount
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Client Payment
                                                            Status
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Vendor Payment
                                                            Amount
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Vendor Payment
                                                            Status
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Pax Type
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Family/Group Name
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Note
                                                        </th>
                                                        {auth.user.role ===
                                                            "ACCOUNTANT" && (
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Added By
                                                            </th>
                                                        )}
                                                        {auth.user.role ===
                                                            "USER" && (
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Reviewed By
                                                            </th>
                                                        )}
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Ledger Status
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-right">
                                                            Action
                                                        </th>
                                                    </>
                                                )}
                                                {filteredService ===
                                                    "Flight" && (
                                                    <>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Ticket No
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            PNR
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Airlines
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Cabin
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Base Fare
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Gross Fare
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Sell Price
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Taxes & Sub Charges
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Discount
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Commission
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Total Amount
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Invoice/Bill Status
                                                        </th>
                                                    </>
                                                )}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {services.data.map(
                                                (service, index) => (
                                                    <tr key={index}>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {service.id}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {prettifyDate(
                                                                service.issueDate ||
                                                                    "N/A"
                                                            )}
                                                        </td>
                                                        {filteredService ===
                                                            "Flight" && (
                                                            <>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {prettifyDate(
                                                                        service.travel_date ||
                                                                            "N/A"
                                                                    )}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.sector ||
                                                                        "N/A"}
                                                                </td>
                                                            </>
                                                        )}
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {service.client
                                                                ?.name || "N/A"}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {service.vendor
                                                                ?.name || "N/A"}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {service.customerName ||
                                                                "N/A"}
                                                        </td>
                                                        {(filteredService ===
                                                            "Visa" ||
                                                            filteredService ===
                                                                "All") && (
                                                            <>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.passportNo ||
                                                                        "N/A"}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.mobileNo ||
                                                                        "N/A"}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {
                                                                        service.service
                                                                    }
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.cost
                                                                        .toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        )}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.sale
                                                                        .toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        )}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.profit
                                                                        .toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        )}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.payment_amount
                                                                        .toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        )}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <div
                                                                        className={`inline-block ${
                                                                            service.payment_status ===
                                                                            "Paid"
                                                                                ? "bg-green-500"
                                                                                : service.payment_status ===
                                                                                  "Not Paid"
                                                                                ? "bg-red-500"
                                                                                : "bg-yellow-500"
                                                                        } text-sm text-white rounded-full px-4`}
                                                                        style={{
                                                                            whiteSpace:
                                                                                "nowrap",
                                                                        }}
                                                                    >
                                                                        {
                                                                            service.payment_status
                                                                        }
                                                                    </div>
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.payment_amount_vendor
                                                                        .toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        )}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <div
                                                                        className={`inline-block ${
                                                                            service.payment_status_vendor ===
                                                                            "Paid"
                                                                                ? "bg-green-500"
                                                                                : service.payment_status_vendor ===
                                                                                  "Not Paid"
                                                                                ? "bg-red-500"
                                                                                : "bg-yellow-500"
                                                                        } text-sm text-white rounded-full px-4`}
                                                                        style={{
                                                                            whiteSpace:
                                                                                "nowrap",
                                                                        }}
                                                                    >
                                                                        {
                                                                            service.payment_status_vendor
                                                                        }
                                                                    </div>
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.paxType ||
                                                                        "N/A"}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.paxTypeName ||
                                                                        "N/A"}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.remarks ||
                                                                        "N/A"}
                                                                </td>
                                                                {auth.user
                                                                    .role ===
                                                                    "ACCOUNTANT" && (
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {
                                                                            service
                                                                                .added_by
                                                                                ?.name
                                                                        }
                                                                    </td>
                                                                )}
                                                                {auth.user
                                                                    .role ===
                                                                    "USER" && (
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {service.reviewer
                                                                            ? service
                                                                                  .reviewer
                                                                                  .name
                                                                            : "N/A"}
                                                                    </td>
                                                                )}
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <div
                                                                        className={`inline-block ${
                                                                            service.status ===
                                                                            "APPROVED"
                                                                                ? "bg-green-500"
                                                                                : service.status ===
                                                                                  "REJECTED"
                                                                                ? "bg-red-500"
                                                                                : "bg-yellow-500"
                                                                        } text-sm text-white rounded-full px-4`}
                                                                    >
                                                                        {
                                                                            service.status
                                                                        }
                                                                    </div>
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-right">
                                                                    <div className="ms-3 relative">
                                                                        <Dropdown>
                                                                            <Dropdown.Trigger>
                                                                                <span className="inline-flex rounded-md z-[-1]">
                                                                                    <button
                                                                                        type="button"
                                                                                        className="text-gray-500 bg-white hover:text-gray-700 focus:outline-none transition ease-in-out duration-150"
                                                                                    >
                                                                                        <span className="mr-1 text-lg font-bold">
                                                                                            ⋮
                                                                                        </span>
                                                                                    </button>
                                                                                </span>
                                                                            </Dropdown.Trigger>

                                                                            <Dropdown.Content>
                                                                                <Dropdown.Link
                                                                                    href={`${route(
                                                                                        "service.edit",
                                                                                        {
                                                                                            id: service.id,
                                                                                        }
                                                                                    )}?type=show`}
                                                                                    className="text-blue-500"
                                                                                >
                                                                                    View
                                                                                    Details
                                                                                </Dropdown.Link>
                                                                                {service.status ===
                                                                                    "PENDING" &&
                                                                                    (auth
                                                                                        .user
                                                                                        .role ===
                                                                                        "USER" ||
                                                                                        auth
                                                                                            .user
                                                                                            .role ===
                                                                                            "ADMIN") && (
                                                                                        <Dropdown.Link
                                                                                            href={`${route(
                                                                                                "service.edit",
                                                                                                {
                                                                                                    id: service.id,
                                                                                                }
                                                                                            )}?type=edit`}
                                                                                            as="button"
                                                                                            className="text-yellow-500"
                                                                                        >
                                                                                            Edit
                                                                                        </Dropdown.Link>
                                                                                    )}
                                                                                {service.status ===
                                                                                    "PENDING" &&
                                                                                    (auth
                                                                                        .user
                                                                                        .role ===
                                                                                        "ACCOUNTANT" ||
                                                                                        auth
                                                                                            .user
                                                                                            .role ===
                                                                                            "ADMIN") && (
                                                                                        <Dropdown.Link
                                                                                            onClick={(
                                                                                                event
                                                                                            ) =>
                                                                                                confirmServiceApproval(
                                                                                                    event,
                                                                                                    service.id
                                                                                                )
                                                                                            }
                                                                                            className="text-green-500"
                                                                                        >
                                                                                            Approve
                                                                                        </Dropdown.Link>
                                                                                    )}
                                                                                {auth
                                                                                    .user
                                                                                    .role ===
                                                                                    "AGENT" && (
                                                                                    <Dropdown.Link
                                                                                        onClick={(
                                                                                            event
                                                                                        ) =>
                                                                                            generate_invoice(
                                                                                                event,
                                                                                                service
                                                                                            )
                                                                                        }
                                                                                        className="text-green-500"
                                                                                    >
                                                                                        Invoice
                                                                                    </Dropdown.Link>
                                                                                )}
                                                                                {service.status ===
                                                                                    "PENDING" &&
                                                                                    auth
                                                                                        .user
                                                                                        .role ===
                                                                                        "ADMIN" && (
                                                                                        <Dropdown.Link
                                                                                            onClick={(
                                                                                                event
                                                                                            ) =>
                                                                                                confirmServiceRejection(
                                                                                                    event,
                                                                                                    service.id
                                                                                                )
                                                                                            }
                                                                                            className="text-red-400"
                                                                                        >
                                                                                            Reject
                                                                                        </Dropdown.Link>
                                                                                    )}
                                                                                {service.status ===
                                                                                    "PENDING" &&
                                                                                    (auth
                                                                                        .user
                                                                                        .role ===
                                                                                        "USER" ||
                                                                                        auth
                                                                                            .user
                                                                                            .role ===
                                                                                            "ADMIN") && (
                                                                                        <Dropdown.Link
                                                                                            onClick={(
                                                                                                event
                                                                                            ) =>
                                                                                                confirmServiceDeletion(
                                                                                                    event,
                                                                                                    service.id
                                                                                                )
                                                                                            }
                                                                                            className="text-red-500"
                                                                                        >
                                                                                            Delete
                                                                                        </Dropdown.Link>
                                                                                    )}
                                                                            </Dropdown.Content>
                                                                        </Dropdown>
                                                                    </div>
                                                                </td>
                                                            </>
                                                        )}
                                                        {filteredService ===
                                                            "Flight" && (
                                                            <>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.ticket_no ||
                                                                        "N/A"}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.pnr ||
                                                                        "N/A"}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.airlines ||
                                                                        "N/A"}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.cabin ||
                                                                        "N/A"}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.baseFare
                                                                        ?.toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        ) ||
                                                                        "N/A"}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.grossFare
                                                                        ?.toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        ) ||
                                                                        "N/A"}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.sale
                                                                        .toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        )}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.penalty
                                                                        ?.toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        ) ||
                                                                        "N/A"}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.gross_profit
                                                                        .toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        )}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.com
                                                                        ?.toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        ) ||
                                                                        "N/A"}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.final_cost
                                                                        .toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        )}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {service.billStatus ||
                                                                        "N/A"}
                                                                </td>
                                                            </>
                                                        )}
                                                    </tr>
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <h3 className="text-center">No data</h3>
                            )}
                            {services.data.length > 0 && (
                                <div className="flex justify-between items-center mt-4">
                                    <button
                                        className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${
                                            !services.prev_page_url
                                                ? "opacity-50 cursor-not-allowed"
                                                : ""
                                        }`}
                                        onClick={() => {
                                            if (services.prev_page_url) {
                                                const url = new URL(
                                                    services.prev_page_url
                                                );
                                                const params =
                                                    new URLSearchParams(
                                                        url.search
                                                    );
                                                router.get(
                                                    route("service.index"),
                                                    Object.fromEntries(params),
                                                    {
                                                        preserveState: true,
                                                        replace: true,
                                                    }
                                                );
                                            }
                                        }}
                                        disabled={!services.prev_page_url}
                                    >
                                        Previous
                                    </button>
                                    <div className="flex space-x-2">
                                        {Array.from(
                                            { length: services.last_page },
                                            (_, i) => i + 1
                                        ).map((page) => {
                                            if (
                                                page === 1 ||
                                                page === 2 ||
                                                page === 3 ||
                                                page === 4 ||
                                                page === 5 ||
                                                page === 6 ||
                                                page === 7 ||
                                                page === 8 ||
                                                page === 9 ||
                                                page === services.last_page ||
                                                page === services.current_page
                                            ) {
                                                return (
                                                    <button
                                                        key={page}
                                                        className={`px-3 py-1 rounded ${
                                                            page ===
                                                            services.current_page
                                                                ? "bg-blue-500 text-white"
                                                                : "bg-gray-200 hover:bg-gray-300"
                                                        }`}
                                                        onClick={() => {
                                                            const url = new URL(
                                                                services.path
                                                            );
                                                            url.searchParams.set(
                                                                "page",
                                                                page
                                                            );
                                                            url.searchParams.set(
                                                                "searchKeyword",
                                                                searchKeyword
                                                            );
                                                            url.searchParams.set(
                                                                "filteredService",
                                                                filteredService
                                                            );
                                                            url.searchParams.set(
                                                                "filteredType",
                                                                filteredType
                                                            );
                                                            url.searchParams.set(
                                                                "filteredStatus",
                                                                filteredStatus
                                                            );
                                                            url.searchParams.set(
                                                                "filteredType1",
                                                                filteredType1
                                                            );
                                                            url.searchParams.set(
                                                                "filteredType2",
                                                                filteredType2
                                                            );

                                                            router.get(
                                                                route(
                                                                    "service.index"
                                                                ),
                                                                Object.fromEntries(
                                                                    url.searchParams
                                                                ),
                                                                {
                                                                    preserveState: true,
                                                                    replace: true,
                                                                }
                                                            );
                                                        }}
                                                    >
                                                        {page}
                                                    </button>
                                                );
                                            }
                                            if (page === 10) {
                                                return (
                                                    <span
                                                        key="ellipsis"
                                                        className="px-3 py-1 text-gray-500"
                                                    >
                                                        ...
                                                    </span>
                                                );
                                            }
                                            return null;
                                        })}
                                    </div>
                                    <button
                                        className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${
                                            !services.next_page_url
                                                ? "opacity-50 cursor-not-allowed"
                                                : ""
                                        }`}
                                        onClick={() => {
                                            if (services.next_page_url) {
                                                const url = new URL(
                                                    services.next_page_url
                                                );
                                                const params =
                                                    new URLSearchParams(
                                                        url.search
                                                    );
                                                router.get(
                                                    route("service.index"),
                                                    Object.fromEntries(params),
                                                    {
                                                        preserveState: true,
                                                        replace: true,
                                                    }
                                                );
                                            }
                                        }}
                                        disabled={!services.next_page_url}
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <Modal show={confirmingServiceDeletion} onClose={closeModal}>
                <form onSubmit={deleteService} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Are you sure you want to delete the service?
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Once the service is deleted, all of its resources and
                        data will be permanently deleted. Please confirm you
                        would like to permanently delete the service.
                    </p>
                    <div className="mt-6">
                        <TextInput
                            id="serviceId"
                            type="text"
                            name="serviceId"
                            value={data.serviceId}
                            className="mt-1 block w-3/4 hidden"
                            placeholder="Service Id"
                            disabled
                        />
                    </div>
                    <div className="mt-6 flex justify-end">
                        <SecondaryButton onClick={closeModal}>
                            Cancel
                        </SecondaryButton>
                        <DangerButton className="ms-3" disabled={processing}>
                            Delete Service
                        </DangerButton>
                    </div>
                </form>
            </Modal>
            <Modal show={confirmingServiceApproval} onClose={closeApproveModal}>
                <form onSubmit={approveService} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Are you sure you want to approve the service?
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Once the service is approved, it can't be undone. Please
                        confirm you would like to approve the service.
                    </p>
                    <div className="mt-6">
                        <TextInput
                            id="serviceId"
                            type="text"
                            name="serviceId"
                            value={data.serviceId}
                            className="mt-1 block w-3/4 hidden"
                            placeholder="Service Id"
                            disabled
                        />
                    </div>
                    <div className="mt-6 flex justify-end">
                        <SecondaryButton onClick={closeApproveModal}>
                            Cancel
                        </SecondaryButton>
                        <PrimaryButton
                            className="ms-3 bg-green-500"
                            disabled={processing}
                        >
                            Approve
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
            <Modal show={confirmingServiceRejection} onClose={closeRejectModal}>
                <form onSubmit={rejectService} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Are you sure you want to reject the service?
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Once the service is rejected, it can't be undone. Please
                        confirm you would like to reject the service.
                    </p>
                    <div className="mt-6">
                        <TextInput
                            id="serviceId"
                            type="text"
                            name="serviceId"
                            value={data.serviceId}
                            className="mt-1 block w-3/4 hidden"
                            placeholder="Service Id"
                            disabled
                        />
                    </div>
                    <div className="mt-6 flex justify-end">
                        <SecondaryButton onClick={closeRejectModal}>
                            Cancel
                        </SecondaryButton>
                        <DangerButton
                            className="ms-3 bg-green-500"
                            disabled={processing}
                        >
                            Reject
                        </DangerButton>
                    </div>
                </form>
            </Modal>
            {/* download modal */}
            <Modal show={isDownloading} onClose={() => setIsDownloading(false)}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Preparing Download
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Please wait while we prepare your Excel file for
                        download...
                    </p>
                    <div className="mt-6 flex justify-center">
                        <div
                            className="rounded-full h-10 w-10 border-b-2 border-gray-900"
                            style={{
                                animation: "spin 1s linear infinite",
                                WebkitAnimation: "spin 1s linear infinite",
                            }}
                        ></div>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
