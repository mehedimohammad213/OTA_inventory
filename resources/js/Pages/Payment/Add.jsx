import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import InputLabel from "@/Components/InputLabel.jsx";
import InputError from "@/Components/InputError.jsx";
import PrimaryButton from "@/Components/PrimaryButton.jsx";
import { useState, useEffect } from "react";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import Modal from "@/Components/Modal.jsx";

export default function Index({ auth, clients, vendors, accounts, services}) {
    console.log('services',services);
    console.log('clients',clients);
    console.log('vendor',vendors);
    console.log('accounts',accounts);
    const { data, setData, post, processing, errors, reset } = useForm({
        mode: "",
        details: [
            {
                issueDate: new Date().toISOString().split("T")[0],
                transactionDetails: "",
                debit: 0,
                credit: 0,
                tagged_services:[],
                // balance: "",
                // amount: "",
                transactionCategory: "",
                transactionSubCategory: "",
                subCategories: [],
                invoiceNo: "",
                note: "",
            },
        ],
    });
    console.log('details',data.details); // Check if changes are reflected after setData
    console.log("tagged_services",data.details[0].tagged_services); // Should log the updated selectedRows
    console.log("Current transactionCategory:", data.details[0]?.transactionCategory);

    const [modalType, setModalType] = useState(null); // Track modal type

    const handleButtonClick = (service) => {
        if (service.client?.id) {
            setModalType("client");
        } else if (service.vendor?.id) {
            setModalType("vendor");
        }
        setIsModalOpen(true);
    };

    const [balance, setBalance] = useState(0.0);

    const submit = async (e) => {
        e.preventDefault();
        post(route("payment.store"));
    };

    const tableRowHandler = (purpose, index = "") => {
        if (purpose === "add") {
            const tempObj = {
                issueDate: new Date().toISOString().split("T")[0],
                transactionDetails: "",
                debit: 0,
                credit: 0,
                // balance: "",
                // amount: "",
                transactionCategory: "",
                transactionSubCategory: "",
                subCategories: [],
                invoiceNo: "",
                note: "",
            };

            setData("details", [...data.details, tempObj]);
        } else if (purpose === "remove") {
            const updatedDetails = [...data.details];
            updatedDetails.splice(index, 1);
            setData("details", updatedDetails);
        }
    };

    const [searchQuery, setSearchQuery] = useState("");
    const handleSearch = (query) => {
        setSearchQuery(query);

        if (!query) {
            // If query is empty, reset to the original services list
            applyFilters();
            setFilteredServices(services);
            return;
        }

        const lowercasedQuery = query.toLowerCase();
        setFilteredServices(
            services.filter(
                (service) =>
                    service.id.toString().includes(lowercasedQuery) ||
                    service.client?.name.toLowerCase().includes(lowercasedQuery) ||
                    service.vendor?.name.toLowerCase().includes(lowercasedQuery) ||
                    service.customerName.toLowerCase().includes(lowercasedQuery) ||
                    service.mobileNo?.toString().includes(lowercasedQuery)
            )
        );
    };

    const generateSubCategory = (index) => {
        const updatedDetails = [...data.details];
        if (data.details[index].transactionCategory === "1") {
            updatedDetails[index].subCategories = clients;
            setData("details", updatedDetails);
        } else if (data.details[index].transactionCategory === "2") {
            updatedDetails[index].subCategories = vendors;
            setData("details", updatedDetails);
        } else if (data.details[index].transactionCategory === "3") {
            updatedDetails[index].subCategories = accounts.filter(
                (account) =>
                    account.type === "Primary" &&
                    account.id !== parseInt(data.mode)
            );
            setData("details", updatedDetails);
        } else if (data.details[index].transactionCategory === "4") {
            const subNames = accounts.filter((account) => account.id === 4);
            updatedDetails[index].subCategories = JSON.parse(
                subNames[0].subNames
            );
            setData("details", updatedDetails);
        } else if (data.details[index].transactionCategory === "5") {
            const subNames = accounts.filter((account) => account.id === 5);
            updatedDetails[index].subCategories = JSON.parse(
                subNames[0].subNames
            );
            setData("details", updatedDetails);
        } else if (data.details[index].transactionCategory === "12") {
            const subNames = accounts.filter((account) => account.id === 12);
            updatedDetails[index].subCategories = JSON.parse(
                subNames[0].subNames
            );
            setData("details", updatedDetails);
        } else {
            updatedDetails[index].subCategories = [];
            setData("details", updatedDetails);
        }
    };

    const handleDebitCreditChange = () => {
        const updatedDetails = [...data.details];

        let debitsTotal = updatedDetails.reduce(
            (total, detail) => total + parseFloat(detail.debit || 0),
            0
        );

        let creditsTotal = updatedDetails.reduce(
            (total, detail) => total + parseFloat(detail.credit || 0),
            0
        );
        let balance = accounts.filter(
            (account) => account.id === parseInt(data.mode)
        );
        if (balance.length !== 0) {
            balance = parseFloat(balance[0].balance);
            balance = balance + debitsTotal;
            balance = balance - creditsTotal;
            setBalance(balance);
            console.log("Balance: ", balance);
        } else {
            setBalance(0.0);
        }
    };

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSubCategory, setSelectedSubCategory] = useState(null);
    console.log('selectedSubCategory', selectedSubCategory);
    const [filteredServices, setFilteredServices] = useState(services);
    const [selectedRows, setSelectedRows] = useState([]);

    const handleSelectChange = (e, index) => {
        const updatedDetails = [...data.details];
        console.log('updatedDetails',updatedDetails)
        const selectedValue = e.target.value;
        console.log('selectedValue',selectedValue)

        updatedDetails[index].transactionSubCategory = selectedValue;
        setData("details", updatedDetails);

        setSelectedSubCategory(selectedValue);
        // setIsModalOpen(true);

        if (selectedValue) {
            const filtered = services.filter(service =>
                service.client.id == selectedValue
                || service.vendor.id == selectedValue
            );
            console.log('filtered',filtered)
            setFilteredServices(filtered);
        }
    };
    const [selectedFilter, setSelectedFilter] = useState("");

    const applyFilters = () => {
        let filteredData = services;

        if (selectedFilter === "Visa") {
            filteredData = services.filter((service) => service.service === "Visa");
        } else if (selectedFilter === "Flight") {
            filteredData = services.filter((service) => service.service === "Flight");
        }

        setFilteredServices(filteredData);
    };

    // Step 4: Update filtered services when the selected filter changes
    useEffect(() => {
        applyFilters();
    }, [selectedFilter]);

    useEffect(() => {
        handleDebitCreditChange();
    }, [data.mode]);

    useEffect(() => {
        handleDebitCreditChange();
    }, [data.details]);

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Transaction
                </h2>
            }
        >
            <Head title="Transaction" />

            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <Link
                        href={route("payment.index")}
                        className="bg-blue-500 mr-5 text-xs font-bold text-white uppercase px-2 h-9 w-32 rounded-md flex items-center justify-center mb-5"
                    >
                        Back
                    </Link>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900 overflow-y-auto h-77vh">
                            <h2 className="mb-5">Create transaction</h2>
                            <form onSubmit={submit}>
                                <div className="flex space-x-4">
                                    <div className="w-10/12">
                                        <InputLabel
                                            htmlFor="mode"
                                            value="Mode"
                                        />
                                        <select
                                            id="mode"
                                            name="mode"
                                            className="mt-1 block text-[12px] w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                            value={data.mode}
                                            required
                                            onChange={(e) => {
                                                setData("mode", e.target.value);
                                            }}
                                        >
                                            <option value="">Select</option>
                                            {accounts.map(
                                                (account, index) =>
                                                    account.type ===
                                                        "Primary" && (
                                                        <option
                                                            value={account.id}
                                                            key={index}
                                                        >
                                                            {account.name}
                                                        </option>
                                                    )
                                            )}
                                            <option value="Unknown Client">
                                                Unknown Client
                                            </option>
                                        </select>
                                        <InputError
                                            message={errors.mode}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div>
                                        <InputLabel
                                            htmlFor="mode"
                                            value="&nbsp;"
                                        />
                                        <p className="mt-3">
                                            <b>{balance} BDT</b>
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-end mt-5">
                                    <div
                                        className="rounded-full bg-green-500 p-2"
                                        onClick={() => tableRowHandler("add")}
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

                                <div className="overflow-x-auto mt-2">
                                    <table className="w-full bg-white border border-gray-300 table-auto">
                                        <thead>
                                            <tr className="text-[12px]">
                                                <th className="py-2 px-2 border-b text-center">
                                                    No
                                                </th>
                                                <th className="py-2 px-2 border-b text-center">
                                                    Issue Date
                                                </th>
                                                <th className="py-2 px-2 border-b text-center">
                                                    Debit
                                                </th>
                                                <th className="py-2 px-2 border-b text-center">
                                                    Credit
                                                </th>
                                                {/* <th className="py-2 px-2 border-b text-center">
                                                    Balance
                                                </th> */}
                                                {/* <th className="py-2 px-2 border-b text-center">
                                                    Amount
                                                </th> */}
                                                <th className="py-2 px-2 border-b text-center">
                                                    Transaction Category
                                                </th>
                                                <th className="py-2 px-2 border-b text-center">
                                                    Transaction Sub Category
                                                </th>
                                                <th className="py-2 px-2 border-b text-center">
                                                {(data.details[0]?.transactionCategory === 1 ||
                                                data.details[0]?.transactionCategory === 2) && (
                                                        button
                                                    )}
                                                    </th>
                                                 <th className="py-2 px-2 border-b text-center">
                                                    Transaction Details
                                                </th>
                                                <th className="py-2 px-2 border-b text-center">
                                                    Invoice No/Ref No
                                                </th>
                                                <th className="py-2 px-2 border-b text-center">
                                                    Note
                                                </th>
                                                <th className="py-2 px-2 border-b text-center">
                                                    Action
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.details.map((item, index) => (
                                                <tr key={index}>
                                                    <td className="py-2 px-2  border-b text-center">
                                                        {index + 1}
                                                    </td>
                                                    <td className="py-2  px-2   border-b text-center">
                                                        <TextInput
                                                            id={`issueDate_${index}`}
                                                            type="date"
                                                            name="issueDate"
                                                            value={
                                                                item.issueDate
                                                            }
                                                            className="mt-1 service_width_date text-[12px] px-1 w-100 block "
                                                            autoComplete={`issueDate_${index}`}
                                                            required
                                                            onChange={(e) => {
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
                                                                errors.details[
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
                                                    <td className="py-2 px-2  border-b text-center">
                                                        <TextInput
                                                            id={`debit_${index}`}
                                                            type="number"
                                                            name="debit"
                                                            value={item.debit}
                                                            className="mt-1 text-[12px] px-2 input_width_custom block w-100"
                                                            autoComplete={`debit_${index}`}
                                                            required
                                                            onChange={(e) => {
                                                                const updatedDetails =
                                                                    [
                                                                        ...data.details,
                                                                    ];
                                                                updatedDetails[
                                                                    index
                                                                ].debit =
                                                                    e.target.value;
                                                                setData(
                                                                    "details",
                                                                    updatedDetails
                                                                );
                                                                handleDebitCreditChange();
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
                                                                      ].debit
                                                                    : ""
                                                            }
                                                            className="mt-2"
                                                        />
                                                    </td>
                                                    <td className="py-2 px-2 border-b text-center">
                                                        <TextInput
                                                            id={`credit_${index}`}
                                                            type="number"
                                                            name="credit"
                                                            value={item.credit}
                                                            className="mt-1 text-[12px] px-2 input_width_custom block w-100"
                                                            autoComplete={`credit_${index}`}
                                                            required
                                                            onChange={(e) => {
                                                                const updatedDetails =
                                                                    [
                                                                        ...data.details,
                                                                    ];
                                                                updatedDetails[
                                                                    index
                                                                ].credit =
                                                                    e.target.value;
                                                                setData(
                                                                    "details",
                                                                    updatedDetails
                                                                );
                                                                handleDebitCreditChange();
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
                                                                      ].credit
                                                                    : ""
                                                            }
                                                            className="mt-2"
                                                        />
                                                    </td>
                                                    {/* <td className="py-2 px-4 border-b text-center">
                                                        <TextInput
                                                            id={`balance_${index}`}
                                                            type="number"
                                                            name="balance"
                                                            value={item.balance}
                                                            className="mt-1 block w-100"
                                                            autoComplete={`balance_${index}`}
                                                            required
                                                            onChange={(e) => {
                                                                const updatedDetails =
                                                                    [
                                                                        ...data.details,
                                                                    ];
                                                                updatedDetails[
                                                                    index
                                                                ].balance =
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
                                                                      ].balance
                                                                    : ""
                                                            }
                                                            className="mt-2"
                                                        />
                                                    </td> */}
                                                    {/* <td className="py-2 px-4 border-b text-center">
                                                        <TextInput
                                                            id={`amount_${index}`}
                                                            type="number"
                                                            name="amount"
                                                            value={item.amount}
                                                            className="mt-1 block w-100"
                                                            autoComplete={`amount_${index}`}
                                                            required
                                                            onChange={(e) => {
                                                                const updatedDetails =
                                                                    [
                                                                        ...data.details,
                                                                    ];
                                                                updatedDetails[
                                                                    index
                                                                ].amount =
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
                                                                      ].amount
                                                                    : ""
                                                            }
                                                            className="mt-2"
                                                        />
                                                    </td> */}
                                                    <td className="py-2 px-2 head_of_select  w-0 border-b text-center">
                                                        <select
                                                            id={`transactionCategory_${index}`}
                                                            name="transactionCategory"
                                                            className="mt-1 text-[12px] select_custom_padding block input_width_custom border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                            value={
                                                                item.transactionCategory
                                                            }
                                                            required
                                                            onChange={(e) => {
                                                                const updatedDetails =
                                                                    [
                                                                        ...data.details,
                                                                    ];
                                                                updatedDetails[
                                                                    index
                                                                ].transactionCategory =
                                                                    e.target.value;
                                                                setData(
                                                                    "details",
                                                                    updatedDetails
                                                                );
                                                                generateSubCategory(
                                                                    index
                                                                );
                                                            }}
                                                        >
                                                            <option
                                                                value=""
                                                                disabled
                                                            >
                                                                Select
                                                            </option>
                                                            {accounts.map(
                                                                (
                                                                    account,
                                                                    index
                                                                ) =>
                                                                    account.type ===
                                                                        "Secondary" && (
                                                                        <option
                                                                            value={
                                                                                account.id
                                                                            }
                                                                            key={
                                                                                index
                                                                            }
                                                                        >
                                                                            {
                                                                                account.name
                                                                            }
                                                                        </option>
                                                                    )
                                                            )}
                                                        </select>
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
                                                                          .transactionCategory
                                                                    : ""
                                                            }
                                                            className="mt-2"
                                                        />
                                                    </td>
                                                    <td className="py-2 px-2 w-0 border-b text-center">
    <select
        id={`transactionSubCategory_${index}`}
        name="transactionSubCategory"
        className="mt-1 text-[12px] select_custom_padding block input_width_custom border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
        value={item.transactionSubCategory}
        required
        onChange={(e) => handleSelectChange(e, index)}
    >
        <option value="" disabled>
            Select
        </option>
        {item.subCategories
            .sort((a, b) => a.name.localeCompare(b.name)) // Sort subCategories by name in ascending order
            .map((subcategory, i) => (
                <option key={i} value={subcategory.id}>
                    {subcategory.name}
                </option>
            ))}
    </select>
    <InputError
        message={
            errors && errors.details && errors.details[index]
                ? errors.details[index].transactionSubCategory
                : ""
        }
        className="mt-2"
    />
</td>
                        <td className="py-2 px-2 border-b text-center">
    {item.isPending ? (
        <div className="flex justify-center items-center">
            <svg
                className="animate-spin h-5 w-5 text-gray-500"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
            >
                <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                ></circle>
                <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                ></path>
            </svg>
        </div>
    ) : (
        (item.transactionCategory == 1 || item.transactionCategory == 2) ? (
            <button
                type="button"
                className="flex items-center justify-center w-8 h-8 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none"
                onClick={() => handleButtonClick(item)}
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 4v16m8-8H4"
                    />
                </svg>
            </button>
        ) : null
    )}
</td>
<td className="py-2 px-2   border-b text-center">
                                                        <TextInput
                                                            id={`transactionDetails_${index}`}
                                                            type="text"
                                                            name="transactionDetails"
                                                            value={
                                                                item.transactionDetails
                                                            }
                                                            className="mt-1 text-[12px]  px-1 block w-[260px]"
                                                            autoComplete={`transactionDetails_${index}`}
                                                            required
                                                            onChange={(e) => {
                                                                const updatedDetails =
                                                                    [
                                                                        ...data.details,
                                                                    ];
                                                                updatedDetails[
                                                                    index
                                                                ].transactionDetails =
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
                                                                          .transactionDetails
                                                                    : ""
                                                            }
                                                            className="mt-2"
                                                        />
                                                    </td>

                                                    <td className="py-2 px-2  border-b text-center">
                                                        <TextInput
                                                            id={`invoiceNo_${index}`}
                                                            type="number"
                                                            name="invoiceNo"
                                                            value={
                                                                item.invoiceNo
                                                            }
                                                            className="mt-1 text-[12px] px-1 block w-[38px]"
                                                            autoComplete={`invoiceNo_${index}`}
                                                            // required
                                                            onChange={(e) => {
                                                                const updatedDetails =
                                                                    [
                                                                        ...data.details,
                                                                    ];
                                                                updatedDetails[
                                                                    index
                                                                ].invoiceNo =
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
                                                                          .invoiceNo
                                                                    : ""
                                                            }
                                                            className="mt-2"
                                                        />
                                                    </td>
                                                    <td className="py-2 px-2 border-b text-center">
                                                        <TextInput
                                                            id={`note_${index}`}
                                                            type="text"
                                                            name="note"
                                                            value={item.note}
                                                            className="mt-1 text-[12px]  px-1  block w-[38px]"
                                                            autoComplete={`note_${index}`}
                                                           required
                                                            onChange={(e) => {
                                                                const updatedDetails =
                                                                    [
                                                                        ...data.details,
                                                                    ];
                                                                updatedDetails[
                                                                    index
                                                                ].note =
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
                                                                      ].note
                                                                    : ""
                                                            }
                                                            className="mt-2"
                                                        />
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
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
                                                </tr>
                                            ))}
                                        </tbody>
                                        {isModalOpen && selectedSubCategory && (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white w-3/5 h-4/5 p-8 overflow-auto rounded-lg shadow-xl relative">
            {/* Close Button */}
            <button
                onClick={() => {
                    console.log("Modal closing. Selected Rows:", selectedRows);
                    console.log("Previous Data:", data);

                    setData((prevData) => {
                        const updatedDetails = prevData.details.map((detail) => ({
                            ...detail,
                            tagged_services: selectedRows,
                        }));

                        console.log("Updated Details:", updatedDetails);

                        return {
                            ...prevData,
                            details: updatedDetails,
                        };
                    });

                    setIsModalOpen(false);
                }}
                className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-md hover:bg-red-600"
            >
                Close
            </button>
            <div className="absolute top-4 left-8 flex items-center space-x-2">
    {/* Search Input */}
    <input
        type="text"
        placeholder="Search by ID, Name, or Mobile"
        value={searchQuery}
        onChange={(e) => handleSearch(e.target.value)}
        className="border border-gray-300 rounded-md p-2 w-80"
    />
  <div className="relative w-64">
                <select
                    value={selectedFilter}
                    onChange={(e) => setSelectedFilter(e.target.value)}
                    className="border border-gray-300 rounded-md px-2 py-1 bg-white appearance-none w-full text-lg h-10"
                >
                    <option value="All">All</option>
                    <option value="Visa">Visa</option>
                    <option value="Flight">Flight</option>
                </select>
            </div>
</div>
            <br />
            <br />
            {filteredServices.length > 0 ? (
                <table className="table-auto w-full border-collapse">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="px-4 py-2 border-l border-gray-300">Select</th>
                            <th className="px-4 py-2"> ID</th>
                            <th className="px-4 py-2">Issue Date</th>
                            <th className="px-4 py-2">Pax Name</th>
                            <th className="px-4 py-2">Client Name</th>
                            <th className="px-4 py-2">Mobile Number</th>
                            <th className="px-4 py-2">Vendor Name</th>
                            <th className="px-4 py-2">Service Type</th>
                            <th className="px-4 py-2">Pax Type</th>
                            <th className="px-4 py-2">Visa Country</th>
                            <th className="px-4 py-2">Note</th>
                            <th className="px-4 py-2">Cost</th>
                            <th className="px-4 py-2">Sale</th>
                            <th className="px-4 py-2">Profit</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredServices
                            .filter((service) => service.client.id == selectedSubCategory || service.vendor.id == selectedSubCategory)
                            .map((service) => (
                                <tr
                                    key={service.id}
                                    className="hover:bg-gray-50 border-b border-gray-300"
                                >
                                    <td className="px-4 py-2 border-l border-gray-300">
                                        <input
                                            type="checkbox"
                                            checked={selectedRows.includes(service.id)}
                                            onChange={(e) => {
                                                const isChecked = e.target.checked;
                                                console.log(
                                                    "Checkbox changed:",
                                                    isChecked,
                                                    service.id
                                                );

                                                setSelectedRows((prevSelected) =>
                                                    isChecked
                                                        ? [...prevSelected, service.id]
                                                        : prevSelected.filter(
                                                              (id) => id !== service.id
                                                          )
                                                );

                                                console.log(
                                                    "Updated selectedRows:",
                                                    selectedRows
                                                );
                                            }}
                                        />
                                    </td>
                                    <td className="px-4 py-2">{service.id || "N/A"}</td>
                                    <td className="px-4 py-2">{service.issueDate ? new Date(service.issueDate).toLocaleDateString() : "N/A"}</td>
                                    <td className="px-4 py-2">{service.customerName || "N/A"}</td>
                                    <td className="px-4 py-2">{service.client ? service.client.name : "N/A"}</td>
                                    <td className="px-4 py-2">{service.mobileNo || "N/A"}</td>
                                    <td className="px-4 py-2">{service.vendor ? service.vendor.name : "N/A"}</td>
                                    <td className="px-4 py-2">{service.service || "N/A"}</td>
                                    <td className="px-4 py-2">{service.paxType || "N/A"}</td>
                                    <td className="px-4 py-2">{service.visaCountry || "N/A"}</td>
                                    <td className="px-4 py-2">{service.remarks || "N/A"}</td>                                    
                                    <td className="px-4 py-2">{service.cost || "N/A"}</td>
                                    <td className="px-4 py-2">{service.sale || "N/A"}</td>
                                    <td className="px-4 py-2">{service.profit || "N/A"}</td>
                                </tr>
                            ))}
                    </tbody>
                </table>
            ) : (
                <p>No data found</p>
            )}
        </div>
    </div>
)}

                                    </table>
                                </div>
                                <div className="flex items-center justify-end mt-4">
                                    <PrimaryButton
                                        className="ms-4 bg-green-500"
                                        disabled={processing}
                                    >
                                        Add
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
