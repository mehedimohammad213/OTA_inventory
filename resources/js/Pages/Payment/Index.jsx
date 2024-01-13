import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import InputLabel from "@/Components/InputLabel.jsx";
import InputError from "@/Components/InputError.jsx";
import PrimaryButton from "@/Components/PrimaryButton.jsx";
import { useState, useEffect } from "react";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import Modal from "@/Components/Modal.jsx";

export default function Index({ auth, clients, vendors }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        mode: "",
        details: [
            {
                issueDate: "",
                transactionDetails: "",
                debit: "",
                credit: "",
                balance: "",
                transactionCategory: "",
                transactionSubCategory: "",
                invoiceNo: "",
                note: "",
            },
        ],
    });
    const [filteredVendors, setFilteredVendors] = useState([]);

    const submit = async (e) => {
        e.preventDefault();
        post(route("service.store"));
    };

    const tableRowHandler = (purpose, index = "") => {
        if (purpose === "add") {
            const tempObj = {
                issueDate: "",
                transactionDetails: "",
                debit: "",
                credit: "",
                balance: "",
                transactionCategory: "",
                transactionSubCategory: "",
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

    useEffect(() => {
        const filteredVendors = vendors.filter(
            (vendor) => vendor.category === data.service
        );
        setFilteredVendors(filteredVendors);
    }, []);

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
                    Payment
                </h2>
            }
        >
            <Head title="Payment" />

            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900 overflow-y-auto h-77vh">
                            <h2 className="mb-5">Issue payment</h2>
                            <form onSubmit={submit}>
                                <div className="flex space-x-4">
                                    <div className="w-full">
                                        <InputLabel
                                            htmlFor="service"
                                            value="Payment Mode"
                                        />
                                        <select
                                            id="service"
                                            name="service"
                                            className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                            value={data.service}
                                            required
                                            onChange={(e) =>
                                                setData(
                                                    "service",
                                                    e.target.value
                                                )
                                            }
                                        >
                                            <option value="">Select</option>
                                            <option value="Cash">Cash</option>
                                            <option value="bkash">bkash</option>
                                            <option value="UCB">UCB</option>
                                            <option value="Prime Bank">
                                                Prime Bank
                                            </option>
                                            <option value="SCB">SCB</option>
                                            <option value="DBBL">DBBL</option>
                                        </select>
                                        <InputError
                                            message={errors.service}
                                            className="mt-2"
                                        />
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
                                            <tr>
                                                <th className="py-2 px-4 border-b text-center">
                                                    No
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Issue Date
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Transaction Details
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Debit
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Credit
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Balance
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Transaction Category
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Transaction Sub Category
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Invoice No/Ref No
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Note
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Action
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.details.map((item, index) => (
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
                                                    {/* <td className="py-2 px-4 border-b text-center">
                                                        <select
                                                            id={`client_${index}`}
                                                            name="client"
                                                            className="mt-1 block w-100 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                            value={item.client}
                                                            required
                                                            onChange={(e) => {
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
                                                                (client) => (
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
                                                                errors.details[
                                                                    index
                                                                ]
                                                                    ? errors
                                                                          .details[
                                                                          index
                                                                      ].client
                                                                    : ""
                                                            }
                                                            className="mt-2"
                                                        />
                                                    </td> */}
                                                    <td className="py-2 px-4 border-b text-center">
                                                        <TextInput
                                                            id={`transactionDetails_${index}`}
                                                            type="text"
                                                            name="transactionDetails"
                                                            value={
                                                                item.transactionDetails
                                                            }
                                                            className="mt-1 block w-100"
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
                                                    <td className="py-2 px-4 border-b text-center">
                                                        <TextInput
                                                            id={`debit_${index}`}
                                                            type="number"
                                                            name="debit"
                                                            value={item.debit}
                                                            className="mt-1 block w-100"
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
                                                    <td className="py-2 px-4 border-b text-center">
                                                        <TextInput
                                                            id={`credit_${index}`}
                                                            type="number"
                                                            name="credit"
                                                            value={item.debit}
                                                            className="mt-1 block w-100"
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
                                                    <td className="py-2 px-4 border-b text-center">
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
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        <select
                                                            id={`transactionCategory_${index}`}
                                                            name="transactionCategory"
                                                            className="mt-1 block w-100 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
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
                                                            }}
                                                        >
                                                            <option value="">
                                                                Select
                                                            </option>
                                                            <option value="A/C Receivable">
                                                                A/C Receivable
                                                            </option>
                                                            <option value="A/C Payable">
                                                                A/C Payable
                                                            </option>
                                                            <option value="Expense">
                                                                Expense
                                                            </option>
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
                                                    <td className="py-2 px-4 border-b text-center">
                                                        <select
                                                            id={`transactionSubCategory_${index}`}
                                                            name="transactionSubCategory"
                                                            className="mt-1 block w-100 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                            value={
                                                                item.transactionSubCategory
                                                            }
                                                            required
                                                            onChange={(e) => {
                                                                const updatedDetails =
                                                                    [
                                                                        ...data.details,
                                                                    ];
                                                                updatedDetails[
                                                                    index
                                                                ].transactionSubCategory =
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
                                                                errors.details[
                                                                    index
                                                                ]
                                                                    ? errors
                                                                          .details[
                                                                          index
                                                                      ]
                                                                          .transactionSubCategory
                                                                    : ""
                                                            }
                                                            className="mt-2"
                                                        />
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        <TextInput
                                                            id={`invoiceNo_${index}`}
                                                            type="text"
                                                            name="invoiceNo"
                                                            value={
                                                                item.invoiceNo
                                                            }
                                                            className="mt-1 block w-100"
                                                            autoComplete={`invoiceNo_${index}`}
                                                            required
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
                                                    <td className="py-2 px-4 border-b text-center">
                                                        <TextInput
                                                            id={`note_${index}`}
                                                            type="text"
                                                            name="note"
                                                            value={item.note}
                                                            className="mt-1 block w-100"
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
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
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
