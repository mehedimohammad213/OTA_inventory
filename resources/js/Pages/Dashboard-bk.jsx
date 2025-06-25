import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, useForm, Link } from "@inertiajs/react";
import { useState, useEffect } from "react";
import InputLabel from "@/Components/InputLabel.jsx";
import TextInput from "@/Components/TextInput.jsx";
import PrimaryButton from "@/Components/PrimaryButton.jsx";

export default function Dashboard({
    auth,
    totalClient,
    totalVendor,
    services,
    total_pending_service,
    total_approved_service,
    total_rejected_service,

    total_payable_amount,
    total_receivable_amount,

    total_expense,

    current_balance,
    visa_payable,
    visa_receivable,

    payable_vendor_wise,
    receivable_client_wise,

    expenses,
    total_submitted_service,
}) {
    const { data, setData, get, processing, errors, reset } = useForm({
        from: "",
        to: "",
    });








    const totalSaleAmount = services.reduce((acc, service) => {
        if (service.service === "Visa") {
            return acc + Math.floor(service?.sale || 0);
        }
        return acc;
    }, 0);
    const totalSaleAmountt = services.reduce((acc, service) => {
        if (service.service === "Flight") {
            return acc + Math.floor(service?.sale || 0);
        }
        return acc;
    }, 0);

    const paymentCounts = services.reduce(
        (acc, service) => {
            if (service.service === "Visa") {
                if (service.payment_status === "Paid") {
                    acc.paid += Math.floor(service?.sale || 0);
                    acc.paidCount++;
                }
                if (service.payment_status === "Not Paid") {
                    acc.notPaid += Math.floor(service?.sale || 0);
                    acc.notPaidCount++;
                }
                if (service.payment_status === "Partial Paid") {
                    acc.partialPaid += Math.floor(service?.sale || 0);
                    acc.partialPaidCount++;
                }
            }
            return acc;
        },
        {
            paid: 0,
            notPaid: 0,
            partialPaid: 0,
            paidCount: 0,
            notPaidCount: 0,
            partialPaidCount: 0,
        }
    );
    const filteredServices = services.filter(
        (service) =>
            service?.payment_status === "Partial Paid" && service?.sale > 0
    );

    const paymentCountss = services.reduce(
        (acc, service) => {
            if (service.service === "Flight") {
                if (service.payment_status === "Paid") {
                    acc.paid += Math.floor(service?.sale || 0);
                    acc.paidCount++;
                }
                if (service.payment_status === "Not Paid") {
                    acc.notPaid += Math.floor(service?.sale || 0);
                    acc.notPaidCount++;
                }
                if (service.payment_status === "Partial Paid") {
                    acc.partialPaid += Math.floor(service?.sale || 0);
                    acc.partialPaidCount++;
                }
            }
            return acc;
        },
        {
            paid: 0,
            notPaid: 0,
            partialPaid: 0,
            paidCount: 0,
            notPaidCount: 0,
            partialPaidCount: 0,
        }
    );

    const paymentCounts1 = services.reduce(
        (acc, service) => {
            if (service.service === "Visa") {
                if (service.payment_status === "Paid") acc.paid++;
                if (service.payment_status === "Not Paid") acc.notPaid++;
                if (service.payment_status === "Partial Paid")
                    acc.partialPaid++;
            }
            return acc;
        },
        { paid: 0, notPaid: 0, partialPaid: 0 }
    );
    const paymentCounts11 = services.reduce(
        (acc, service) => {
            if (service.service === "Flight") {
                if (service.payment_status === "Paid") acc.paid++;
                if (service.payment_status === "Not Paid") acc.notPaid++;
                if (service.payment_status === "Partial Paid")
                    acc.partialPaid++;
            }
            return acc;
        },
        { paid: 0, notPaid: 0, partialPaid: 0 }
    );

    const clientNameCounts = services.reduce((acc, service) => {
        if (service?.service === "Visa") {
            const clientName = service?.client?.name || "Unknown";
            if (service?.payment_status === "Paid") {
                acc[clientName] = (acc[clientName] || 0) + 1;
            }
        }
        return acc;
    }, {});
    const clientNameCountss = services.reduce((acc, service) => {
        if (service?.service === "Flight") {
            const clientName = service?.client?.name || "Unknown";
            if (service?.payment_status === "Paid") {
                acc[clientName] = (acc[clientName] || 0) + 1;
            }
        }
        return acc;
    }, {});

    const clientNameCounts1 = services.reduce((acc, service) => {
        if (service?.service === "Visa") {
            const clientName = service?.client?.name || "Unknown";
            if (
                ["Paid", "Partial Paid", "Not Paid"].includes(
                    service?.payment_status
                )
            ) {
                acc[clientName] = (acc[clientName] || 0) + 1;
            }
        }
        return acc;
    }, {});
    const clientNameCounts11 = services.reduce((acc, service) => {
        if (service?.service === "Flight") {
            const clientName = service?.client?.name || "Unknown";
            if (
                ["Paid", "Partial Paid", "Not Paid"].includes(
                    service?.payment_status
                )
            ) {
                acc[clientName] = (acc[clientName] || 0) + 1;
            }
        }
        return acc;
    }, {});

    const clientCounts = services.reduce((acc, service) => {
        if (service?.service === "Visa") {
            const clientName = service?.client?.name || "Unknown";
            if (service?.payment_status === "Partial Paid") {
                acc[clientName] = (acc[clientName] || 0) + 1;
            }
        }
        return acc;
    }, {});
    const clientCountss = services.reduce((acc, service) => {
        if (service?.service === "Flight") {
            const clientName = service?.client?.name || "Unknown";
            if (service?.payment_status === "Partial Paid") {
                acc[clientName] = (acc[clientName] || 0) + 1;
            }
        }
        return acc;
    }, {});

    const clientCounts1 = services.reduce((acc, service) => {
        if (service?.service === "Visa") {
            const clientName = service?.client?.name || "Unknown";

            if (service?.payment_status === "Not Paid") {
                acc[clientName] = (acc[clientName] || 0) + 1;
            }

            acc[`${clientName}_amount`] =
                (acc[`${clientName}_amount`] || 0) + (service?.sale || 0);
        }
        return acc;
    }, {});
    const clientCounts11 = services.reduce((acc, service) => {
        if (service?.service === "Flight") {
            const clientName = service?.client?.name || "Unknown";

            if (service?.payment_status === "Not Paid") {
                acc[clientName] = (acc[clientName] || 0) + 1;
            }

            acc[`${clientName}_amount`] =
                (acc[`${clientName}_amount`] || 0) + (service?.sale || 0);
        }
        return acc;
    }, {});

    const renderedClientNames = new Set();
    const renderedClientNames1 = new Set();
    const renderedClientNames3 = new Set();
    const renderedClientNames4 = new Set();
    const renderedClientName5 = new Set();
    const renderedClientNames6 = new Set();
    const renderedClientNames7 = new Set();
    const renderedClientNames8 = new Set();

    const [isOpen, setIsOpen] = useState(false);
    const toggleAccordion = () => setIsOpen(!isOpen);

    const submit = (e) => {
        e.preventDefault();
        const queryParams = new URLSearchParams();
        if (data.from) queryParams.append("from", data.from);
        if (data.to) queryParams.append("to", data.to);
        get(route("dashboard") + "?" + queryParams.toString());
    };

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const fromDate = params.get("from");
        const toDate = params.get("to");

        if (fromDate && toDate) {
            setData({ from: fromDate, to: toDate });
        } else {
            const today = new Date();
            const oneMonthAgo = new Date();
            oneMonthAgo.setDate(today.getDate() - 30);

            const formatDate = (date) => date.toISOString().split("T")[0];

            setData({
                from: formatDate(oneMonthAgo),
                to: formatDate(today),
            });
        }
    }, []);
    console.log('services',services)


    return (

        
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Dashboard
                </h2>
            }
        >
            <Head title="Dashboard" />
        
            
            
            {/* dynamic-code */}
            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg pb-6">
                        {auth.user.role === "AGENT" && (
                            <div className="flex p-6 pb-0 text-center">
                                <div className="flex p-6 pb-0 font-bold">
                                    Visa Details (B2C)
                                </div>
                                <div className="w-1/3 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                    <p>Total</p>
                                    <p className="text-3xl font-bold">
                                        {(
                                            total_pending_service +
                                            total_submitted_service +
                                            total_approved_service +
                                            total_rejected_service
                                        ).toLocaleString()}
                                    </p>
                                </div>
                                <div className="w-1/3 p-4 bg-yellow-500 text-white rounded-lg">
                                    <p>Pending</p>
                                    <p className="text-3xl font-bold">
                                        {total_pending_service.toLocaleString()}
                                    </p>
                                </div>
                                <div className="w-1/3 p-4 bg-yellow-500 text-white rounded-lg ml-4">
                                    <p>Submitted</p>
                                    <p className="text-3xl font-bold">
                                        {total_submitted_service.toLocaleString()}
                                    </p>
                                </div>
                                <div className="w-1/3 p-4 bg-green-500 text-white rounded-lg ml-4">
                                    <p>Approved</p>
                                    <p className="text-3xl font-bold">
                                        {total_approved_service.toLocaleString()}
                                    </p>
                                </div>
                                <div className="w-1/3 p-4 bg-red-500 text-white rounded-lg ml-4">
                                    <p>Rejected</p>
                                    <p className="text-3xl font-bold">
                                        {total_rejected_service.toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        )}

                        {auth.user.role === "USER" && (
                            <div className="flex p-6 pb-0">
                                <div className="w-1/4 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                    <p>Total Clients:</p>
                                    <p className="text-3xl font-bold">
                                        {totalClient.toLocaleString()}
                                    </p>
                                </div>
                                <div className="w-1/4 p-4 bg-yellow-500 text-white rounded-lg">
                                    <p>Total Pending Service:</p>
                                    <p className="text-3xl font-bold">
                                        {total_pending_service.toLocaleString()}
                                    </p>
                                </div>
                                <div className="w-1/4 p-4 bg-green-500 text-white rounded-lg ml-4">
                                    <p>Total Approved Service:</p>
                                    <p className="text-3xl font-bold">
                                        {total_approved_service.toLocaleString()}
                                    </p>
                                </div>
                                <div className="w-1/4 p-4 bg-red-500 text-white rounded-lg ml-4">
                                    <p>Total Rejected Service:</p>
                                    <p className="text-3xl font-bold">
                                        {total_rejected_service.toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        )}

                        {(auth.user.role === "ADMIN" ||
                            auth.user.role === "ACCOUNTANT") && (
                            <>
                                <div className="flex p-6 space-x-4">
                                    <div className="w-1/2">
                                        <InputLabel
                                            htmlFor="name"
                                            className="invisible"
                                            value={<>To generate report</>}
                                        />
                                        <button
                                            className="bg-blue-500 text-white px-4 py-2 rounded"
                                            onClick={async () => {
                                                try {
                                                    const response =
                                                        await axios.get(
                                                            "/download-pdf"
                                                        );
                                                    if (
                                                        response.status === 200
                                                    ) {
                                                        alert(
                                                            "PDF generated and email sent successfully!"
                                                        );
                                                    }
                                                } catch (error) {
                                                    console.error(
                                                        "Error generating PDF:",
                                                        error
                                                    );
                                                    alert(
                                                        "Failed to generate PDF. Please try again."
                                                    );
                                                }
                                            }}
                                        >
                                            Generate Report
                                        </button>
                                    </div>
                                    <div className="w-1/2">
                                        <form onSubmit={submit}>
                                            <div className="flex">
                                                <div className="w-1/2 mr-4">
                                                    <InputLabel
                                                        htmlFor="name"
                                                        value={<>From</>}
                                                    />
                                                    <TextInput
                                                        id="from_date"
                                                        type="date"
                                                        name="from_date"
                                                        value={data.from}
                                                        className="mt-1 block w-full"
                                                        autoComplete="from_date"
                                                        isFocused={false}
                                                        required
                                                        onChange={(e) =>
                                                            setData(
                                                                "from",
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                    {/* <InputError
                                        message={errors.name}
                                        className="mt-2"
                                    /> */}
                                                </div>
                                                <div className="w-1/2 mr-4">
                                                    <InputLabel
                                                        htmlFor="name"
                                                        value={<>To</>}
                                                    />
                                                    <TextInput
                                                        id="to_date"
                                                        type="date"
                                                        name="to_date"
                                                        value={data.to}
                                                        className="mt-1 block w-full"
                                                        autoComplete="to_date"
                                                        isFocused={false}
                                                        required
                                                        onChange={(e) =>
                                                            setData(
                                                                "to",
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                    {/* <InputError
                                        message={errors.name}
                                        className="mt-2"
                                    /> */}
                                                </div>
                                                <div className="w-1/">
                                                    <InputLabel
                                                        htmlFor="apply"
                                                        className="invisible"
                                                        value={<>Apply</>}
                                                    />
                                                    <PrimaryButton className="bg-green-500 text-white px-4 mt-1 py-3 rounded w-full">
                                                        Apply
                                                    </PrimaryButton>
                                                </div>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                                <div className="flex p-6 pt-0 pb-0">
                                    <div className="w-full p-4 bg-green-500 text-white rounded-lg text-center">
                                        <p>Capital / Current Balance</p>
                                        <p className="text-3xl font-bold">
                                            BDT{" "}
                                            {Math.abs(
                                                current_balance
                                            ).toLocaleString()}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex p-6 pb-0">
                                    {/* <div className="w-full p-4 bg-red-500 text-white rounded-lg">
                                        <p>Total Expense</p>
                                        <p className="text-3xl font-bold">
                                            {total_expense.toLocaleString()} BDT
                                        </p>
                                    </div> */}
                                    <div className="w-full">
                                        <div
                                            className="cursor-pointer p-4 bg-blue-500 text-white font-bold rounded-t-lg flex items-center justify-between"
                                            onClick={toggleAccordion}
                                        >
                                            <span>
                                                Total Expense: BDT{" "}
                                                {new Intl.NumberFormat(
                                                    "en-GB",
                                                    {
                                                        style: "decimal",
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    }
                                                ).format(
                                                    Math.floor(
                                                        expenses.reduce(
                                                            (sum, purpose) => {
                                                                const total =
                                                                    parseFloat(
                                                                        purpose.total
                                                                    );
                                                                return isNaN(
                                                                    total
                                                                )
                                                                    ? sum
                                                                    : sum +
                                                                          total;
                                                            },
                                                            0
                                                        )
                                                    )
                                                )}{" "}
                                            </span>
                                            <span>
                                                {" "}
                                                <Link
                                                    className="bg-green-500 text-white px-4 py-2 rounded"
                                                    href={route(
                                                        "payment.index"
                                                    )}
                                                >
                                                    Details
                                                </Link>
                                            </span>
                                            {/* <span>{isOpen ? "▲" : "▼"}</span> */}
                                        </div>
                                        {/* {isOpen && ( */}
                                        <div className="p-4 bg-blue-100 text-gray-800 rounded-b-lg">
                                            <div className="overflow-x-auto overflow-y-auto h-37vh">
                                                <table className="w-full bg-white border border-gray-300">
                                                    <thead>
                                                        {expenses.length ===
                                                        0 ? (
                                                            <tr>
                                                                <td
                                                                    colSpan="3"
                                                                    className="py-2 px-4 border-b text-center"
                                                                >
                                                                    No data
                                                                </td>
                                                            </tr>
                                                        ) : (
                                                            <tr>
                                                                <th className="py-2 px-4 border-b text-center">
                                                                    Purpose
                                                                </th>
                                                                <th className="py-2 px-4 border-b text-center">
                                                                    Amount (BDT)
                                                                </th>
                                                                {/* <th className="py-2 px-4 border-b text-center">
                                                                <Link
                                                                    className="bg-yellow-500 text-white px-4 py-2 rounded"
                                                                    href={route("payment.index")}
                                                                >
                                                                    Details
                                                                </Link>
                                                            </th> */}
                                                            </tr>
                                                        )}
                                                    </thead>
                                                    <tbody>
                                                        {expenses.length === 0
                                                            ? ""
                                                            : // <tr>
                                                              //     <td colSpan="3" className="py-2 px-4 border-b text-center">
                                                              //         No data found
                                                              //     </td>
                                                              // </tr>
                                                              expenses
                                                                  .filter(
                                                                      (
                                                                          purpose
                                                                      ) =>
                                                                          parseFloat(
                                                                              purpose.total
                                                                          ) > 0
                                                                  ) // Filter out entries with total <= 0
                                                                  .map(
                                                                      (
                                                                          purpose,
                                                                          index
                                                                      ) => (
                                                                          <tr
                                                                              key={
                                                                                  index
                                                                              }
                                                                          >
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {
                                                                                      purpose.purpose
                                                                                  }
                                                                              </td>
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {purpose.total
                                                                                      .toString()
                                                                                      .replace(
                                                                                          /\B(?=(\d{3})+(?!\d))/g,
                                                                                          ","
                                                                                      )}
                                                                              </td>
                                                                              <td className="py-2 px-4 border-b text-center"></td>
                                                                          </tr>
                                                                      )
                                                                  )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                        {/* )} */}
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0 font-bold">
                                    Visa Details
                                </div>
                                <div className="flex p-6 pt-2">
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>
                                            All Visa:{" "}
                                            {(
                                                paymentCounts1.paid +
                                                paymentCounts1.partialPaid +
                                                paymentCounts1.notPaid
                                            ).toLocaleString()}{" "}
                                        </p>
                                        <p>
                                            Amount: BDT{" "}
                                            {totalSaleAmount.toLocaleString()}{" "}
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Paid: {paymentCounts1.paid} </p>
                                        <p>
                                            Amount: BDT{" "}
                                            {paymentCounts.paid.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>
                                            Partially Paid:{" "}
                                            {paymentCounts1.partialPaid}{" "}
                                        </p>
                                        <p>
                                            Amount: BDT{" "}
                                            {paymentCounts.partialPaid.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>
                                            Not Paid: {paymentCounts1.notPaid}
                                        </p>
                                        <p>
                                            Amount: BDT{" "}
                                            {paymentCounts.notPaid.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                {/* <div className="flex p-6 pb-0"> */}
                                {/* <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Visa</p>
                                        <p className="text-1xl">
                                           Vendor Due:{" "}
                                            {total_payable_amount.toLocaleString()} BDT
                                        </p>
                                        <p className="text-1xl">
                                            Client Due:{" "}
                                            {total_receivable_amount.toLocaleString()}{" "}
                                            BDT
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg">
                                        <p>Air Ticket</p>
                                        <p className="text-1xl">
                                          Vendor Due: {0} BDT
                                        </p>
                                        <p className="text-1xl">Client Due: {0} BDT</p>
                                    </div> */}
                                {/* <div className="w-1/3 p-4 bg-yellow-500 text-white rounded-lg mr-4">
                                        <p>Package</p>
                                        <p className="text-1xl">
                                            Total Payable: {totalVendor} BDT
                                        </p>
                                        <p className="text-1xl">
                                            Total Receivable: {totalVendor} BDT
                                        </p>
                                    </div>
                                    <div className="w-1/3 p-4 bg-yellow-500 text-white rounded-lg">
                                        <p>Package</p>
                                        <p className="text-1xl">
                                            Total Payable: {totalVendor} BDT
                                        </p>
                                        <p className="text-1xl">
                                            Total Receivable: {totalVendor} BDT
                                        </p>
                                    </div> */}
                                {/* </div> */}

                                <div className="flex p-6 pb-0 pt-0">
                                    <div className="w-1/2 p-4 bg-blue-100 rounded-lg mr-4">
                                        <p className="mb-1 font-bold">
                                            All Visa
                                            {/* Total Vendor Due:{" "} */}
                                            {/* <b>
                                                {total_payable_amount.toLocaleString()}{" "}
                                                BDT
                                            </b> */}
                                        </p>
                                        <div className="overflow-x-auto overflow-y-auto h-37vh">
                                            <table className="w-full bg-white border border-gray-300">
                                                <thead>
                                                    {services.length === 0 ? (
                                                        <tr>
                                                            <td
                                                                colSpan="3"
                                                                className="py-2 px-4 border-b text-center"
                                                            >
                                                                No data
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        <tr>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Name
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Count
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Amount (BDT)
                                                            </th>
                                                        </tr>
                                                    )}
                                                </thead>
                                                <tbody>
                                                    {services.length > 0
                                                        ? services
                                                              .filter(
                                                                  (service) => {
                                                                      const clientName =
                                                                          service
                                                                              ?.client
                                                                              ?.name ||
                                                                          "Unknown";
                                                                      const serviceType =
                                                                          service?.service ||
                                                                          "";

                                                                      // Only show if service is "Visa"
                                                                      if (
                                                                          serviceType !==
                                                                          "Visa"
                                                                      ) {
                                                                          return false;
                                                                      }

                                                                      // Skip duplicate client names
                                                                      if (
                                                                          renderedClientNames1.has(
                                                                              clientName
                                                                          )
                                                                      ) {
                                                                          return false;
                                                                      }

                                                                      // Mark the clientName as rendered
                                                                      renderedClientNames1.add(
                                                                          clientName
                                                                      );
                                                                      return true;
                                                                  }
                                                              )
                                                              .map(
                                                                  (
                                                                      service,
                                                                      index
                                                                  ) => {
                                                                      const clientName =
                                                                          service
                                                                              ?.client
                                                                              ?.name ||
                                                                          "Unknown";

                                                                      // Calculate total services count for the client
                                                                      const clientCount =
                                                                          clientNameCounts1[
                                                                              clientName
                                                                          ] ||
                                                                          0;

                                                                      // Calculate total payment amount for the client
                                                                      const totalPaymentAmount =
                                                                          services
                                                                              .filter(
                                                                                  (
                                                                                      s
                                                                                  ) =>
                                                                                      s
                                                                                          ?.client
                                                                                          ?.name ===
                                                                                          clientName &&
                                                                                      s?.service ===
                                                                                          "Visa"
                                                                              ) // Ensure service is "Visa"
                                                                              .reduce(
                                                                                  (
                                                                                      sum,
                                                                                      s
                                                                                  ) =>
                                                                                      sum +
                                                                                      (parseInt(
                                                                                          s?.sale
                                                                                      ) ||
                                                                                          0),
                                                                                  0
                                                                              ); // Convert sale to integer safely

                                                                      if (
                                                                          clientCount ===
                                                                          0
                                                                      ) {
                                                                          return null;
                                                                      }

                                                                      return (
                                                                          <tr
                                                                              key={
                                                                                  index
                                                                              }
                                                                          >
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {
                                                                                      clientName
                                                                                  }
                                                                              </td>
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {
                                                                                      clientCount
                                                                                  }
                                                                              </td>
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {totalPaymentAmount.toLocaleString(
                                                                                      "en-BD"
                                                                                  )}
                                                                              </td>
                                                                          </tr>
                                                                      );
                                                                  }
                                                              )
                                                        : ""}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-100 rounded-lg">
                                        <p className="mb-1 font-bold">
                                            Paid
                                            {/* Total Client Due:{" "} */}
                                            {/* <b>
                                                {total_receivable_amount.toLocaleString()}{" "}
                                                BDT
                                            </b> */}
                                        </p>
                                        <div className="overflow-x-auto overflow-y-auto h-37vh">
                                            <table className="w-full bg-white border border-gray-300">
                                                <thead>
                                                    {services.filter(
                                                        (service) =>
                                                            service?.payment_status ===
                                                                "Paid" &&
                                                            service?.sale > 0 &&
                                                            service?.service ===
                                                                "Visa"
                                                    ).length === 0 ? (
                                                        <tr>
                                                            <td
                                                                colSpan="3"
                                                                className="py-2 px-4 border-b text-center"
                                                            >
                                                                No data
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        <tr>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Name
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Count
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Amount (BDT)
                                                            </th>
                                                        </tr>
                                                    )}
                                                </thead>
                                                <tbody>
                                                    {services.filter(
                                                        (service) =>
                                                            service?.payment_status ===
                                                                "Paid" &&
                                                            service?.sale > 0 &&
                                                            service?.service ===
                                                                "Visa"
                                                    ).length === 0
                                                        ? ""
                                                        : services
                                                              .filter(
                                                                  (service) =>
                                                                      service?.payment_status ===
                                                                          "Paid" &&
                                                                      service?.service ===
                                                                          "Visa"
                                                              ) // Filter for "Paid" and "Visa" services
                                                              .reduce(
                                                                  (
                                                                      acc,
                                                                      service
                                                                  ) => {
                                                                      const clientName =
                                                                          service
                                                                              ?.client
                                                                              ?.name ||
                                                                          "Unknown";

                                                                      // Skip duplicate client names
                                                                      if (
                                                                          acc.some(
                                                                              (
                                                                                  item
                                                                              ) =>
                                                                                  item.clientName ===
                                                                                  clientName
                                                                          )
                                                                      ) {
                                                                          return acc;
                                                                      }

                                                                      // Accumulate total payment for the client
                                                                      const clientCount =
                                                                          clientNameCounts[
                                                                              clientName
                                                                          ] ||
                                                                          0;
                                                                      const totalPaymentAmount =
                                                                          services
                                                                              .filter(
                                                                                  (
                                                                                      s
                                                                                  ) =>
                                                                                      s
                                                                                          ?.client
                                                                                          ?.name ===
                                                                                          clientName &&
                                                                                      s?.payment_status ===
                                                                                          "Paid" &&
                                                                                      s?.service ===
                                                                                          "Visa"
                                                                              )
                                                                              .reduce(
                                                                                  (
                                                                                      sum,
                                                                                      s
                                                                                  ) =>
                                                                                      sum +
                                                                                      (parseInt(
                                                                                          s?.sale
                                                                                      ) ||
                                                                                          0),
                                                                                  0
                                                                              ); // Sum the payments

                                                                      if (
                                                                          clientCount >
                                                                          0
                                                                      ) {
                                                                          acc.push(
                                                                              {
                                                                                  clientName,
                                                                                  clientCount,
                                                                                  totalPaymentAmount,
                                                                              }
                                                                          );
                                                                      }
                                                                      return acc;
                                                                  },
                                                                  []
                                                              ) // Reduce to accumulate data for each client
                                                              .map(
                                                                  (
                                                                      item,
                                                                      index
                                                                  ) => {
                                                                      const {
                                                                          clientName,
                                                                          clientCount,
                                                                          totalPaymentAmount,
                                                                      } = item;

                                                                      return (
                                                                          <tr
                                                                              key={
                                                                                  index
                                                                              }
                                                                          >
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {
                                                                                      clientName
                                                                                  }
                                                                              </td>
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {
                                                                                      clientCount
                                                                                  }
                                                                              </td>
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {Math.floor(
                                                                                      totalPaymentAmount
                                                                                  ).toLocaleString(
                                                                                      "en-BD"
                                                                                  )}{" "}
                                                                                  {/* Show total payment as integer */}
                                                                              </td>
                                                                          </tr>
                                                                      );
                                                                  }
                                                              )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/2 p-4 bg-blue-100 rounded-lg mr-4">
                                        <p className="mb-1 font-bold">
                                            Total Collection:{" "}
                                            <b>
                                                {/* Format the total credit amount for service "Visa" with commas and two decimals */}
                                                BDT{" "}
                                                {new Intl.NumberFormat(
                                                    "en-BD",
                                                    {
                                                        style: "decimal",
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    }
                                                ).format(
                                                    services
                                                        .filter(
                                                            (client) =>
                                                                client.service ===
                                                                    "Visa" &&
                                                                (client.payment_status ===
                                                                    "Paid" ||
                                                                    client.payment_status ===
                                                                        "Partial Paid")
                                                        ) // Filter clients by Visa service and payment status
                                                        .reduce(
                                                            (total, client) =>
                                                                total +
                                                                (parseFloat(
                                                                    client.sale
                                                                ) || 0),
                                                            0
                                                        )
                                                )}
                                            </b>
                                        </p>
                                        <div className="overflow-x-auto overflow-y-auto h-37vh">
                                            <table className="w-full bg-white border border-gray-300">
                                                <thead>
                                                    {services.filter(
                                                        (service) =>
                                                            (service?.payment_status ===
                                                                "Paid" ||
                                                                service?.payment_status ===
                                                                    "Partial Paid") &&
                                                            service?.sale > 0 &&
                                                            service?.service ===
                                                                "Visa"
                                                    ).length === 0 ? (
                                                        //                                           ''
                                                        // {services.length > 0 ? (
                                                        <tr>
                                                            <td
                                                                colSpan="2"
                                                                className="py-2 px-4 border-b text-center"
                                                            >
                                                                No data
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        <tr>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Client
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Amount (BDT)
                                                            </th>
                                                        </tr>
                                                    )}
                                                </thead>
                                                <tbody>
                                                    {services.length === 0
                                                        ? ""
                                                        : services
                                                              .filter(
                                                                  (client) =>
                                                                      parseFloat(
                                                                          client.sale
                                                                      ) > 0 &&
                                                                      client.service ===
                                                                          "Visa" &&
                                                                      (client.payment_status ===
                                                                          "Paid" ||
                                                                          client.payment_status ===
                                                                              "Partial Paid")
                                                              )
                                                              .map(
                                                                  (
                                                                      client,
                                                                      index
                                                                  ) => (
                                                                      <tr
                                                                          key={
                                                                              index
                                                                          }
                                                                      >
                                                                          <td className="py-2 px-4 border-b text-center">
                                                                              {
                                                                                  client
                                                                                      .client
                                                                                      .name
                                                                              }
                                                                          </td>
                                                                          <td className="py-2 px-4 border-b text-center">
                                                                              {/* Format client sale amount with commas */}
                                                                              {new Intl.NumberFormat(
                                                                                  "en-BD",
                                                                                  {
                                                                                      style: "decimal",
                                                                                      minimumFractionDigits: 2,
                                                                                      maximumFractionDigits: 2,
                                                                                  }
                                                                              ).format(
                                                                                  parseFloat(
                                                                                      client.sale
                                                                                  ) ||
                                                                                      0
                                                                              )}
                                                                          </td>
                                                                      </tr>
                                                                  )
                                                              )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-100 rounded-lg">
                                        <p className="mb-1 font-bold">
                                            Not Paid
                                            {/* Total Client Due:{" "} */}
                                            {/* <b>
                                                {total_receivable_amount.toLocaleString()}{" "}
                                                BDT
                                            </b> */}
                                        </p>
                                        <div className="overflow-x-auto overflow-y-auto h-37vh">
                                            <table className="w-full bg-white border border-gray-300">
                                                <thead>
                                                    {services.filter(
                                                        (service) =>
                                                            service?.payment_status ===
                                                                "Not Paid" &&
                                                            service?.sale > 0 &&
                                                            service?.service ===
                                                                "Visa"
                                                    ).length === 0 ? (
                                                        <tr>
                                                            <td
                                                                colSpan="3"
                                                                className="py-2 px-4 border-b text-center"
                                                            >
                                                                No data
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        <tr>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Name
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Count
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Amount (BDT)
                                                            </th>
                                                        </tr>
                                                    )}
                                                </thead>
                                                <tbody>
                                                    {services.filter(
                                                        (service) =>
                                                            service?.payment_status ===
                                                                "Not Paid" &&
                                                            service?.sale > 0 &&
                                                            service?.service ===
                                                                "Visa"
                                                    ).length === 0
                                                        ? "" // If no "Not Paid" Visa services, render nothing
                                                        : services
                                                              .filter(
                                                                  (service) =>
                                                                      service?.payment_status ===
                                                                          "Not Paid" &&
                                                                      service?.service ===
                                                                          "Visa"
                                                              ) // Filter for "Not Paid" and "Visa" services
                                                              .reduce(
                                                                  (
                                                                      acc,
                                                                      service
                                                                  ) => {
                                                                      const clientName =
                                                                          service
                                                                              ?.client
                                                                              ?.name ||
                                                                          "Unknown";

                                                                      // Skip if client is already added to the accumulator
                                                                      if (
                                                                          acc.some(
                                                                              (
                                                                                  item
                                                                              ) =>
                                                                                  item.clientName ===
                                                                                  clientName
                                                                          )
                                                                      ) {
                                                                          return acc;
                                                                      }

                                                                      // Sum all the payments for this client with "Not Paid" and "Visa" service
                                                                      const totalPaymentAmount =
                                                                          services
                                                                              .filter(
                                                                                  (
                                                                                      s
                                                                                  ) =>
                                                                                      s
                                                                                          ?.client
                                                                                          ?.name ===
                                                                                          clientName &&
                                                                                      s?.payment_status ===
                                                                                          "Not Paid" &&
                                                                                      s?.service ===
                                                                                          "Visa"
                                                                              )
                                                                              .reduce(
                                                                                  (
                                                                                      sum,
                                                                                      s
                                                                                  ) =>
                                                                                      sum +
                                                                                      (parseInt(
                                                                                          s?.sale
                                                                                      ) ||
                                                                                          0),
                                                                                  0
                                                                              ); // Safely sum the sale values

                                                                      const clientCount =
                                                                          services.filter(
                                                                              (
                                                                                  s
                                                                              ) =>
                                                                                  s
                                                                                      ?.client
                                                                                      ?.name ===
                                                                                      clientName &&
                                                                                  s?.payment_status ===
                                                                                      "Not Paid" &&
                                                                                  s?.service ===
                                                                                      "Visa"
                                                                          ).length;

                                                                      if (
                                                                          clientCount >
                                                                          0
                                                                      ) {
                                                                          acc.push(
                                                                              {
                                                                                  clientName,
                                                                                  clientCount,
                                                                                  totalPaymentAmount,
                                                                              }
                                                                          );
                                                                      }
                                                                      return acc;
                                                                  },
                                                                  []
                                                              ) // Use reduce to accumulate each client's data
                                                              .map(
                                                                  (
                                                                      item,
                                                                      index
                                                                  ) => {
                                                                      const {
                                                                          clientName,
                                                                          clientCount,
                                                                          totalPaymentAmount,
                                                                      } = item;

                                                                      return (
                                                                          <tr
                                                                              key={
                                                                                  index
                                                                              }
                                                                          >
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {
                                                                                      clientName
                                                                                  }
                                                                              </td>
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {
                                                                                      clientCount
                                                                                  }
                                                                              </td>{" "}
                                                                              {/* Display the count of "Not Paid" services */}
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {Math.floor(
                                                                                      totalPaymentAmount
                                                                                  ).toLocaleString(
                                                                                      "en-BD"
                                                                                  )}{" "}
                                                                                  {/* Format the total payment as integer */}
                                                                              </td>
                                                                          </tr>
                                                                      );
                                                                  }
                                                              )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0 font-bold">
                                    Flight Details
                                </div>
                                <div className="flex p-6 pt-2">
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>
                                            All Flight:{" "}
                                            {(
                                                paymentCounts11.paid +
                                                paymentCounts11.partialPaid +
                                                paymentCounts11.notPaid
                                            ).toLocaleString()}{" "}
                                        </p>
                                        <p>
                                            Amount: BDT{" "}
                                            {totalSaleAmountt.toLocaleString()}{" "}
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Paid: {paymentCounts11.paid} </p>
                                        <p>
                                            Amount: BDT{" "}
                                            {paymentCountss.paid.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>
                                            Partially Paid:{" "}
                                            {paymentCounts11.partialPaid}{" "}
                                        </p>
                                        <p>
                                            Amount: BDT{" "}
                                            {paymentCountss.partialPaid.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>
                                            Not Paid: {paymentCounts11.notPaid}
                                        </p>
                                        <p>
                                            Amount: BDT{" "}
                                            {paymentCountss.notPaid.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0 pt-0">
                                    <div className="w-1/2 p-4 bg-blue-100 rounded-lg mr-4">
                                        <p className="mb-1 font-bold">
                                            All Flight
                                        </p>
                                        <div className="overflow-x-auto overflow-y-auto h-37vh">
                                            <table className="w-full bg-white border border-gray-300">
                                                <thead>
                                                    {services.length === 0 ? (
                                                        <tr>
                                                            <td
                                                                colSpan="3"
                                                                className="py-2 px-4 border-b text-center"
                                                            >
                                                                No data
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        <tr>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Name
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Count
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Amount (BDT)
                                                            </th>
                                                        </tr>
                                                    )}
                                                </thead>
                                                <tbody>
                                                    {services.filter(
                                                        (service) =>
                                                            service?.service ===
                                                                "Flight" &&
                                                            service?.sale > 0
                                                    ).length === 0
                                                        ? "" // If no "Flight" services, render nothing
                                                        : services
                                                              .filter(
                                                                  (service) =>
                                                                      service?.service ===
                                                                      "Flight"
                                                              ) // Filter for "Flight" services only
                                                              .reduce(
                                                                  (
                                                                      acc,
                                                                      service
                                                                  ) => {
                                                                      const clientName =
                                                                          service
                                                                              ?.client
                                                                              ?.name ||
                                                                          "Unknown";

                                                                      // Skip if client is already added to the accumulator
                                                                      if (
                                                                          acc.some(
                                                                              (
                                                                                  item
                                                                              ) =>
                                                                                  item.clientName ===
                                                                                  clientName
                                                                          )
                                                                      ) {
                                                                          return acc;
                                                                      }

                                                                      // Sum all the payments for this client with "Flight" service
                                                                      const totalPaymentAmount =
                                                                          services
                                                                              .filter(
                                                                                  (
                                                                                      s
                                                                                  ) =>
                                                                                      s
                                                                                          ?.client
                                                                                          ?.name ===
                                                                                          clientName &&
                                                                                      s?.service ===
                                                                                          "Flight"
                                                                              )
                                                                              .reduce(
                                                                                  (
                                                                                      sum,
                                                                                      s
                                                                                  ) =>
                                                                                      sum +
                                                                                      (parseInt(
                                                                                          s?.sale
                                                                                      ) ||
                                                                                          0),
                                                                                  0
                                                                              ); // Sum the sale values for this client

                                                                      const clientCount =
                                                                          services.filter(
                                                                              (
                                                                                  s
                                                                              ) =>
                                                                                  s
                                                                                      ?.client
                                                                                      ?.name ===
                                                                                      clientName &&
                                                                                  s?.service ===
                                                                                      "Flight"
                                                                          ).length;

                                                                      if (
                                                                          clientCount >
                                                                          0
                                                                      ) {
                                                                          acc.push(
                                                                              {
                                                                                  clientName,
                                                                                  clientCount,
                                                                                  totalPaymentAmount,
                                                                              }
                                                                          );
                                                                      }
                                                                      return acc;
                                                                  },
                                                                  []
                                                              ) // Use reduce to accumulate each client's data
                                                              .map(
                                                                  (
                                                                      item,
                                                                      index
                                                                  ) => {
                                                                      const {
                                                                          clientName,
                                                                          clientCount,
                                                                          totalPaymentAmount,
                                                                      } = item;

                                                                      return (
                                                                          <tr
                                                                              key={
                                                                                  index
                                                                              }
                                                                          >
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {
                                                                                      clientName
                                                                                  }
                                                                              </td>
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {
                                                                                      clientCount
                                                                                  }
                                                                              </td>{" "}
                                                                              {/* Display count of "Flight" services */}
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {Math.floor(
                                                                                      totalPaymentAmount
                                                                                  ).toLocaleString(
                                                                                      "en-BD"
                                                                                  )}{" "}
                                                                                  {/* Format the total payment as integer */}
                                                                              </td>
                                                                          </tr>
                                                                      );
                                                                  }
                                                              )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-100 rounded-lg">
                                        <p className="mb-1 font-bold">Paid</p>
                                        <div className="overflow-x-auto overflow-y-auto h-37vh">
                                            <table className="w-full bg-white border border-gray-300">
                                                <thead>
                                                    {services.filter(
                                                        (service) =>
                                                            service?.payment_status ===
                                                                "Paid" &&
                                                            service?.sale > 0 &&
                                                            service?.service ===
                                                                "Flight"
                                                    ).length === 0 ? (
                                                        <tr>
                                                            <td
                                                                colSpan="3"
                                                                className="py-2 px-4 border-b text-center"
                                                            >
                                                                No data
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        <tr>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Name
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Count
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Amount (BDT)
                                                            </th>
                                                        </tr>
                                                    )}
                                                </thead>
                                                <tbody>
                                                    {services.filter(
                                                        (service) =>
                                                            service?.payment_status ===
                                                                "Paid" &&
                                                            service?.sale > 0 &&
                                                            service?.service ===
                                                                "Flight"
                                                    ).length === 0
                                                        ? "" // If no "Flight" services with "Paid" status, render nothing
                                                        : services
                                                              .filter(
                                                                  (service) =>
                                                                      service?.payment_status ===
                                                                          "Paid" &&
                                                                      service?.service ===
                                                                          "Flight"
                                                              ) // Filter for "Paid" and "Flight"
                                                              .reduce(
                                                                  (
                                                                      acc,
                                                                      service
                                                                  ) => {
                                                                      const clientName =
                                                                          service
                                                                              ?.client
                                                                              ?.name ||
                                                                          "Unknown";

                                                                      // Skip if the client has already been added to the accumulator
                                                                      const existingClient =
                                                                          acc.find(
                                                                              (
                                                                                  item
                                                                              ) =>
                                                                                  item.clientName ===
                                                                                  clientName
                                                                          );
                                                                      if (
                                                                          existingClient
                                                                      ) {
                                                                          existingClient.totalPaymentAmount +=
                                                                              service?.sale ||
                                                                              0; // Add the sale amount to the existing total
                                                                          existingClient.clientCount += 1; // Increment the count for this client
                                                                      } else {
                                                                          // If client doesn't exist in the accumulator, create a new entry
                                                                          acc.push(
                                                                              {
                                                                                  clientName,
                                                                                  clientCount: 1, // Start with 1 service for this client
                                                                                  totalPaymentAmount:
                                                                                      service?.sale ||
                                                                                      0, // Set the initial sale amount
                                                                              }
                                                                          );
                                                                      }

                                                                      return acc;
                                                                  },
                                                                  []
                                                              ) // Use reduce to accumulate each client's data
                                                              .map(
                                                                  (
                                                                      item,
                                                                      index
                                                                  ) => {
                                                                      const {
                                                                          clientName,
                                                                          clientCount,
                                                                          totalPaymentAmount,
                                                                      } = item;

                                                                      return (
                                                                          <tr
                                                                              key={
                                                                                  index
                                                                              }
                                                                          >
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {
                                                                                      clientName
                                                                                  }
                                                                              </td>
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {
                                                                                      clientCount
                                                                                  }
                                                                              </td>{" "}
                                                                              {/* Display count of "Flight" services */}
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {Math.floor(
                                                                                      totalPaymentAmount
                                                                                  ).toLocaleString(
                                                                                      "en-BD"
                                                                                  )}{" "}
                                                                                  {/* Format the total payment as integer */}
                                                                              </td>
                                                                          </tr>
                                                                      );
                                                                  }
                                                              )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/2 p-4 bg-blue-100 rounded-lg mr-4">
                                        <p className="mb-1 font-bold">
                                            Total Collection:{" "}
                                            <b>
                                                {/* Format the total credit amount for service "Visa" with commas and two decimals */}
                                                BDT{" "}
                                                {new Intl.NumberFormat(
                                                    "en-BD",
                                                    {
                                                        style: "decimal",
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    }
                                                ).format(
                                                    services
                                                        .filter(
                                                            (client) =>
                                                                client.service ===
                                                                    "Flight" &&
                                                                (client.payment_status ===
                                                                    "Paid" ||
                                                                    client.payment_status ===
                                                                        "Partial Paid")
                                                        ) // Filter clients by Flight service and payment status
                                                        .reduce(
                                                            (total, client) =>
                                                                total +
                                                                (parseFloat(
                                                                    client.sale
                                                                ) || 0),
                                                            0
                                                        )
                                                )}
                                            </b>
                                        </p>
                                        <div className="overflow-x-auto overflow-y-auto h-37vh">
                                            <table className="w-full bg-white border border-gray-300">
                                                <thead>
                                                    {services.filter(
                                                        (service) =>
                                                            (service?.payment_status ===
                                                                "Paid" ||
                                                                service?.payment_status ===
                                                                    "Partial Paid") &&
                                                            service?.sale > 0 &&
                                                            service?.service ===
                                                                "Flight"
                                                    ).length === 0 ? (
                                                        <tr>
                                                            <td
                                                                colSpan="2"
                                                                className="py-2 px-4 border-b text-center"
                                                            >
                                                                No data
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        <tr>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Client
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Amount (BDT)
                                                            </th>
                                                        </tr>
                                                    )}
                                                </thead>
                                                <tbody>
                                                    {services.length === 0
                                                        ? ""
                                                        : services
                                                              .filter(
                                                                  (client) =>
                                                                      parseFloat(
                                                                          client.sale
                                                                      ) > 0 &&
                                                                      client.service ===
                                                                          "Flight" &&
                                                                      (client.payment_status ===
                                                                          "Paid" ||
                                                                          client.payment_status ===
                                                                              "Partial Paid")
                                                              )
                                                              .map(
                                                                  (
                                                                      client,
                                                                      index
                                                                  ) => (
                                                                      <tr
                                                                          key={
                                                                              index
                                                                          }
                                                                      >
                                                                          <td className="py-2 px-4 border-b text-center">
                                                                              {
                                                                                  client
                                                                                      .client
                                                                                      .name
                                                                              }
                                                                          </td>
                                                                          <td className="py-2 px-4 border-b text-center">
                                                                              {/* Format client sale amount with commas */}
                                                                              {new Intl.NumberFormat(
                                                                                  "en-BD",
                                                                                  {
                                                                                      style: "decimal",
                                                                                      minimumFractionDigits: 2,
                                                                                      maximumFractionDigits: 2,
                                                                                  }
                                                                              ).format(
                                                                                  parseFloat(
                                                                                      client.sale
                                                                                  ) ||
                                                                                      0
                                                                              )}
                                                                          </td>
                                                                      </tr>
                                                                  )
                                                              )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-100 rounded-lg">
                                        <p className="mb-1 font-bold">
                                            Not Paid
                                        </p>
                                        <div className="overflow-x-auto overflow-y-auto h-37vh">
                                            <table className="w-full bg-white border border-gray-300">
                                                <thead>
                                                    {services.filter(
                                                        (service) =>
                                                            service?.payment_status ===
                                                                "Not Paid" &&
                                                            service?.sale > 0 &&
                                                            service?.service ===
                                                                "Flight"
                                                    ).length === 0 ? (
                                                        <tr>
                                                            <td
                                                                colSpan="3"
                                                                className="py-2 px-4 border-b text-center"
                                                            >
                                                                No data
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        <tr>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Name
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Count
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Amount (BDT)
                                                            </th>
                                                        </tr>
                                                    )}
                                                </thead>
                                                <tbody>
                                                    {services.filter(
                                                        (service) =>
                                                            service?.payment_status ===
                                                                "Not Paid" &&
                                                            service?.sale > 0 &&
                                                            service?.service ===
                                                                "Flight"
                                                    ).length === 0
                                                        ? "" // If no "Flight" services with "Not Paid" status, render nothing
                                                        : services
                                                              .filter(
                                                                  (service) =>
                                                                      service?.payment_status ===
                                                                          "Not Paid" &&
                                                                      service?.service ===
                                                                          "Flight"
                                                              ) // Filter for "Flight" services that are "Not Paid"
                                                              .reduce(
                                                                  (
                                                                      acc,
                                                                      service
                                                                  ) => {
                                                                      const clientName =
                                                                          service
                                                                              ?.client
                                                                              ?.name ||
                                                                          "Unknown";

                                                                      // Skip if the client has already been added to the accumulator
                                                                      if (
                                                                          acc.some(
                                                                              (
                                                                                  item
                                                                              ) =>
                                                                                  item.clientName ===
                                                                                  clientName
                                                                          )
                                                                      ) {
                                                                          return acc;
                                                                      }

                                                                      // Sum all the "sale" values for this client with "Flight" service
                                                                      const totalPaymentAmount =
                                                                          services
                                                                              .filter(
                                                                                  (
                                                                                      s
                                                                                  ) =>
                                                                                      s
                                                                                          ?.client
                                                                                          ?.name ===
                                                                                          clientName &&
                                                                                      s?.service ===
                                                                                          "Flight" &&
                                                                                      s?.payment_status ===
                                                                                          "Not Paid"
                                                                              )
                                                                              .reduce(
                                                                                  (
                                                                                      sum,
                                                                                      s
                                                                                  ) =>
                                                                                      sum +
                                                                                      (parseInt(
                                                                                          s?.sale
                                                                                      ) ||
                                                                                          0),
                                                                                  0
                                                                              ); // Sum the sale values for this client

                                                                      const clientCount =
                                                                          services.filter(
                                                                              (
                                                                                  s
                                                                              ) =>
                                                                                  s
                                                                                      ?.client
                                                                                      ?.name ===
                                                                                      clientName &&
                                                                                  s?.service ===
                                                                                      "Flight" &&
                                                                                  s?.payment_status ===
                                                                                      "Not Paid"
                                                                          ).length;

                                                                      if (
                                                                          clientCount >
                                                                          0
                                                                      ) {
                                                                          acc.push(
                                                                              {
                                                                                  clientName,
                                                                                  clientCount,
                                                                                  totalPaymentAmount,
                                                                              }
                                                                          );
                                                                      }
                                                                      return acc;
                                                                  },
                                                                  []
                                                              ) // Use reduce to accumulate each client's data
                                                              .map(
                                                                  (
                                                                      item,
                                                                      index
                                                                  ) => {
                                                                      const {
                                                                          clientName,
                                                                          clientCount,
                                                                          totalPaymentAmount,
                                                                      } = item;

                                                                      return (
                                                                          <tr
                                                                              key={
                                                                                  index
                                                                              }
                                                                          >
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {
                                                                                      clientName
                                                                                  }
                                                                              </td>
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {
                                                                                      clientCount
                                                                                  }
                                                                              </td>{" "}
                                                                              {/* Display count of "Flight" services */}
                                                                              <td className="py-2 px-4 border-b text-center">
                                                                                  {Math.floor(
                                                                                      totalPaymentAmount
                                                                                  ).toLocaleString(
                                                                                      "en-BD"
                                                                                  )}{" "}
                                                                                  {/* Format the total payment as integer */}
                                                                              </td>
                                                                          </tr>
                                                                      );
                                                                  }
                                                              )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0"></div>
                            </>
                        )}

                        {/* {auth.user.role === "ACCOUNTANT" && (
                            <>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Total Client:</p>
                                        <p className="text-3xl font-bold">
                                            {totalClient.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg">
                                        <p>Total Vendor:</p>
                                        <p className="text-3xl font-bold">
                                            {totalVendor.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/2 p-4 bg-yellow-500 text-white rounded-lg mr-4">
                                        <p>Total Pending Service:</p>
                                        <p className="text-3xl font-bold">
                                            {total_pending_service.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-green-500 text-white rounded-lg">
                                        <p>Total Approved Service:</p>
                                        <p className="text-3xl font-bold">
                                            {total_approved_service.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="w-1/2 p-4 bg-red-500 text-white rounded-lg ml-4">
                                        <p>Total Rejected Service:</p>
                                        <p className="text-3xl font-bold">
                                            {total_rejected_service.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/3 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Total Payable Amount:</p>
                                        <p className="text-3xl font-bold">
                                            {total_payable_amount.toLocaleString()}{" "}
                                            BDT
                                        </p>
                                    </div>
                                    <div className="w-1/3 p-4 bg-green-500 text-white rounded-lg">
                                        <p>Total Receivable Amount:</p>
                                        <p className="text-3xl font-bold">
                                            {total_receivable_amount.toLocaleString()}{" "}
                                            BDT
                                        </p>
                                    </div>
                                    <div className="w-1/3 p-4 bg-red-500 text-white rounded-lg ml-4">
                                        <p>Total Expense:</p>
                                        <p className="text-3xl font-bold">
                                            {total_expense.toLocaleString()} BDT
                                        </p>
                                    </div>
                                </div>
                            </>
                        )} */}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
