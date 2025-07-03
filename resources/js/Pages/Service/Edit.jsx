import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import InputLabel from "@/Components/InputLabel.jsx";
import TextInput from "@/Components/TextInput.jsx";
import InputError from "@/Components/InputError.jsx";
import PrimaryButton from "@/Components/PrimaryButton.jsx";
import { useEffect, useState } from "react";

export default function Edit({
    auth,
    service,
    clients,
    vendors,
    // countryList,
    visa_prices,
    type,
}) {
    console.log(service);
    const { data, setData, patch, processing, errors, reset } = useForm({
        service: service.service,
        // details: [
        //     {
        //         passportNo: service.passportNo,
        //         mobileNo: service.mobileNo,
        //         paxType: service.paxType,
        //         paxTypeName: service.paxTypeName,
        //         // passportExpiryDate: new Date(service.passportExpiryDate)
        //         //     .toISOString()
        //         //     .split("T")[0],
        //         passportType: service.passportType,
        //         customerName: service.customerName,
        //         visaCountry: service.visaCountry,
        //         vendor: service.vendor,
        //         cost: service.cost,
        //         sale: service.sale,
        //         profit: service.profit,
        //         remarks: service.remarks,
        //         client: service.client,
        //         issueDate: new Date(service.issueDate)
        //             .toISOString()
        //             .split("T")[0],
        //         visaType: service.visaType,
        //         country_list: [],
        //         visa_type_list: [],
        //     },
        // ],
        details: [
            {
                passportNo: service.passportNo,
                mobileNo: service.mobileNo,
                paxType: service.paxType,
                paxTypeName: service.paxTypeName,
                // passportExpiryDate: new Date(service.passportExpiryDate)
                //     .toISOString()
                //     .split("T")[0],
                passportType: service.passportType,
                customerName: service.customerName,
                visaCountry: service.visaCountry,
                vendor: service.vendor,
                cost: service.cost,
                sale: service.sale,
                profit: service.profit,
                remarks: service.remarks,
                client: service.client,
                issueDate: new Date(service.issueDate)
                    .toISOString()
                    .split("T")[0],
                visaType: service.visaType,
                country_list: [],
                visa_type_list: [],
                // New fields from the second block
                travel_date: service.travel_date,

                sector: service.sector,
                ticket_no: service.ticket_no,
                airlines: service.airlines,
                cabin: service.cabin,

                addedBy: "5",
                final_cost: service.final_cost,
                gross_profit: service.gross_profit,
            },
        ],
        paymentMethod: service.invoice.payment_method,
        bankName: service.invoice.method_name,
        transactionId: service.invoice.transaction_id,
        paidAmount: service.invoice.paid,
        totalSale: service.invoice.total,
        totalDue: service.invoice.due,
        assigned_to: service.assigned_to,
        invoice_id: service.invoice_id,
    });
    console.log("Service object:", service.vendor);

    const [filteredVendors, setFilteredVendors] = useState([]);
    const airlines = [
        "Novoair",
        "Thai Airways",
        "Singapore Airlines",
        "Indigo",
        "US Bangla Air Astra",
        "Turkish Airlines",
        "Singapore Airlines",
        "Air India",
        "China Southern",
        "Malaysia Airlines",
        "Qatar Airways",
        "Biman Bangladesh",
        "Cathay Pacific",
        "China Southern",
    ];
    const cabin = ["Business", "Economy", "Premium Economy"];

    console.log("data inputt", data);
    const submit = async (e) => {
        e.preventDefault();
        patch(route("service.update", { id: service.id }));
    };

    const tableRowHandler = (purpose, index = "") => {
        if (purpose === "add") {
            const tempObj = {
                passportNo: "",
                mobileNo: "",
                paxType: "",
                // passportExpiryDate: "",
                passportType: "",
                customerName: "",
                visaCountry: "",
                vendor: "",
                cost: "",
                sale: "",
                clientSale: "",
                vendorPay: "",
                profit: "",
                remarks: "",
                country_list: [],
                visa_type_list: [],
            };

            setData("details", [...data.details, tempObj]);
        } else if (purpose === "remove") {
            const updatedDetails = [...data.details];
            updatedDetails.splice(index, 1);
            setData("details", updatedDetails);
        }
    };

    const generateCountry = (index) => {
        const updatedDetails = [...data.details];
        const countries = visa_prices.filter(
            (item) => item.vendor === parseInt(data.details[index].vendor)
        );

        const uniqueObjects = [
            ...countries
                .reduce((map, obj) => map.set(obj.country, obj), new Map())
                .values(),
        ];

        updatedDetails[index].country_list = uniqueObjects;
        // updatedDetails[index].visaCountry = "";
        // updatedDetails[index].visaType = "";
        setData("details", updatedDetails);
        generateVisaType(index);
    };
    console.log("data.details", data.details);
    const generateVisaType = (index) => {
        const updatedDetails = [...data.details];
        const visa_types = visa_prices.filter(
            (item) =>
                item.vendor === parseInt(data.details[index].vendor) &&
                item.country === data.details[index].visaCountry
        );
        updatedDetails[index].visa_type_list = visa_types;
        // updatedDetails[index].visaType = "";
        setData("details", updatedDetails);
        calculate_pricing(index);
    };

    const calculate_pricing = (index) => {
        const updatedDetails = [...data.details];
        const pricing = visa_prices.filter(
            (item) =>
                item.vendor === parseInt(data.details[index].vendor) &&
                item.country === data.details[index].visaCountry &&
                item.type === data.details[index].visaType
        );
        if (pricing.length === 0) {
            updatedDetails[index].cost = 0;
            updatedDetails[index].sale = 0;
            updatedDetails[index].profit = 0;
        } else {
            updatedDetails[index].cost = pricing[0].cost;
            updatedDetails[index].sale = pricing[0].sale;
            updatedDetails[index].profit = pricing[0].sale - pricing[0].cost;
        }
        setData("details", updatedDetails);
    };

    useEffect(() => {
        if (data.service === "Visa") {
            const filteredVendors = vendors.filter(
                (vendor) => vendor.category === data.service
            );
            setFilteredVendors(filteredVendors);
        }
        if (type === "show") {
            disableAllFields();
        }

        generateCountry(0);
        generateVisaType(0);
    }, []);

    const disableAllFields = () => {
        const inputFields = document.querySelectorAll(
            "input, textarea, select"
        );
        inputFields.forEach((field) => {
            field.disabled = true;
        });
    };

    useEffect(() => {
        const filteredVendors = vendors.filter(
            (vendor) => vendor.category === data.service
        );
        setFilteredVendors(filteredVendors);
    }, [data.service]);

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
                    <Link
                        href={route("service.index")}
                        className="bg-blue-500 mr-5 text-xs font-bold text-white uppercase px-2 h-9 w-32 rounded-md flex items-center justify-center mb-5"
                    >
                        Back
                    </Link>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900 overflow-y-auto h-77vh">
                            <h2 className="mb-5">
                                {type === "show" ? "View" : "Edit"} service
                            </h2>
                            <form onSubmit={submit}>
                                <div className="flex space-x-4">
                                    <div className="w-full">
                                        <InputLabel
                                            htmlFor="service"
                                            value="Service type"
                                        />
                                        <select
                                            id="service"
                                            name="service"
                                            className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                            value={data.service}
                                            required
                                            disabled
                                            onChange={(e) =>
                                                setData(
                                                    "service",
                                                    e.target.value
                                                )
                                            }
                                        >
                                            <option value="">Select</option>
                                            <option value="Visa">Visa</option>
                                            <option value="Flight">
                                                Flight
                                            </option>
                                        </select>
                                        <InputError
                                            message={errors.service}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>
                                {/* {type === "edit" &&
                                    service.status === "PENDING" && (
                                        <div className="flex items-center justify-end mt-5">
                                            <div
                                                className="rounded-full bg-green-500 p-2"
                                                onClick={() =>
                                                    tableRowHandler("add")
                                                }
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    className="h-5 w-5 text-white cursor-pointer"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="2"
                                                        d="M12 4v16m8-8H4"
                                                    />
                                                </svg>
                                            </div>
                                        </div>
                                    )} */}

                                <div
                                    className={`overflow-x-auto ${type === "show" ? "mt-4" : "mt-4"
                                        }`}
                                >
                                    {data.service === "Visa" && (
                                        <table className="w-full bg-white border border-gray-300 table-auto">
                                            <thead>
                                                <tr>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        No
                                                    </th>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Issue Date
                                                    </th>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Client
                                                    </th>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Pax Type
                                                    </th>
                                                    {data.details.some(
                                                        (item) =>
                                                            item.paxType !==
                                                            "Regular"
                                                    ) && (
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Family/Group Name
                                                            </th>
                                                        )}
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Pax Name
                                                    </th>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Passport Type
                                                    </th>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Passport No
                                                    </th>
                                                    {/* <th className="py-2 px-4 border-b text-center">
                                                    Passport Expiry Date
                                                </th> */}
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Mobile No
                                                    </th>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Vendor
                                                    </th>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Visa Country
                                                    </th>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Visa Type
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
                                                        Note
                                                    </th>
                                                    {/* <th className="py-2 px-4 border-b text-center">
                                                    Action
                                                </th> */}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {data.details.map(
                                                    (item, index) => (
                                                        <tr key={index}>
                                                            <td className="py-2 px-4 border-b text-center">
                                                                {index + 1}
                                                            </td>
                                                            <td className="py-2 px-4 border-b text-center">
                                                                <TextInput
                                                                    id={`issueDate_${index}`}
                                                                    type="date"
                                                                    name="issueDate"
                                                                    value={
                                                                        item.issueDate
                                                                    }
                                                                    className="mt-1 block w-100"
                                                                    autoComplete={`issueDate_${index}`}
                                                                    required
                                                                    onKeyDown={(
                                                                        e
                                                                    ) => {
                                                                        e.preventDefault();
                                                                    }}
                                                                    onChange={(
                                                                        e
                                                                    ) => {
                                                                        const updatedDetails =
                                                                            [
                                                                                ...data.details,
                                                                            ];
                                                                        updatedDetails[
                                                                            index
                                                                        ].issueDate =
                                                                            e.target.value;
                                                                        setData(
                                                                            "details",
                                                                            updatedDetails
                                                                        );
                                                                    }}
                                                                />
                                                                <InputError
                                                                    message={
                                                                        errors &&
                                                                            errors.details &&
                                                                            errors
                                                                                .details[
                                                                            index
                                                                            ]
                                                                            ? errors
                                                                                .details[
                                                                                index
                                                                            ]
                                                                                .issueDate
                                                                            : ""
                                                                    }
                                                                    className="mt-2"
                                                                />
                                                            </td>
                                                            <td className="py-2 px-4 border-b text-center">
                                                                <select
                                                                    id={`client_${index}`}
                                                                    name="client"
                                                                    className="mt-1 block w-100 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                                    value={
                                                                        item.client
                                                                    }
                                                                    required
                                                                    disabled={
                                                                        item.client ===
                                                                        271
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) => {
                                                                        const updatedDetails =
                                                                            [
                                                                                ...data.details,
                                                                            ];
                                                                        updatedDetails[
                                                                            index
                                                                        ].client =
                                                                            e.target.value;
                                                                        setData(
                                                                            "details",
                                                                            updatedDetails
                                                                        );
                                                                    }}
                                                                >
                                                                    <option value="">
                                                                        Select
                                                                    </option>
                                                                    {clients.map(
                                                                        (
                                                                            client
                                                                        ) => (
                                                                            <option
                                                                                key={
                                                                                    client.id
                                                                                }
                                                                                value={
                                                                                    client.id
                                                                                }
                                                                            >
                                                                                {
                                                                                    client.name
                                                                                }
                                                                            </option>
                                                                        )
                                                                    )}
                                                                </select>
                                                                <InputError
                                                                    message={
                                                                        errors &&
                                                                            errors.details &&
                                                                            errors
                                                                                .details[
                                                                            index
                                                                            ]
                                                                            ? errors
                                                                                .details[
                                                                                index
                                                                            ]
                                                                                .client
                                                                            : ""
                                                                    }
                                                                    className="mt-2"
                                                                />
                                                            </td>
                                                            <td className="py-2 px-4 border-b text-center">
                                                                <select
                                                                    id={`paxType${index}`}
                                                                    name="paxType"
                                                                    className="mt-1 block w-100 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                                    value={
                                                                        item.paxType
                                                                    }
                                                                    required
                                                                    onChange={(
                                                                        e
                                                                    ) => {
                                                                        const updatedDetails =
                                                                            [
                                                                                ...data.details,
                                                                            ];
                                                                        updatedDetails[
                                                                            index
                                                                        ].paxType =
                                                                            e.target.value;
                                                                        setData(
                                                                            "details",
                                                                            updatedDetails
                                                                        );
                                                                    }}
                                                                >
                                                                    <option value="">
                                                                        Select
                                                                    </option>
                                                                    <option value="Regular">
                                                                        Regular
                                                                    </option>
                                                                    <option value="Group">
                                                                        Group
                                                                    </option>
                                                                    <option value="Family">
                                                                        Family
                                                                    </option>
                                                                </select>
                                                                <InputError
                                                                    message={
                                                                        errors &&
                                                                            errors.details &&
                                                                            errors
                                                                                .details[
                                                                            index
                                                                            ]
                                                                            ? errors
                                                                                .details[
                                                                                index
                                                                            ]
                                                                                .paxType
                                                                            : ""
                                                                    }
                                                                    className="mt-2"
                                                                />
                                                            </td>
                                                            {item.paxType !==
                                                                "Regular" && (
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        <TextInput
                                                                            id={`paxTypeName${index}`}
                                                                            type="text"
                                                                            name="paxTypeName"
                                                                            value={
                                                                                item.paxTypeName
                                                                            }
                                                                            className="mt-1 block w-100"
                                                                            autoComplete={`paxTypeName${index}`}
                                                                            required
                                                                            onChange={(
                                                                                e
                                                                            ) => {
                                                                                const updatedDetails =
                                                                                    [
                                                                                        ...data.details,
                                                                                    ];
                                                                                updatedDetails[
                                                                                    index
                                                                                ].paxTypeName =
                                                                                    e.target.value;
                                                                                setData(
                                                                                    "details",
                                                                                    updatedDetails
                                                                                );
                                                                            }}
                                                                        />
                                                                        <InputError
                                                                            message={
                                                                                errors &&
                                                                                    errors.details &&
                                                                                    errors
                                                                                        .details[
                                                                                    index
                                                                                    ]
                                                                                    ? errors
                                                                                        .details[
                                                                                        index
                                                                                    ]
                                                                                        .paxTypeName
                                                                                    : ""
                                                                            }
                                                                            className="mt-2"
                                                                        />
                                                                    </td>
                                                                )}
                                                            <td className="py-2 px-4 border-b text-center">
                                                                <TextInput
                                                                    id={`customerName_${index}`}
                                                                    type="text"
                                                                    name="customerName"
                                                                    value={
                                                                        item.customerName
                                                                    }
                                                                    className="mt-1 block w-100"
                                                                    autoComplete={`customerName_${index}`}
                                                                    required
                                                                    onChange={(
                                                                        e
                                                                    ) => {
                                                                        const updatedDetails =
                                                                            [
                                                                                ...data.details,
                                                                            ];
                                                                        updatedDetails[
                                                                            index
                                                                        ].customerName =
                                                                            e.target.value;
                                                                        setData(
                                                                            "details",
                                                                            updatedDetails
                                                                        );
                                                                    }}
                                                                />
                                                                <InputError
                                                                    message={
                                                                        errors &&
                                                                            errors.details &&
                                                                            errors
                                                                                .details[
                                                                            index
                                                                            ]
                                                                            ? errors
                                                                                .details[
                                                                                index
                                                                            ]
                                                                                .customerName
                                                                            : ""
                                                                    }
                                                                    className="mt-2"
                                                                />
                                                            </td>
                                                            <td className="py-2 px-4 border-b text-center">
                                                                <select
                                                                    id={`passportType_${index}`}
                                                                    name="passportType"
                                                                    className="mt-1 block w-100 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                                    value={
                                                                        item.passportType
                                                                    }
                                                                    required
                                                                    onChange={(
                                                                        e
                                                                    ) => {
                                                                        const updatedDetails =
                                                                            [
                                                                                ...data.details,
                                                                            ];
                                                                        updatedDetails[
                                                                            index
                                                                        ].passportType =
                                                                            e.target.value;
                                                                        setData(
                                                                            "details",
                                                                            updatedDetails
                                                                        );
                                                                    }}
                                                                >
                                                                    <option value="">
                                                                        Select
                                                                    </option>
                                                                    <option value="Regular">
                                                                        Regular
                                                                    </option>
                                                                    <option value="Official">
                                                                        Official
                                                                    </option>
                                                                    <option value="Diplomatic">
                                                                        Diplomatic
                                                                    </option>
                                                                </select>
                                                                <InputError
                                                                    message={
                                                                        errors &&
                                                                            errors.details &&
                                                                            errors
                                                                                .details[
                                                                            index
                                                                            ]
                                                                            ? errors
                                                                                .details[
                                                                                index
                                                                            ]
                                                                                .passportType
                                                                            : ""
                                                                    }
                                                                    className="mt-2"
                                                                />
                                                            </td>
                                                            <td className="py-2 px-4 border-b text-center">
                                                                <TextInput
                                                                    id={`passportNo_${index}`}
                                                                    type="text"
                                                                    name="passportNo"
                                                                    value={
                                                                        item.passportNo
                                                                    }
                                                                    className="mt-1 block w-100"
                                                                    autoComplete={`passportNo_${index}`}
                                                                    required
                                                                    onChange={(
                                                                        e
                                                                    ) => {
                                                                        const updatedDetails =
                                                                            [
                                                                                ...data.details,
                                                                            ];
                                                                        updatedDetails[
                                                                            index
                                                                        ].passportNo =
                                                                            e.target.value;
                                                                        setData(
                                                                            "details",
                                                                            updatedDetails
                                                                        );
                                                                    }}
                                                                />
                                                                <InputError
                                                                    message={
                                                                        errors &&
                                                                            errors.details &&
                                                                            errors
                                                                                .details[
                                                                            index
                                                                            ]
                                                                            ? errors
                                                                                .details[
                                                                                index
                                                                            ]
                                                                                .passportNo
                                                                            : ""
                                                                    }
                                                                    className="mt-2"
                                                                />
                                                            </td>
                                                            <td className="py-2 px-4 border-b text-center">
                                                                <TextInput
                                                                    id={`mobileNo_${index}`}
                                                                    type="number"
                                                                    name="mobileNo"
                                                                    value={
                                                                        item.mobileNo
                                                                    }
                                                                    className="mt-1 block w-100"
                                                                    autoComplete={`mobileNo_${index}`}
                                                                    required
                                                                    onChange={(
                                                                        e
                                                                    ) => {
                                                                        const updatedDetails =
                                                                            [
                                                                                ...data.details,
                                                                            ];
                                                                        updatedDetails[
                                                                            index
                                                                        ].mobileNo =
                                                                            e.target.value;
                                                                        setData(
                                                                            "details",
                                                                            updatedDetails
                                                                        );
                                                                    }}
                                                                />
                                                                <InputError
                                                                    message={
                                                                        errors &&
                                                                            errors.details &&
                                                                            errors
                                                                                .details[
                                                                            index
                                                                            ]
                                                                            ? errors
                                                                                .details[
                                                                                index
                                                                            ]
                                                                                .mobileNo
                                                                            : ""
                                                                    }
                                                                    className="mt-2"
                                                                />
                                                            </td>
                                                            {/* <td className="py-2 px-4 border-b text-center">
                                                        <TextInput
                                                            id={`passportExpiryDate_${index}`}
                                                            type="date"
                                                            name="passportExpiryDate"
                                                            value={
                                                                item.passportExpiryDate
                                                            }
                                                            className="mt-1 block w-100"
                                                            autoComplete={`passportExpiryDate_${index}`}
                                                            required
                                                            onChange={(e) => {
                                                                const updatedDetails =
                                                                    [
                                                                        ...data.details,
                                                                    ];
                                                                updatedDetails[
                                                                    index
                                                                ].passportExpiryDate =
                                                                    e.target.value;
                                                                setData(
                                                                    "details",
                                                                    updatedDetails
                                                                );
                                                            }}
                                                        />
                                                        <InputError
                                                            message={
                                                                errors &&
                                                                errors.details &&
                                                                errors.details[
                                                                    index
                                                                ]
                                                                    ? errors
                                                                          .details[
                                                                          index
                                                                      ]
                                                                          .passportExpiryDate
                                                                    : ""
                                                            }
                                                            className="mt-2"
                                                        />
                                                    </td> */}
                                                            <td className="py-2 px-4 border-b text-center">
                                                                <select
                                                                    id={`vendor_${index}`}
                                                                    name="vendor"
                                                                    className="mt-1 block w-100 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                                    value={
                                                                        item.vendor
                                                                    }
                                                                    required
                                                                    disabled={
                                                                        item.client ===
                                                                        271
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) => {
                                                                        const updatedDetails =
                                                                            [
                                                                                ...data.details,
                                                                            ];
                                                                        updatedDetails[
                                                                            index
                                                                        ].vendor =
                                                                            e.target.value;
                                                                        setData(
                                                                            "details",
                                                                            updatedDetails
                                                                        );
                                                                        generateCountry(
                                                                            index
                                                                        );
                                                                    }}
                                                                >
                                                                    <option value="">
                                                                        Select
                                                                    </option>
                                                                    {filteredVendors.map(
                                                                        (
                                                                            vendor
                                                                        ) => (
                                                                            <option
                                                                                key={
                                                                                    vendor.id
                                                                                }
                                                                                value={
                                                                                    vendor.id
                                                                                }
                                                                            >
                                                                                {
                                                                                    vendor.name
                                                                                }
                                                                            </option>
                                                                        )
                                                                    )}
                                                                </select>
                                                                <InputError
                                                                    message={
                                                                        errors &&
                                                                            errors.details &&
                                                                            errors
                                                                                .details[
                                                                            index
                                                                            ]
                                                                            ? errors
                                                                                .details[
                                                                                index
                                                                            ]
                                                                                .vendor
                                                                            : ""
                                                                    }
                                                                    className="mt-2"
                                                                />
                                                            </td>
                                                            <td className="py-2 px-4 border-b text-center">
                                                                <select
                                                                    id={`visaCountry_${index}`}
                                                                    name="visaCountry"
                                                                    className="mt-1 block w-100 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                                    value={
                                                                        item.visaCountry
                                                                    }
                                                                    required
                                                                    disabled={
                                                                        item.client ===
                                                                        271
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) => {
                                                                        const updatedDetails =
                                                                            [
                                                                                ...data.details,
                                                                            ];
                                                                        updatedDetails[
                                                                            index
                                                                        ].visaCountry =
                                                                            e.target.value;
                                                                        setData(
                                                                            "details",
                                                                            updatedDetails
                                                                        );
                                                                        generateVisaType(
                                                                            index
                                                                        );
                                                                    }}
                                                                >
                                                                    <option value="">
                                                                        Select
                                                                    </option>
                                                                    {item.country_list.map(
                                                                        (
                                                                            country,
                                                                            index
                                                                        ) => (
                                                                            <option
                                                                                key={
                                                                                    index
                                                                                }
                                                                                value={
                                                                                    country.country
                                                                                }
                                                                            >
                                                                                {
                                                                                    country.country
                                                                                }
                                                                            </option>
                                                                        )
                                                                    )}
                                                                </select>
                                                                <InputError
                                                                    message={
                                                                        errors &&
                                                                            errors.details &&
                                                                            errors
                                                                                .details[
                                                                            index
                                                                            ]
                                                                            ? errors
                                                                                .details[
                                                                                index
                                                                            ]
                                                                                .visaCountry
                                                                            : ""
                                                                    }
                                                                    className="mt-2"
                                                                />
                                                            </td>
                                                            <td className="py-2 px-4 border-b text-center">
                                                                <select
                                                                    id={`visaType_${index}`}
                                                                    name="visaType"
                                                                    className="mt-1 block w-100 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                                    value={
                                                                        item.visaType
                                                                    }
                                                                    required
                                                                    disabled={
                                                                        item.client ===
                                                                        271
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) => {
                                                                        const updatedDetails =
                                                                            [
                                                                                ...data.details,
                                                                            ];
                                                                        updatedDetails[
                                                                            index
                                                                        ].visaType =
                                                                            e.target.value;
                                                                        setData(
                                                                            "details",
                                                                            updatedDetails
                                                                        );
                                                                        calculate_pricing(
                                                                            index
                                                                        );
                                                                    }}
                                                                >
                                                                    <option value="">
                                                                        Select
                                                                    </option>
                                                                    {item.visa_type_list.map(
                                                                        (
                                                                            item,
                                                                            index
                                                                        ) => (
                                                                            <option
                                                                                key={
                                                                                    index
                                                                                }
                                                                                value={
                                                                                    item.type
                                                                                }
                                                                            >
                                                                                {
                                                                                    item.type
                                                                                }
                                                                            </option>
                                                                        )
                                                                    )}
                                                                </select>
                                                                <InputError
                                                                    message={
                                                                        errors &&
                                                                            errors.details &&
                                                                            errors
                                                                                .details[
                                                                            index
                                                                            ]
                                                                            ? errors
                                                                                .details[
                                                                                index
                                                                            ]
                                                                                .visaType
                                                                            : ""
                                                                    }
                                                                    className="mt-2"
                                                                />
                                                            </td>
                                                            <td className="py-2 px-4 border-b text-center">
                                                                <TextInput
                                                                    id={`cost_${index}`}
                                                                    type="number"
                                                                    name="cost"
                                                                    value={
                                                                        item.cost
                                                                    }
                                                                    className="mt-1 block w-100"
                                                                    autoComplete={`cost_${index}`}
                                                                    required
                                                                    disabled={
                                                                        auth
                                                                            .user
                                                                            .role ===
                                                                            "USER" ||
                                                                            auth
                                                                                .user
                                                                                .role ===
                                                                            "ACCOUNTANT"
                                                                            ? true
                                                                            : false
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) => {
                                                                        const cost =
                                                                            parseFloat(
                                                                                e
                                                                                    .target
                                                                                    .value
                                                                            );
                                                                        const sale =
                                                                            parseFloat(
                                                                                data
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .sale
                                                                            ) ||
                                                                            0;
                                                                        const updatedDetails =
                                                                            [
                                                                                ...data.details,
                                                                            ];
                                                                        updatedDetails[
                                                                            index
                                                                        ] = {
                                                                            ...updatedDetails[
                                                                            index
                                                                            ],
                                                                            cost,
                                                                            sale,
                                                                            profit:
                                                                                sale - cost,
                                                                        };
                                                                        setData(
                                                                            "details",
                                                                            updatedDetails
                                                                        );
                                                                    }}
                                                                />
                                                                <InputError
                                                                    message={
                                                                        errors &&
                                                                            errors.details &&
                                                                            errors
                                                                                .details[
                                                                            index
                                                                            ]
                                                                            ? errors
                                                                                .details[
                                                                                index
                                                                            ]
                                                                                .cost
                                                                            : ""
                                                                    }
                                                                    className="mt-2"
                                                                />
                                                            </td>
                                                            <td className="py-2 px-4 border-b text-center">
                                                                <TextInput
                                                                    id={`sale_${index}`}
                                                                    type="number"
                                                                    name="sale"
                                                                    value={
                                                                        item.sale
                                                                    }
                                                                    className="mt-1 block w-100"
                                                                    autoComplete={`sale_${index}`}
                                                                    required
                                                                    disabled={
                                                                        auth
                                                                            .user
                                                                            .role ===
                                                                            "USER" ||
                                                                            auth
                                                                                .user
                                                                                .role ===
                                                                            "ACCOUNTANT"
                                                                            ? true
                                                                            : false
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) => {
                                                                        const sale =
                                                                            parseFloat(
                                                                                e
                                                                                    .target
                                                                                    .value
                                                                            );
                                                                        const cost =
                                                                            parseFloat(
                                                                                data
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .cost
                                                                            ) ||
                                                                            0;
                                                                        const updatedDetails =
                                                                            [
                                                                                ...data.details,
                                                                            ];
                                                                        updatedDetails[
                                                                            index
                                                                        ] = {
                                                                            ...updatedDetails[
                                                                            index
                                                                            ],
                                                                            cost,
                                                                            sale,
                                                                            profit:
                                                                                sale - cost,
                                                                        };
                                                                        setData(
                                                                            "details",
                                                                            updatedDetails
                                                                        );
                                                                    }}
                                                                />
                                                                <InputError
                                                                    message={
                                                                        errors &&
                                                                            errors.details &&
                                                                            errors
                                                                                .details[
                                                                            index
                                                                            ]
                                                                            ? errors
                                                                                .details[
                                                                                index
                                                                            ]
                                                                                .sale
                                                                            : ""
                                                                    }
                                                                    className="mt-2"
                                                                />
                                                            </td>
                                                            <td className="py-2 px-4 border-b text-center">
                                                                <TextInput
                                                                    id={`profit_${index}`}
                                                                    type="number"
                                                                    name="profit"
                                                                    value={
                                                                        item.profit
                                                                    }
                                                                    className="mt-1 block w-100"
                                                                    autoComplete={`profit_${index}`}
                                                                    required
                                                                    disabled={
                                                                        auth
                                                                            .user
                                                                            .role ===
                                                                            "USER" ||
                                                                            auth
                                                                                .user
                                                                                .role ===
                                                                            "ACCOUNTANT"
                                                                            ? true
                                                                            : false
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) => {
                                                                        const updatedDetails =
                                                                            [
                                                                                ...data.details,
                                                                            ];
                                                                        updatedDetails[
                                                                            index
                                                                        ].profit =
                                                                            e.target.value;
                                                                        setData(
                                                                            "details",
                                                                            updatedDetails
                                                                        );
                                                                    }}
                                                                />
                                                                <InputError
                                                                    message={
                                                                        errors &&
                                                                            errors.details &&
                                                                            errors
                                                                                .details[
                                                                            index
                                                                            ]
                                                                            ? errors
                                                                                .details[
                                                                                index
                                                                            ]
                                                                                .profit
                                                                            : ""
                                                                    }
                                                                    className="mt-2"
                                                                />
                                                            </td>
                                                            <td className="py-2 px-4 border-b text-center">
                                                                <TextInput
                                                                    id={`remarks_${index}`}
                                                                    type="text"
                                                                    name="remarks"
                                                                    value={
                                                                        item.remarks
                                                                    }
                                                                    className="mt-1 block w-100"
                                                                    autoComplete={`remarks_${index}`}
                                                                    // required
                                                                    onChange={(
                                                                        e
                                                                    ) => {
                                                                        const updatedDetails =
                                                                            [
                                                                                ...data.details,
                                                                            ];
                                                                        updatedDetails[
                                                                            index
                                                                        ].remarks =
                                                                            e.target.value;
                                                                        setData(
                                                                            "details",
                                                                            updatedDetails
                                                                        );
                                                                    }}
                                                                />
                                                                <InputError
                                                                    message={
                                                                        errors &&
                                                                            errors.details &&
                                                                            errors
                                                                                .details[
                                                                            index
                                                                            ]
                                                                            ? errors
                                                                                .details[
                                                                                index
                                                                            ]
                                                                                .remarks
                                                                            : ""
                                                                    }
                                                                    className="mt-2"
                                                                />
                                                            </td>

                                                            {/* {type === "edit" &&
                                                        service.status ===
                                                            "PENDING" && (
                                                            <td className="py-2 px-6 border-b text-center">
                                                                <div
                                                                    className="rounded-full bg-red-500 p-2"
                                                                    onClick={() =>
                                                                        tableRowHandler(
                                                                            "remove",
                                                                            index
                                                                        )
                                                                    }
                                                                >
                                                                    <svg
                                                                        xmlns="http://www.w3.org/2000/svg"
                                                                        fill="none"
                                                                        viewBox="0 0 24 24"
                                                                        stroke="currentColor"
                                                                        className="h-5 w-5 text-white cursor-pointer"
                                                                    >
                                                                        <path
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                            strokeWidth="2"
                                                                            d="M20 12H4"
                                                                        />
                                                                    </svg>
                                                                </div>
                                                            </td>
                                                        )} */}
                                                        </tr>
                                                    )
                                                )}
                                            </tbody>
                                        </table>
                                    )}
                                    {data.service === "Flight" && (
                                        <div>
                                            <table className="w-full bg-white border border-gray-300 table-auto">
                                                <thead>
                                                    <tr>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            No
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Issue Date
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Client
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Travel Date
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Sector
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Pax Name
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Ticket No
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Airlines
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Cabin
                                                        </th>

                                                        {/* <th className="py-2 px-4 border-b text-center">
                                                    Passport Expiry Date
                                                </th> */}
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Vendor
                                                        </th>

                                                        <th className="py-2 px-4 border-b text-center">
                                                            Cost
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Final Cost
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Net Profit
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Gross Profit
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Sale Price
                                                        </th>
                                                        {/* <th className="py-2 px-4 border-b text-center">
                                                    Action
                                                </th> */}
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Note
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {data.details.map(
                                                        (item, index) => (
                                                            <tr key={index}>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {index + 1}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <TextInput
                                                                        id={`issueDate_${index}`}
                                                                        type="date"
                                                                        name="issueDate"
                                                                        value={
                                                                            item.issueDate
                                                                        }
                                                                        className="mt-1 block w-100"
                                                                        autoComplete={`issueDate_${index}`}
                                                                        required
                                                                        onKeyDown={(
                                                                            e
                                                                        ) => {
                                                                            e.preventDefault();
                                                                        }}
                                                                        onChange={(
                                                                            e
                                                                        ) => {
                                                                            const updatedDetails =
                                                                                [
                                                                                    ...data.details,
                                                                                ];
                                                                            updatedDetails[
                                                                                index
                                                                            ].issueDate =
                                                                                e.target.value;
                                                                            setData(
                                                                                "details",
                                                                                updatedDetails
                                                                            );
                                                                        }}
                                                                    />
                                                                    <InputError
                                                                        message={
                                                                            errors &&
                                                                                errors.details &&
                                                                                errors
                                                                                    .details[
                                                                                index
                                                                                ]
                                                                                ? errors
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .issueDate
                                                                                : ""
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <select
                                                                        id={`client_${index}`}
                                                                        name="client"
                                                                        className="mt-1 block w-100 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                                        value={
                                                                            item.client
                                                                        }
                                                                        required
                                                                        onChange={(
                                                                            e
                                                                        ) => {
                                                                            const updatedDetails =
                                                                                [
                                                                                    ...data.details,
                                                                                ];
                                                                            updatedDetails[
                                                                                index
                                                                            ].client =
                                                                                e.target.value;
                                                                            setData(
                                                                                "details",
                                                                                updatedDetails
                                                                            );
                                                                        }}
                                                                    >
                                                                        <option value="">
                                                                            Select
                                                                        </option>
                                                                        {clients.map(
                                                                            (
                                                                                client
                                                                            ) => (
                                                                                <option
                                                                                    key={
                                                                                        client.id
                                                                                    }
                                                                                    value={
                                                                                        client.id
                                                                                    }
                                                                                >
                                                                                    {
                                                                                        client.name
                                                                                    }
                                                                                </option>
                                                                            )
                                                                        )}
                                                                    </select>
                                                                    <InputError
                                                                        message={
                                                                            errors &&
                                                                                errors.details &&
                                                                                errors
                                                                                    .details[
                                                                                index
                                                                                ]
                                                                                ? errors
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .client
                                                                                : ""
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <TextInput
                                                                        id={`travel_date_${index}`}
                                                                        type="date"
                                                                        name="travel_date"
                                                                        value={
                                                                            item.travel_date
                                                                        }
                                                                        className="mt-1 block w-100"
                                                                        autoComplete={`travel_date_${index}`}
                                                                        required
                                                                        onKeyDown={(
                                                                            e
                                                                        ) => {
                                                                            e.preventDefault();
                                                                        }}
                                                                        onChange={(
                                                                            e
                                                                        ) => {
                                                                            const updatedDetails =
                                                                                [
                                                                                    ...data.details,
                                                                                ];
                                                                            updatedDetails[
                                                                                index
                                                                            ].travel_date =
                                                                                e.target.value;
                                                                            setData(
                                                                                "details",
                                                                                updatedDetails
                                                                            );
                                                                        }}
                                                                    />
                                                                    <InputError
                                                                        message={
                                                                            errors &&
                                                                                errors.details &&
                                                                                errors
                                                                                    .details[
                                                                                index
                                                                                ]
                                                                                ? errors
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .travel_date
                                                                                : ""
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </td>

                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <TextInput
                                                                        id={`sector_${index}`}
                                                                        type="text"
                                                                        name="sector"
                                                                        value={
                                                                            item.sector
                                                                        }
                                                                        className="mt-1 block w-100"
                                                                        autoComplete={`sector_${index}`}
                                                                        required
                                                                        onChange={(
                                                                            e
                                                                        ) => {
                                                                            const updatedDetails =
                                                                                [
                                                                                    ...data.details,
                                                                                ];
                                                                            updatedDetails[
                                                                                index
                                                                            ].sector =
                                                                                e.target.value;
                                                                            setData(
                                                                                "details",
                                                                                updatedDetails
                                                                            );
                                                                        }}
                                                                    />
                                                                    <InputError
                                                                        message={
                                                                            errors &&
                                                                                errors.details &&
                                                                                errors
                                                                                    .details[
                                                                                index
                                                                                ]
                                                                                ? errors
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .sector
                                                                                : ""
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <TextInput
                                                                        id={`customerName_${index}`}
                                                                        type="text"
                                                                        name="customerName"
                                                                        value={
                                                                            item.customerName
                                                                        }
                                                                        className="mt-1 block w-100"
                                                                        autoComplete={`customerName_${index}`}
                                                                        required
                                                                        onChange={(
                                                                            e
                                                                        ) => {
                                                                            const updatedDetails =
                                                                                [
                                                                                    ...data.details,
                                                                                ];
                                                                            updatedDetails[
                                                                                index
                                                                            ].customerName =
                                                                                e.target.value;
                                                                            setData(
                                                                                "details",
                                                                                updatedDetails
                                                                            );
                                                                        }}
                                                                    />
                                                                    <InputError
                                                                        message={
                                                                            errors &&
                                                                                errors.details &&
                                                                                errors
                                                                                    .details[
                                                                                index
                                                                                ]
                                                                                ? errors
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .customerName
                                                                                : ""
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <TextInput
                                                                        id={`ticket_no_${index}`}
                                                                        type="text"
                                                                        name="ticket_no"
                                                                        value={
                                                                            item.ticket_no
                                                                        }
                                                                        className="mt-1 block w-100"
                                                                        autoComplete={`ticket_no_${index}`}
                                                                        required
                                                                        onChange={(
                                                                            e
                                                                        ) => {
                                                                            const updatedDetails =
                                                                                [
                                                                                    ...data.details,
                                                                                ];
                                                                            updatedDetails[
                                                                                index
                                                                            ].ticket_no =
                                                                                e.target.value;
                                                                            setData(
                                                                                "details",
                                                                                updatedDetails
                                                                            );
                                                                        }}
                                                                    />
                                                                    <InputError
                                                                        message={
                                                                            errors &&
                                                                                errors.details &&
                                                                                errors
                                                                                    .details[
                                                                                index
                                                                                ]
                                                                                ? errors
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .ticket_no
                                                                                : ""
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </td>

                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <select
                                                                        id={`airlines_${index}`}
                                                                        name="airlines"
                                                                        className="mt-1 block w-100 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                                        value={
                                                                            item.airlines
                                                                        }
                                                                        required
                                                                        onChange={(
                                                                            e
                                                                        ) => {
                                                                            const updatedDetails =
                                                                                [
                                                                                    ...data.details,
                                                                                ];
                                                                            updatedDetails[
                                                                                index
                                                                            ].airlines =
                                                                                e.target.value;
                                                                            setData(
                                                                                "details",
                                                                                updatedDetails
                                                                            );
                                                                            generateCountry(
                                                                                index
                                                                            );
                                                                        }}
                                                                    >
                                                                        <option value="">
                                                                            Select
                                                                        </option>
                                                                        {airlines.map(
                                                                            (
                                                                                airline,
                                                                                i
                                                                            ) => (
                                                                                <option
                                                                                    key={
                                                                                        i
                                                                                    }
                                                                                    value={
                                                                                        airline
                                                                                    }
                                                                                >
                                                                                    {
                                                                                        airline
                                                                                    }
                                                                                </option>
                                                                            )
                                                                        )}
                                                                    </select>
                                                                    <InputError
                                                                        message={
                                                                            errors &&
                                                                                errors.details &&
                                                                                errors
                                                                                    .details[
                                                                                index
                                                                                ]
                                                                                ? errors
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .airlines
                                                                                : ""
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <select
                                                                        id={`cabin_${index}`}
                                                                        name="cabin"
                                                                        className="mt-1 block w-100 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                                        value={
                                                                            item.cabin
                                                                        }
                                                                        required
                                                                        onChange={(
                                                                            e
                                                                        ) => {
                                                                            const updatedDetails =
                                                                                [
                                                                                    ...data.details,
                                                                                ];
                                                                            updatedDetails[
                                                                                index
                                                                            ].cabin =
                                                                                e.target.value;
                                                                            setData(
                                                                                "details",
                                                                                updatedDetails
                                                                            );
                                                                            generateCountry(
                                                                                index
                                                                            );
                                                                        }}
                                                                    >
                                                                        <option value="">
                                                                            Select
                                                                        </option>
                                                                        {cabin.map(
                                                                            (
                                                                                airline,
                                                                                i
                                                                            ) => (
                                                                                <option
                                                                                    key={
                                                                                        i
                                                                                    }
                                                                                    value={
                                                                                        airline
                                                                                    }
                                                                                >
                                                                                    {
                                                                                        airline
                                                                                    }
                                                                                </option>
                                                                            )
                                                                        )}
                                                                    </select>
                                                                    <InputError
                                                                        message={
                                                                            errors &&
                                                                                errors.details &&
                                                                                errors
                                                                                    .details[
                                                                                index
                                                                                ]
                                                                                ? errors
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .vendor
                                                                                : ""
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <select
                                                                        id={`vendor_${index}`}
                                                                        name="vendor"
                                                                        className="mt-1 block w-100 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                                        value={
                                                                            item.vendor
                                                                        }
                                                                        required
                                                                        onChange={(
                                                                            e
                                                                        ) => {
                                                                            const updatedDetails =
                                                                                [
                                                                                    ...data.details,
                                                                                ];
                                                                            updatedDetails[
                                                                                index
                                                                            ].vendor =
                                                                                e.target.value;
                                                                            setData(
                                                                                "details",
                                                                                updatedDetails
                                                                            );
                                                                            generateCountry(
                                                                                index
                                                                            );
                                                                        }}
                                                                    >
                                                                        <option value="">
                                                                            Select
                                                                        </option>
                                                                        {vendors.map(
                                                                            (
                                                                                vendor
                                                                            ) => (
                                                                                <option
                                                                                    key={
                                                                                        vendor.id
                                                                                    }
                                                                                    value={
                                                                                        vendor.id
                                                                                    }
                                                                                >
                                                                                    {
                                                                                        vendor.name
                                                                                    }
                                                                                </option>
                                                                            )
                                                                        )}
                                                                    </select>
                                                                    <InputError
                                                                        message={
                                                                            errors &&
                                                                                errors.details &&
                                                                                errors
                                                                                    .details[
                                                                                index
                                                                                ]
                                                                                ? errors
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .vendor
                                                                                : ""
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </td>

                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <TextInput
                                                                        id={`cost_${index}`}
                                                                        type="number"
                                                                        name="cost"
                                                                        value={
                                                                            service.cost
                                                                        }
                                                                        className="mt-1 block w-100"
                                                                        autoComplete={`cost_${index}`}
                                                                        required
                                                                        disabled={
                                                                            auth
                                                                                .user
                                                                                .role ===
                                                                                "USER" ||
                                                                                auth
                                                                                    .user
                                                                                    .role ===
                                                                                "ACCOUNTANT"
                                                                                ? true
                                                                                : false
                                                                        }
                                                                        onChange={(
                                                                            e
                                                                        ) => {
                                                                            const cost =
                                                                                parseFloat(
                                                                                    e
                                                                                        .target
                                                                                        .value
                                                                                );
                                                                            const sale =
                                                                                parseFloat(
                                                                                    data
                                                                                        .details[
                                                                                        index
                                                                                    ]
                                                                                        .sale
                                                                                ) ||
                                                                                0;
                                                                            const updatedDetails =
                                                                                [
                                                                                    ...data.details,
                                                                                ];
                                                                            updatedDetails[
                                                                                index
                                                                            ] =
                                                                            {
                                                                                ...updatedDetails[
                                                                                index
                                                                                ],
                                                                                cost,
                                                                                sale,
                                                                                profit:
                                                                                    cost -
                                                                                    sale,
                                                                            };
                                                                            setData(
                                                                                "details",
                                                                                updatedDetails
                                                                            );
                                                                        }}
                                                                    />
                                                                    <InputError
                                                                        message={
                                                                            errors &&
                                                                                errors.details &&
                                                                                errors
                                                                                    .details[
                                                                                index
                                                                                ]
                                                                                ? errors
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .cost
                                                                                : ""
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <TextInput
                                                                        id={`final_cost_${index}`}
                                                                        type="number"
                                                                        name="final_cost"
                                                                        value={
                                                                            item.final_cost
                                                                        }
                                                                        className="mt-1 block w-100"
                                                                        autoComplete={`final_cost_${index}`}
                                                                        required
                                                                        disabled={
                                                                            auth
                                                                                .user
                                                                                .role ===
                                                                                "USER" ||
                                                                                auth
                                                                                    .user
                                                                                    .role ===
                                                                                "ACCOUNTANT"
                                                                                ? true
                                                                                : false
                                                                        }
                                                                        onChange={(
                                                                            e
                                                                        ) => {
                                                                            const final_cost =
                                                                                parseFloat(
                                                                                    e
                                                                                        .target
                                                                                        .value
                                                                                );
                                                                            const sale =
                                                                                parseFloat(
                                                                                    data
                                                                                        .details[
                                                                                        index
                                                                                    ]
                                                                                        .sale
                                                                                ) ||
                                                                                0;
                                                                            const updatedDetails =
                                                                                [
                                                                                    ...data.details,
                                                                                ];
                                                                            updatedDetails[
                                                                                index
                                                                            ] =
                                                                            {
                                                                                ...updatedDetails[
                                                                                index
                                                                                ],
                                                                                final_cost,
                                                                                sale,
                                                                                profit:
                                                                                    final_cost -
                                                                                    sale,
                                                                            };
                                                                            setData(
                                                                                "details",
                                                                                updatedDetails
                                                                            );
                                                                        }}
                                                                    />
                                                                    <InputError
                                                                        message={
                                                                            errors &&
                                                                                errors.details &&
                                                                                errors
                                                                                    .details[
                                                                                index
                                                                                ]
                                                                                ? errors
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .cost
                                                                                : ""
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <TextInput
                                                                        id={`profit_${index}`}
                                                                        type="number"
                                                                        name="profit"
                                                                        value={
                                                                            service.profit
                                                                        }
                                                                        className="mt-1 block w-100"
                                                                        autoComplete={`profit_${index}`}
                                                                        required
                                                                        disabled={
                                                                            auth
                                                                                .user
                                                                                .role ===
                                                                                "USER" ||
                                                                                auth
                                                                                    .user
                                                                                    .role ===
                                                                                "ACCOUNTANT"
                                                                                ? true
                                                                                : false
                                                                        }
                                                                        onChange={(
                                                                            e
                                                                        ) => {
                                                                            const updatedDetails =
                                                                                [
                                                                                    ...data.details,
                                                                                ];
                                                                            updatedDetails[
                                                                                index
                                                                            ].profit =
                                                                                e.target.value;
                                                                            setData(
                                                                                "details",
                                                                                updatedDetails
                                                                            );
                                                                        }}
                                                                    />
                                                                    <InputError
                                                                        message={
                                                                            errors &&
                                                                                errors.details &&
                                                                                errors
                                                                                    .details[
                                                                                index
                                                                                ]
                                                                                ? errors
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .profit
                                                                                : ""
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <TextInput
                                                                        id={`gross_profit_${index}`}
                                                                        type="number"
                                                                        name="gross_profit"
                                                                        value={
                                                                            item.gross_profit
                                                                        }
                                                                        className="mt-1 block w-100"
                                                                        autoComplete={`gross_profit_${index}`}
                                                                        required
                                                                        disabled={
                                                                            auth
                                                                                .user
                                                                                .role ===
                                                                                "USER" ||
                                                                                auth
                                                                                    .user
                                                                                    .role ===
                                                                                "ACCOUNTANT"
                                                                                ? true
                                                                                : false
                                                                        }
                                                                        onChange={(
                                                                            e
                                                                        ) => {
                                                                            const updatedDetails =
                                                                                [
                                                                                    ...data.details,
                                                                                ];
                                                                            updatedDetails[
                                                                                index
                                                                            ].gross_profit =
                                                                                e.target.value;
                                                                            setData(
                                                                                "details",
                                                                                updatedDetails
                                                                            );
                                                                        }}
                                                                    />
                                                                    <InputError
                                                                        message={
                                                                            errors &&
                                                                                errors.details &&
                                                                                errors
                                                                                    .details[
                                                                                index
                                                                                ]
                                                                                ? errors
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .profit
                                                                                : ""
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <TextInput
                                                                        id={`sale_${index}`}
                                                                        type="number"
                                                                        name="sale"
                                                                        value={
                                                                            service.sale
                                                                        }
                                                                        className="mt-1 block w-100"
                                                                        autoComplete={`sale_${index}`}
                                                                        required
                                                                        disabled={
                                                                            auth
                                                                                .user
                                                                                .role ===
                                                                                "USER" ||
                                                                                auth
                                                                                    .user
                                                                                    .role ===
                                                                                "ACCOUNTANT"
                                                                                ? true
                                                                                : false
                                                                        }
                                                                        onChange={(
                                                                            e
                                                                        ) => {
                                                                            const sale =
                                                                                parseFloat(
                                                                                    e
                                                                                        .target
                                                                                        .value
                                                                                );
                                                                            const cost =
                                                                                parseFloat(
                                                                                    data
                                                                                        .details[
                                                                                        index
                                                                                    ]
                                                                                        .cost
                                                                                ) ||
                                                                                0;
                                                                            const updatedDetails =
                                                                                [
                                                                                    ...data.details,
                                                                                ];
                                                                            updatedDetails[
                                                                                index
                                                                            ] =
                                                                            {
                                                                                ...updatedDetails[
                                                                                index
                                                                                ],
                                                                                cost,
                                                                                sale,
                                                                                profit:
                                                                                    cost -
                                                                                    sale,
                                                                            };
                                                                            setData(
                                                                                "details",
                                                                                updatedDetails
                                                                            );
                                                                        }}
                                                                    />
                                                                    <InputError
                                                                        message={
                                                                            errors &&
                                                                                errors.details &&
                                                                                errors
                                                                                    .details[
                                                                                index
                                                                                ]
                                                                                ? errors
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .sale
                                                                                : ""
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </td>

                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <TextInput
                                                                        id={`remarks_${index}`}
                                                                        type="text"
                                                                        name="remarks"
                                                                        value={
                                                                            item.remarks
                                                                        }
                                                                        className="mt-1 block w-100"
                                                                        autoComplete={`remarks_${index}`}
                                                                        // required
                                                                        onChange={(
                                                                            e
                                                                        ) => {
                                                                            const updatedDetails =
                                                                                [
                                                                                    ...data.details,
                                                                                ];
                                                                            updatedDetails[
                                                                                index
                                                                            ].remarks =
                                                                                e.target.value;
                                                                            setData(
                                                                                "details",
                                                                                updatedDetails
                                                                            );
                                                                        }}
                                                                    />
                                                                    <InputError
                                                                        message={
                                                                            errors &&
                                                                                errors.details &&
                                                                                errors
                                                                                    .details[
                                                                                index
                                                                                ]
                                                                                ? errors
                                                                                    .details[
                                                                                    index
                                                                                ]
                                                                                    .remarks
                                                                                : ""
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </td>

                                                                {/* {type === "edit" &&
                                                        service.status ===
                                                            "PENDING" && (
                                                            <td className="py-2 px-6 border-b text-center">
                                                                <div
                                                                    className="rounded-full bg-red-500 p-2"
                                                                    onClick={() =>
                                                                        tableRowHandler(
                                                                            "remove",
                                                                            index
                                                                        )
                                                                    }
                                                                >
                                                                    <svg
                                                                        xmlns="http://www.w3.org/2000/svg"
                                                                        fill="none"
                                                                        viewBox="0 0 24 24"
                                                                        stroke="currentColor"
                                                                        className="h-5 w-5 text-white cursor-pointer"
                                                                    >
                                                                        <path
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                            strokeWidth="2"
                                                                            d="M20 12H4"
                                                                        />
                                                                    </svg>
                                                                </div>
                                                            </td>
                                                        )} */}
                                                            </tr>
                                                        )
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>

                                {/* <div className="flex space-x-4 mt-4">
                                    <div className="w-1/2">
                                        <InputLabel
                                            htmlFor="note"
                                            value="Note"
                                        />
                                        <textarea
                                            id="note"
                                            type="text"
                                            name="note"
                                            value={data.note}
                                            className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                            autoComplete="note"
                                            rows="12"
                                            required
                                            onChange={(e) =>
                                                setData("note", e.target.value)
                                            }
                                        />
                                        <InputError
                                            message={errors.note}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="w-1/2 mt-5">
                                        <div className="flex space-x-4 justify-end">
                                            <InputLabel
                                                htmlFor="totalClientPay"
                                                value="Total Client Pay"
                                                className="mt-3"
                                            />
                                            <TextInput
                                                id="totalClientPay"
                                                type="number"
                                                name="totalClientPay"
                                                value={data.totalClientPay}
                                                className="mt-1 block w-25"
                                                autoComplete="totalClientPay"
                                                required
                                                onChange={(e) =>
                                                    setData(
                                                        "totalClientPay",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={errors.totalClientPay}
                                                className="mt-2"
                                            />
                                        </div>
                                        <div className="flex space-x-4 justify-end">
                                            <InputLabel
                                                htmlFor="totalVendorPay"
                                                value="Total Vendor Pay"
                                                className="mt-3"
                                            />
                                            <TextInput
                                                id="totalVendorPay"
                                                type="number"
                                                name="totalVendorPay"
                                                value={data.totalVendorPay}
                                                className="mt-1 block w-25"
                                                autoComplete="totalVendorPay"
                                                required
                                                onChange={(e) =>
                                                    setData(
                                                        "totalVendorPay",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={errors.totalVendorPay}
                                                className="mt-2"
                                            />
                                        </div>
                                        <div className="flex space-x-4 justify-end">
                                            <InputLabel
                                                htmlFor="totalProfit"
                                                value="Total Profit"
                                                className="mt-3"
                                            />
                                            <TextInput
                                                id="totalProfit"
                                                type="number"
                                                name="totalProfit"
                                                value={data.totalProfit}
                                                className="mt-1 block w-25"
                                                autoComplete="totalProfit"
                                                required
                                                onChange={(e) =>
                                                    setData(
                                                        "totalProfit",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={errors.totalProfit}
                                                className="mt-2"
                                            />
                                        </div>
                                        <div className="flex space-x-4 justify-end">
                                            <InputLabel
                                                htmlFor="previousDue"
                                                value="Previous Due"
                                                className="mt-3"
                                            />
                                            <TextInput
                                                id="previousDue"
                                                type="number"
                                                name="previousDue"
                                                value={data.previousDue}
                                                className="mt-1 block w-25"
                                                autoComplete="previousDue"
                                                required
                                                onChange={(e) =>
                                                    setData(
                                                        "previousDue",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={errors.previousDue}
                                                className="mt-2"
                                            />
                                        </div>
                                        <div className="flex space-x-4 justify-end">
                                            <InputLabel
                                                htmlFor="paidAmount"
                                                value="Paid Amount"
                                                className="mt-3"
                                            />
                                            <TextInput
                                                id="paidAmount"
                                                type="number"
                                                name="paidAmount"
                                                value={data.paidAmount}
                                                className="mt-1 block w-25"
                                                autoComplete="paidAmount"
                                                required
                                                onChange={(e) =>
                                                    setData(
                                                        "paidAmount",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={errors.paidAmount}
                                                className="mt-2"
                                            />
                                        </div>
                                        <div className="flex space-x-4 justify-end">
                                            <InputLabel
                                                htmlFor="paymentMethod"
                                                value="Payment Method"
                                                className="mt-3"
                                            />
                                            <select
                                                id="paymentMethod"
                                                name="paymentMethod"
                                                className="mt-1 block w-25 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                value={data.paymentMethod}
                                                required
                                                onChange={(e) =>
                                                    setData(
                                                        "paymentMethod",
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                <option value="">Select</option>
                                                <option value="Cash">
                                                    Cash
                                                </option>
                                            </select>
                                            <InputError
                                                message={errors.paymentMethod}
                                                className="mt-2"
                                            />
                                        </div>
                                        <div className="flex space-x-4 justify-end">
                                            <InputLabel
                                                htmlFor="present"
                                                value="Present"
                                                className="mt-3"
                                            />
                                            <TextInput
                                                id="present"
                                                type="number"
                                                name="present"
                                                value={data.present}
                                                className="mt-1 block w-25"
                                                autoComplete="present"
                                                required
                                                onChange={(e) =>
                                                    setData(
                                                        "present",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={errors.present}
                                                className="mt-2"
                                            />
                                        </div>
                                    </div>
                                </div> */}
                                <div className="flex items-center justify-between mt-4">
                                    <div className="flex items-center gap-4">
                                        {data.details.every(
                                            (detail) =>
                                                parseInt(detail.client) === 271
                                        ) &&
                                            (auth.user.role === "AGENT" ||
                                                auth.user.role === "USER") && (
                                                <>
                                                    <select
                                                        id="paymentMethod"
                                                        name="paymentMethod"
                                                        className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                        onChange={(e) =>
                                                            setData(
                                                                "paymentMethod",
                                                                e.target.value
                                                            )
                                                        }
                                                        value={
                                                            data.paymentMethod ||
                                                            ""
                                                        }
                                                        required
                                                    >
                                                        <option value="">
                                                            Select Payment
                                                            Method
                                                        </option>
                                                        <option value="Cash">
                                                            Cash
                                                        </option>
                                                        <option value="POS">
                                                            POS
                                                        </option>
                                                        <option value="bKash">
                                                            bKash
                                                        </option>
                                                        <option value="Nagad">
                                                            Nagad
                                                        </option>
                                                        <option value="SSLCommerz">
                                                            SSLCommerz
                                                        </option>
                                                        <option value="Bank Transfer">
                                                            Bank Transfer
                                                        </option>
                                                    </select>
                                                    {data.paymentMethod ===
                                                        "Bank Transfer" && (
                                                            <>
                                                                <select
                                                                    id="bankName"
                                                                    name="bankName"
                                                                    className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                                    value={
                                                                        data.bankName ||
                                                                        ""
                                                                    }
                                                                    onChange={(e) =>
                                                                        setData(
                                                                            "bankName",
                                                                            e.target
                                                                                .value
                                                                        )
                                                                    }
                                                                    required
                                                                >
                                                                    <option value="">
                                                                        Select Bank
                                                                    </option>
                                                                    <option value="DBBL">
                                                                        DBBL
                                                                    </option>
                                                                    <option value="City Bank">
                                                                        City Bank
                                                                    </option>
                                                                    <option value="BRAC Bank">
                                                                        BRAC Bank
                                                                    </option>
                                                                    <option value="EBL">
                                                                        EBL
                                                                    </option>
                                                                    <option value="UCB">
                                                                        UCB
                                                                    </option>
                                                                    <option value="Prime Bank">
                                                                        Prime Bank
                                                                    </option>
                                                                </select>
                                                            </>
                                                        )}
                                                    <TextInput
                                                        id="transactionId"
                                                        type="text"
                                                        name="transactionId"
                                                        placeholder="Transaction ID/Reference No."
                                                        className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm w-64" // Changed from w-96 to w-64
                                                        value={
                                                            data.transactionId ||
                                                            ""
                                                        }
                                                        onChange={(e) =>
                                                            setData(
                                                                "transactionId",
                                                                e.target.value
                                                            )
                                                        }
                                                        required
                                                    />
                                                    <TextInput
                                                        id="paidAmount"
                                                        type="number"
                                                        name="paidAmount"
                                                        placeholder="Paid Amount"
                                                        className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm w-48"
                                                        value={
                                                            data.paidAmount ||
                                                            ""
                                                        }
                                                        onChange={(e) =>
                                                            setData(
                                                                "paidAmount",
                                                                e.target.value
                                                            )
                                                        }
                                                        required
                                                    />
                                                </>
                                            )}
                                    </div>
                                    {/* <PrimaryButton
                                                                        className="ms-4 bg-green-500"
                                                                        disabled={processing}
                                                                    >
                                                                        Add
                                                                    </PrimaryButton> */}
                                    <div className="flex flex-col items-end gap-2">
                                        {data.details.every(
                                            (detail) =>
                                                parseInt(detail.client) === 271
                                        ) &&
                                            (auth.user.role === "AGENT" ||
                                                auth.user.role === "USER") && (
                                                <>
                                                    <div className="text-gray-700 font-bold">
                                                        Total Cost:{" "}
                                                        {(() => {
                                                            const total =
                                                                data.details.reduce(
                                                                    (
                                                                        sum,
                                                                        item
                                                                    ) =>
                                                                        sum +
                                                                        (parseFloat(
                                                                            item.sale
                                                                        ) || 0),
                                                                    0
                                                                );
                                                            if (
                                                                total !==
                                                                data.totalSale
                                                            ) {
                                                                setData(
                                                                    (prev) => ({
                                                                        ...prev,
                                                                        totalSale:
                                                                            total,
                                                                    })
                                                                );
                                                            }
                                                            return total.toLocaleString();
                                                        })()}
                                                    </div>
                                                    <div className="text-gray-700 font-bold">
                                                        Due:{" "}
                                                        {(() => {
                                                            const due =
                                                                data.totalSale -
                                                                (parseFloat(
                                                                    data.paidAmount
                                                                ) || 0);
                                                            if (
                                                                due !==
                                                                data.totalDue
                                                            ) {
                                                                setData(
                                                                    (prev) => ({
                                                                        ...prev,
                                                                        totalDue:
                                                                            due,
                                                                    })
                                                                );
                                                            }
                                                            return due.toLocaleString();
                                                        })()}
                                                    </div>
                                                </>
                                            )}
                                        {type === "edit" && (
                                            <div className="flex items-center justify-end mt-4">
                                                <PrimaryButton
                                                    className="ms-4 bg-green-500"
                                                    disabled={processing}
                                                >
                                                    Save
                                                </PrimaryButton>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </form>
                            {type === "show" &&
                                service.status === "PENDING" &&
                                (auth.user.role === "USER" ||
                                    auth.user.role === "ADMIN") && (
                                    <Link
                                        href={`${route("service.edit", {
                                            id: service.id,
                                        })}?type=edit`}
                                        className="bg-yellow-500 mt-4 ml-auto text-xs font-bold text-white uppercase px-2 h-9 w-32 rounded-md flex items-center justify-center"
                                    >
                                        Edit
                                    </Link>
                                )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
