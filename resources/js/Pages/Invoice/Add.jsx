import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import InputLabel from "@/Components/InputLabel.jsx";
import TextInput from "@/Components/TextInput.jsx";
import InputError from "@/Components/InputError.jsx";
import PrimaryButton from "@/Components/PrimaryButton.jsx";
import { useState } from "react";

export default function Create({ auth, clients }) {
    const [services_for_client, setServices_for_client] = useState([]);
    const [loadingServices, setLoadingServices] = useState(false);
    const [serviceIdSearch, setServiceIdSearch] = useState("");
    const [serviceTypeFilter, setServiceTypeFilter] = useState("");
    const [selectedRows, setSelectedRows] = useState([]);

    const { data, setData, post, processing, errors, reset } = useForm({
        invoice_no: `INV${Math.floor(Date.now() / 1000)}`,
        service_type: "All",
        total: "0",
        selectedServiceIds: [],
        additional_info: {
            issue_date: "",
            client_details: {
                id: "",
                name: "",
            },
            bank_details: {
                id: "",
                account_name: "",
                account_number: "",
                bank_name: "",
                branch_name: "",
                routing_number: "",
                swift_code: "",
            },
            receiver_details: {
                id: "",
                name: "",
                designation: "",
                phone: "",
                email: "",
            },
        },
    });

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

        post(route("invoice.store"), {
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

        setData("total", 0);

        setLoadingServices(true);
        setServices_for_client([]);
        if (selectedId) {
            const res = await fetch(`/api/client/${selectedId}/services`);
            const data = await res.json();
            setServices_for_client(data); // if paginated, use data.data
            console.log(services_for_client);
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
                    Create Invoice
                </h2>
            }
        >
            <Head title="Create Invoice" />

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
                            <h2 className="mb-5 font-semibold">
                                Create invoice
                            </h2>
                            <form onSubmit={handleSubmit}>
<<<<<<< HEAD
                            <div className="flex flex-col md:flex-row md:space-x-4 space-y-4 md:space-y-0">
                                <div className="w-full md:w-1/2">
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
                                    className="mt-1 block w-full"
                                    autoComplete="invoice_no"
                                    isFocused={true}
                                    required
                                    onChange={(e) => setData("invoice_no", e.target.value)}
                                />
                                <InputError
                                    message={errors.invoice_no}
                                    className="mt-2"
                                />
                                </div>
                                <div className="w-full md:w-1/2">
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
                                    className="mt-1 block w-full"
                                    autoComplete="name"
                                    isFocused={true}
                                    required
                                    onChange={(e) => setData("name", e.target.value)}
                                />
                                <InputError
                                    message={errors.name}
                                    className="mt-2"
                                />
=======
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
>>>>>>> d5201f9b77802b351a857b25a46e3d133a41f8de
                                </div>
                                <div className="w-full md:w-1/2">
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
                                    onChange={(e) => setData("service_type", e.target.value)}
                                    className="mt-1 block w-full"
                                    autoComplete="balance"
                                    required
                                    disabled={auth.user.role === "USER"}
                                />
                                <InputError
                                    message={errors.service_type}
                                    className="mt-2"
                                />
                                </div>
                                <div className="w-full md:w-1/2">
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
                                    onChange={(e) => setData("total", e.target.value)}
                                    className="mt-1 block w-full"
                                    autoComplete="total"
                                    required
                                    disabled={auth.user.role === "USER"}
                                />
                                <InputError
                                    message={errors.total}
                                    className="mt-2" 
                                />
                                </div>
                                <PrimaryButton
                                className="bg-yellow-500 md:w-[100px] md:h-[50px] p-3 self-end"
                                onClick={(e) => handleButtonClick(services, e)}
                                >
                                Services
                                </PrimaryButton>
                            </div>
                            <div className="flex items-center justify-end mt-4">
                                <PrimaryButton
                                className="ms-0 md:ms-4 bg-green-500  md:w-auto p-3 md:p-[12px] "
                                disabled={processing}
                                >
                                Save
                                </PrimaryButton>
                            </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
