
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import InputLabel from "@/Components/InputLabel.jsx";
import InputError from "@/Components/InputError.jsx";
import PrimaryButton from "@/Components/PrimaryButton.jsx";
import { useState, useEffect } from "react";
import Modal from "@/Components/Modal.jsx";
import { v4 as uuidv4 } from "uuid";

export default function Index({ auth, clients, vendors, accounts, services }) {
    console.log("services", services);
    console.log("clients", clients);
    console.log("vendor", vendors);
    console.log("accounts", accounts);

    const { data, setData, post, processing, errors, reset } = useForm({
        mode: "",
        details: [
            {
                group_id: uuidv4(),
                issueDate: new Date().toISOString().split("T")[0],
                transactionDetails: "",
                debit: 0,
                credit: 0,
                tagged_services: [],
                transactionCategory: "",
                transactionSubCategory: "",
                subCategories: [],
                invoiceNo: "",
                note: "",
            },
        ],
    });

    console.log("details", data.details);
    console.log("tagged_services", data.details[0].tagged_services);
    console.log("Current transactionCategory:", data.details[0]?.transactionCategory);
    console.log("Row Group IDs:", data.details.map(d => d.group_id));

    const [modalType, setModalType] = useState(null);
    const [currentRowIndex, setCurrentRowIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRows, setSelectedRows] = useState([]);
    const [filteredServices, setFilteredServices] = useState(services);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedFilter, setSelectedFilter] = useState("");
    const [balance, setBalance] = useState(0.0);
    const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const handleButtonClick = (index) => {
        const transactionCategory = data.details[index].transactionCategory;
        const transactionSubCategory = data.details[index].transactionSubCategory;

        if (transactionCategory === "1") {
            setModalType("client");
        } else if (transactionCategory === "2") {
            setModalType("vendor");
        } else {
            setModalType(null);
            setIsModalOpen(false);
            return;
        }

        setCurrentRowIndex(index);
        const currentTaggedServices = data.details[index].tagged_services || [];
        setSelectedRows([...currentTaggedServices]);
        console.log(`Opening modal for row ${index}, tagged_services:`, currentTaggedServices, `subCategory:`, transactionSubCategory);

        if (transactionSubCategory) {
            const filtered = services.filter(
                (service) =>
                    service.client?.id == Number(transactionSubCategory) ||
                    service.vendor?.id == Number(transactionSubCategory)
            );
            setFilteredServices(filtered);
        } else {
            setFilteredServices([]);
        }

        setIsModalOpen(true);
    };

    const submit = async (e) => {
        e.preventDefault();

        // const invalidIndices = data.details
        //     .map((detail, index) =>
        //         (detail.transactionCategory === "1" || detail.transactionCategory === "2") &&
        //         (!detail.tagged_services || detail.tagged_services.length === 0)
        //             ? index + 1
        //             : null
        //     )
        //     .filter((index) => index !== null);

        // if (invalidIndices.length > 0) {
        //     setErrorMessage(`Please select a service for transactions ${invalidIndices.join(", ")}.`);
        //     setIsErrorModalOpen(true);
        //     return;
        // }

        const invalidDebitCreditIndices = data.details
            .map((detail, index) =>
                parseFloat(detail.debit) === 0 && parseFloat(detail.credit) === 0
                    ? index + 1
                    : null
            )
            .filter((index) => index !== null);

        if (invalidDebitCreditIndices.length > 0) {
            setErrorMessage(
                `At least one of debit or credit must be non-zero for transactions ${invalidDebitCreditIndices.join(", ")}.`
            );
            setIsErrorModalOpen(true);
            return;
        }

        console.log("Form data being sent:", JSON.stringify(data, null, 2));

        post(route("payment.store"), {
            onError: (errors) => {
                console.error("Server errors:", errors, "Form data:", JSON.stringify(data, null, 2));
                setErrorMessage("Failed to create transaction. Please check the form and try again.");
                setIsErrorModalOpen(true);
            },
            onSuccess: () => {
                console.log("Transaction created successfully");
                reset();
                setData({
                    mode: "",
                    details: [{
                        group_id: uuidv4(),
                        issueDate: new Date().toISOString().split("T")[0],
                        transactionDetails: "",
                        debit: 0,
                        credit: 0,
                        tagged_services: [],
                        transactionCategory: "",
                        transactionSubCategory: "",
                        subCategories: [],
                        invoiceNo: "",
                        note: "",
                    }],
                });
            },
        });
    };

    const tableRowHandler = (purpose, index = "") => {
        if (purpose === "add") {
            const tempObj = {
                group_id: uuidv4(),
                issueDate: new Date().toISOString().split("T")[0],
                transactionDetails: "",
                debit: 0,
                credit: 0,
                tagged_services: [],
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

    const handleSearch = (query) => {
        setSearchQuery(query);
        if (!query) {
            applyFilters();
            if (currentRowIndex !== null && data.details[currentRowIndex]?.transactionSubCategory) {
                const subCategory = data.details[currentRowIndex].transactionSubCategory;
                const filtered = services.filter(
                    (service) =>
                        service.client?.id == Number(subCategory) ||
                        service.vendor?.id == Number(subCategory)
                );
                setFilteredServices(filtered);
            } else {
                setFilteredServices(services);
            }
            return;
        }
        const lowercasedQuery = query.toLowerCase();
        const subCategory = currentRowIndex !== null ? data.details[currentRowIndex].transactionSubCategory : null;
        setFilteredServices(
            services.filter(
                (service) =>
                    (subCategory
                        ? (service.client?.id == Number(subCategory) || service.vendor?.id == Number(subCategory))
                        : true) &&
                    (service.id.toString().includes(lowercasedQuery) ||
                    service.client?.name.toLowerCase().includes(lowercasedQuery) ||
                    service.vendor?.name.toLowerCase().includes(lowercasedQuery) ||
                    service.customerName.toLowerCase().includes(lowercasedQuery) ||
                    service.mobileNo?.toString().includes(lowercasedQuery))
            )
        );
    };

    const generateSubCategory = (index) => {
        const updatedDetails = [...data.details];
        if (data.details[index].transactionCategory === "1") {
            updatedDetails[index].subCategories = clients;
        } else if (data.details[index].transactionCategory === "2") {
            updatedDetails[index].subCategories = vendors;
        } else if (data.details[index].transactionCategory === "3") {
            updatedDetails[index].subCategories = accounts.filter(
                (account) =>
                    account.type === "Primary" &&
                    account.id !== parseInt(data.mode)
            );
        } else if (data.details[index].transactionCategory === "4") {
            const subNames = accounts.filter((account) => account.id === 4);
            updatedDetails[index].subCategories = JSON.parse(subNames[0].subNames);
        } else if (data.details[index].transactionCategory === "5") {
            const subNames = accounts.filter((account) => account.id === 5);
            updatedDetails[index].subCategories = JSON.parse(subNames[0].subNames);
        } else if (data.details[index].transactionCategory === "12") {
            const subNames = accounts.filter((account) => account.id === 12);
            updatedDetails[index].subCategories = JSON.parse(subNames[0].subNames);
        } else {
            updatedDetails[index].subCategories = [];
        }
        setData("details", updatedDetails);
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
        if (balance.length !== 0 && data.mode) {
            balance = parseFloat(balance[0].balance) + debitsTotal - creditsTotal;
            setBalance(balance);
            console.log("Balance: ", balance);
        } else {
            setBalance(0.0);
            console.warn("No valid mode selected for balance calculation");
        }
    };

    const handleSelectChange = (e, index) => {
        const updatedDetails = [...data.details];
        const selectedValue = e.target.value;
        updatedDetails[index].transactionSubCategory = selectedValue;
        setData("details", updatedDetails);
        generateSubCategory(index);

        if (currentRowIndex === index && selectedValue) {
            const filtered = services.filter(
                (service) =>
                    service.client?.id == Number(selectedValue) ||
                    service.vendor?.id == Number(selectedValue)
            );
            setFilteredServices(filtered);
        }
    };

    const applyFilters = () => {
        let filteredData = services;
        if (currentRowIndex !== null && data.details[currentRowIndex]?.transactionSubCategory) {
            const subCategory = data.details[currentRowIndex].transactionSubCategory;
            filteredData = filteredData.filter(
                (service) =>
                    service.client?.id == Number(subCategory) ||
                    service.vendor?.id == Number(subCategory)
            );
        }
        if (selectedFilter === "Visa") {
            filteredData = filteredData.filter((service) => service.service === "Visa");
        } else if (selectedFilter === "Flight") {
            filteredData = filteredData.filter((service) => service.service === "Flight");
        }
        setFilteredServices(filteredData);
    };

    useEffect(() => {
        applyFilters();
    }, [selectedFilter]);

    useEffect(() => {
        handleDebitCreditChange();
    }, [data.mode, data.details]);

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
                                <div className="mt-4">
                                    {errors.error && (
                                        <div className="text-red-600">{errors.error}</div>
                                    )}
                                </div>
                                <div className="flex space-x-4">
                                    <div className="w-10/12">
                                        <InputLabel htmlFor="mode" value="Mode" />
                                        <select
                                            id="mode"
                                            name="mode"
                                            className="mt-1 block text-[12px] w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                            value={data.mode}
                                            required
                                            aria-label="Select transaction mode"
                                            onChange={(e) => {
                                                setData("mode", e.target.value);
                                            }}
                                        >
                                            <option value="">Select</option>
                                            {accounts.map(
                                                (account, index) =>
                                                    account.type === "Primary" && (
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
                                        <InputLabel htmlFor="mode" value=" " />
                                        <p className="mt-[1.95rem]">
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
                                                <th scope="col" className="py-2 px-2 border-b text-center">
                                                    No
                                                </th>
                                                <th scope="col" className="py-2 px-2 border-b text-center">
                                                    Issue Date
                                                </th>
                                                <th scope="col" className="py-2 px-2 border-b text-center">
                                                    Debit
                                                </th>
                                                <th scope="col" className="py-2 px-2 border-b text-center">
                                                    Credit
                                                </th>
                                                <th scope="col" className="py-2 px-2 border-b text-center">
                                                    Transaction Category
                                                </th>
                                                <th scope="col" className="py-2 px-2 border-b text-center">
                                                    Transaction Sub Category
                                                </th>
                                                <th scope="col" className="py-2 px-2 border-b text-center">
                                                    {(data.details[0]?.transactionCategory === "1" ||
                                                        data.details[0]?.transactionCategory === "2") && (
                                                        " "
                                                    )}
                                                </th>
                                                <th scope="col" className="py-2 px-2 border-b text-center">
                                                    Transaction Details
                                                </th>
                                                <th scope="col" className="py-2 px-2 border-b text-center">
                                                    Invoice No/Ref No
                                                </th>
                                                <th scope="col" className="py-2 px-2 border-b text-center">
                                                    Note
                                                </th>
                                                <th scope="col" className="py-2 px-2 border-b text-center">
                                                    Action
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.details.map((item, index) => (
                                                <tr key={item.group_id}>
                                                    <td className="py-2 px-2 border-b text-center">
                                                        {index + 1}
                                                    </td>
                                                    <td className="py-2 px-2 border-b text-center">
                                                        <TextInput
                                                            id={`issueDate_${index}`}
                                                            type="date"
                                                            name="issueDate"
                                                            value={item.issueDate}
                                                            className="mt-1 service_width_date text-[12px] px-1 w-100 block"
                                                            autoComplete={`issueDate_${index}`}
                                                            required
                                                            aria-label={`Issue Date for transaction ${index + 1}`}
                                                            onChange={(e) => {
                                                                const updatedDetails = [
                                                                    ...data.details,
                                                                ];
                                                                updatedDetails[index].issueDate =
                                                                    e.target.value;
                                                                setData("details", updatedDetails);
                                                            }}
                                                        />
                                                        <InputError
                                                            message={
                                                                errors &&
                                                                errors.details &&
                                                                errors.details[index]
                                                                    ? errors.details[index].issueDate
                                                                    : ""
                                                            }
                                                            className="mt-2"
                                                        />
                                                    </td>
                                                    <td className="py-2 px-2 border-b text-center">
                                                        <TextInput
                                                            id={`debit_${index}`}
                                                            type="number"
                                                            name="debit"
                                                            value={item.debit}
                                                            step="any"
                                                            className="mt-1 text-[12px] px-2 input_width_custom block w-100"
                                                            autoComplete={`debit_${index}`}
                                                            required
                                                            min="0"
                                                            aria-label={`Debit for transaction ${index + 1}`}
                                                            onChange={(e) => {
                                                                const updatedDetails = [...data.details];
                                                                updatedDetails[index].debit = e.target.value;
                                                                setData("details", updatedDetails);
                                                                handleDebitCreditChange();
                                                            }}
                                                        />
                                                        <InputError
                                                            message={
                                                                errors &&
                                                                errors.details &&
                                                                errors.details[index]
                                                                    ? errors.details[index].debit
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
                                                            step="any"
                                                            className="mt-1 text-[12px] px-2 input_width_custom block w-100"
                                                            autoComplete={`credit_${index}`}
                                                            required
                                                            min="0"
                                                            aria-label={`Credit for transaction ${index + 1}`}
                                                            onChange={(e) => {
                                                                const updatedDetails = [...data.details];
                                                                updatedDetails[index].credit = e.target.value;
                                                                setData("details", updatedDetails);
                                                                handleDebitCreditChange();
                                                            }}
                                                        />
                                                        <InputError
                                                            message={
                                                                errors &&
                                                                errors.details &&
                                                                errors.details[index]
                                                                    ? errors.details[index].credit
                                                                    : ""
                                                            }
                                                            className="mt-2"
                                                        />
                                                    </td>
                                                    <td className="py-2 px-2 head_of_select w-0 border-b text-center">
                                                        <select
                                                            id={`transactionCategory_${index}`}
                                                            name="transactionCategory"
                                                            className="mt-1 text-[12px] select_custom_padding block input_width_custom border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                            value={item.transactionCategory}
                                                            required
                                                            aria-label={`Transaction Category for transaction ${index + 1}`}
                                                            onChange={(e) => {
                                                                const updatedDetails = [
                                                                    ...data.details,
                                                                ];
                                                                updatedDetails[index].transactionCategory =
                                                                    e.target.value;
                                                                setData("details", updatedDetails);
                                                                generateSubCategory(index);
                                                            }}
                                                        >
                                                            <option value="" disabled>
                                                                Select
                                                            </option>
                                                            {accounts.map(
                                                                (account, index) =>
                                                                    account.type === "Secondary" && (
                                                                        <option
                                                                            value={account.id}
                                                                            key={index}
                                                                        >
                                                                            {account.name}
                                                                        </option>
                                                                    )
                                                            )}
                                                        </select>
                                                        <InputError
                                                            message={
                                                                errors &&
                                                                errors.details &&
                                                                errors.details[index]
                                                                    ? errors.details[index]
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
                                                            aria-label={`Transaction Sub Category for transaction ${index + 1}`}
                                                            onChange={(e) => handleSelectChange(e, index)}
                                                        >
                                                            <option value="" disabled>
                                                                Select
                                                            </option>
                                                            {item.subCategories
                                                                .sort((a, b) =>
                                                                    a.name.localeCompare(b.name)
                                                                )
                                                                .map((subcategory, i) => (
                                                                    <option
                                                                        key={i}
                                                                        value={subcategory.id}
                                                                    >
                                                                        {subcategory.name}
                                                                    </option>
                                                                ))}
                                                        </select>
                                                        <InputError
                                                            message={
                                                                errors &&
                                                                errors.details &&
                                                                errors.details[index]
                                                                    ? errors.details[index]
                                                                          .transactionSubCategory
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
                                                            (item.transactionCategory == "1" ||
                                                                item.transactionCategory == "2") ? (
                                                                <button
                                                                    type="button"
                                                                    className="flex items-center justify-center w-8 h-8 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none"
                                                                    onClick={() => handleButtonClick(index)}
                                                                    aria-label={`Select services for transaction ${index + 1}`}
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
                                                    <td className="py-2 px-2 border-b text-center">
                                                        <TextInput
                                                            id={`transactionDetails_${index}`}
                                                            type="text"
                                                            name="transactionDetails"
                                                            value={item.transactionDetails}
                                                            className="mt-1 text-[12px] px-1 block w-[260px]"
                                                            autoComplete={`transactionDetails_${index}`}
                                                            required
                                                            aria-label={`Transaction Details for transaction ${index + 1}`}
                                                            onChange={(e) => {
                                                                const updatedDetails = [
                                                                    ...data.details,
                                                                ];
                                                                updatedDetails[index].transactionDetails =
                                                                    e.target.value;
                                                                setData("details", updatedDetails);
                                                            }}
                                                        />
                                                        <InputError
                                                            message={
                                                                errors &&
                                                                errors.details &&
                                                                errors.details[index]
                                                                    ? errors.details[index]
                                                                          .transactionDetails
                                                                    : ""
                                                            }
                                                            className="mt-2"
                                                        />
                                                    </td>
                                                    <td className="py-2 px-2 border-b text-center">
                                                        <TextInput
                                                            id={`invoiceNo_${index}`}
                                                            type="number"
                                                            name="invoiceNo"
                                                            value={item.invoiceNo}
                                                            className="mt-1 text-[12px] px-1 block w-[100px]"
                                                            autoComplete={`invoiceNo_${index}`}
                                                            aria-label={`Invoice Number for transaction ${index + 1}`}
                                                            onChange={(e) => {
                                                                const updatedDetails = [
                                                                    ...data.details,
                                                                ];
                                                                updatedDetails[index].invoiceNo =
                                                                    e.target.value;
                                                                setData("details", updatedDetails);
                                                            }}
                                                        />
                                                        <InputError
                                                            message={
                                                                errors &&
                                                                errors.details &&
                                                                errors.details[index]
                                                                    ? errors.details[index].invoiceNo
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
                                                            className="mt-1 text-[12px] px-1 block w-[100px]"
                                                            autoComplete={`note_${index}`}
                                                            required
                                                            aria-label={`Note for transaction ${index + 1}`}
                                                            onChange={(e) => {
                                                                const updatedDetails = [
                                                                    ...data.details,
                                                                ];
                                                                updatedDetails[index].note =
                                                                    e.target.value;
                                                                setData("details", updatedDetails);
                                                            }}
                                                        />
                                                        <InputError
                                                            message={
                                                                errors &&
                                                                errors.details &&
                                                                errors.details[index]
                                                                    ? errors.details[index].note
                                                                    : ""
                                                            }
                                                            className="mt-2"
                                                        />
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        <div
                                                            className="rounded-full bg-red-500 p-2"
                                                            onClick={() =>
                                                                tableRowHandler("remove", index)
                                                            }
                                                            role="button"
                                                            aria-label={`Remove transaction ${index + 1}`}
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
                                    </table>
                                </div>
                                {isModalOpen && data.details[currentRowIndex]?.transactionSubCategory && (
                                    <div
                                        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
                                        onClick={() => {
                                            setIsModalOpen(false);
                                            setCurrentRowIndex(null);
                                            setSelectedRows([]);
                                            setFilteredServices(services);
                                        }}
                                    >
                                        <div
                                            className="bg-white w-3/5 h-4/5 p-8 overflow-auto rounded-lg shadow-xl relative"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <div className="absolute top-4 left-8 flex items-center space-x-2">
                                                <input
                                                    type="text"
                                                    placeholder="Search by ID, Name, or Mobile"
                                                    value={searchQuery}
                                                    onChange={(e) =>
                                                        handleSearch(e.target.value)
                                                    }
                                                    className="border border-gray-300 rounded-md p-2 w-80"
                                                    aria-label="Search services"
                                                />
                                                <div className="relative w-64">
                                                    <select
                                                        value={selectedFilter}
                                                        onChange={(e) =>
                                                            setSelectedFilter(e.target.value)
                                                        }
                                                        className="border border-gray-300 rounded-md px-2 py-1 bg-white appearance-none w-full text-lg h-10"
                                                        aria-label="Filter services by type"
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
                                                            <th scope="col" className="px-4 py-2 border-l border-gray-300">
                                                                Select
                                                            </th>
                                                            <th scope="col" className="px-4 py-2">ID</th>
                                                            <th scope="col" className="px-4 py-2">Issue Date</th>
                                                            <th scope="col" className="px-4 py-2">Pax Name</th>
                                                            <th scope="col" className="px-4 py-2">Client Name</th>
                                                            <th scope="col" className="px-4 py-2">Mobile Number</th>
                                                            <th scope="col" className="px-4 py-2">Vendor Name</th>
                                                            <th scope="col" className="px-4 py-2">Service Type</th>
                                                            <th scope="col" className="px-4 py-2">Pax Type</th>
                                                            <th scope="col" className="px-4 py-2">Visa Country</th>
                                                            <th scope="col" className="px-4 py-2">Note</th>
                                                            <th scope="col" className="px-4 py-2">Cost</th>
                                                            <th scope="col" className="px-4 py-2">Sale</th>
                                                            <th scope="col" className="px-4 py-2">Profit</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {filteredServices
                                                            .filter(
                                                                (service) =>
                                                                    service.client?.id == Number(data.details[currentRowIndex].transactionSubCategory) ||
                                                                    service.vendor?.id == Number(data.details[currentRowIndex].transactionSubCategory)
                                                            )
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
                                                                                let newSelectedRows;
                                                                                if (isChecked) {
                                                                                    newSelectedRows = [...selectedRows, service.id];
                                                                                } else {
                                                                                    newSelectedRows = selectedRows.filter((id) => id !== service.id);
                                                                                }
                                                                                setSelectedRows(newSelectedRows);

                                                                                const updatedDetails = [...data.details];
                                                                                if (currentRowIndex !== null) {
                                                                                    updatedDetails[currentRowIndex] = {
                                                                                        ...updatedDetails[currentRowIndex],
                                                                                        tagged_services: newSelectedRows,
                                                                                    };
                                                                                    setData("details", updatedDetails);
                                                                                    console.log(`Updated tagged_services for row ${currentRowIndex}:`, newSelectedRows);
                                                                                }
                                                                            }}
                                                                            aria-label={`Select service ${service.id}`}
                                                                        />
                                                                    </td>
                                                                    <td className="px-4 py-2">
                                                                        {service.id || "N/A"}
                                                                    </td>
                                                                    <td className="px-4 py-2">
                                                                        {service.issueDate
                                                                            ? new Date(
                                                                                  service.issueDate
                                                                              ).toLocaleDateString()
                                                                            : "N/A"}
                                                                    </td>
                                                                    <td className="px-4 py-2">
                                                                        {service.customerName ||
                                                                            "N/A"}
                                                                    </td>
                                                                    <td className="px-4 py-2">
                                                                        {service.client
                                                                            ? service.client.name
                                                                            : "N/A"}
                                                                    </td>
                                                                    <td className="px-4 py-2">
                                                                        {service.mobileNo || "N/A"}
                                                                    </td>
                                                                    <td className="px-4 py-2">
                                                                        {service.vendor
                                                                            ? service.vendor.name
                                                                            : "N/A"}
                                                                    </td>
                                                                    <td className="px-4 py-2">
                                                                        {service.service || "N/A"}
                                                                    </td>
                                                                    <td className="px-4 py-2">
                                                                        {service.paxType || "N/A"}
                                                                    </td>
                                                                    <td className="px-4 py-2">
                                                                        {service.visaCountry ||
                                                                            "N/A"}
                                                                    </td>
                                                                    <td className="px-4 py-2">
                                                                        {service.remarks || "N/A"}
                                                                    </td>
                                                                    <td className="px-4 py-2">
                                                                        {service.cost || "N/A"}
                                                                    </td>
                                                                    <td className="px-4 py-2">
                                                                        {service.sale || "N/A"}
                                                                    </td>
                                                                    <td className="px-4 py-2">
                                                                        {service.profit || "N/A"}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                    </tbody>
                                                </table>
                                            ) : (
                                                <p>No services available for the selected {modalType === "client" ? "client" : "vendor"}.</p>
                                            )}
                                        </div>
                                    </div>
                                )}
                                {isErrorModalOpen && (
                                    <div
                                        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
                                        onClick={() => setIsErrorModalOpen(false)}
                                    >
                                        <div
                                            className="bg-white w-1/3 p-6 rounded-lg shadow-xl"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <h3 className="text-lg font-semibold text-red-600 mb-4">
                                                Service selection required
                                            </h3>
                                            <p className="text-gray-700 mb-6">
                                                {errorMessage}
                                            </p>
                                            <div className="flex justify-end">
                                                <button
                                                    type="button"
                                                    className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 focus:outline-none"
                                                    onClick={() => setIsErrorModalOpen(false)}
                                                    aria-label="Close error modal"
                                                >
                                                    Close
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                <div className="flex items-center justify-end mt-4">
                                    <PrimaryButton
                                        className="ms-4 bg-green-500"
                                        disabled={processing}
                                    >
                                        {processing ? "Submitting..." : "Add"}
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
