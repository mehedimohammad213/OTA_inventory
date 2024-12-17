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
}) {
    // console.log(expenses);
    const { data, setData, get, processing, errors, reset } = useForm({
        from: "",
        to: "",
    });
    useEffect(() => {
        console.log("Services:", services); // Logs the services object whenever it changes
    }, [services]);

   // Calculate total sale amount
const totalSaleAmount = services.reduce((acc, service) => {
    return acc + Math.floor(service?.sale || 0);
  }, 0);

 // Calculate total amounts for Paid, Not Paid, and Partial Paid
 const paymentCounts = services.reduce(
    (acc, service) => {
      // Check payment status and sum amounts accordingly
      if (service.payment_status === 'Paid') {
        acc.paid += Math.floor(service?.sale || 0);  // Add to 'Paid' total
        acc.paidCount++; // Increase 'Paid' count
      }
      if (service.payment_status === 'Not Paid') {
        acc.notPaid += Math.floor(service?.sale || 0);  // Add to 'Not Paid' total
        acc.notPaidCount++; // Increase 'Not Paid' count
      }
      if (service.payment_status === 'Partial Paid') {
        acc.partialPaid += Math.floor(service?.sale || 0);  // Add to 'Partial Paid' total
        acc.partialPaidCount++; // Increase 'Partial Paid' count
      }
      return acc;
    },
    { paid: 0, notPaid: 0, partialPaid: 0, paidCount: 0, notPaidCount: 0, partialPaidCount: 0 }
  );

  const paymentCounts1 = services.reduce(
    (acc, service) => {
      if (service.payment_status === 'Paid') acc.paid++;
      if (service.payment_status === 'Not Paid') acc.notPaid++;
      if (service.payment_status === 'Partial Paid') acc.partialPaid++;
      return acc;
    },
    { paid: 0, notPaid: 0, partialPaid: 0 }
  );

const clientNameCounts = services.reduce((acc, service) => {
    const clientName = service?.client?.name || "Unknown";

    // Count only "Paid" services
    if (service?.payment_status === "Paid") {
      acc[clientName] = (acc[clientName] || 0) + 1;
    }

    return acc;
  }, {});
const clientNameCounts1 = services.reduce((acc, service) => {
    const clientName = service?.client?.name || "Unknown";

    // Count only "visa" services
    if (service?.payment_status === "Paid" || service?.payment_status === "Partial Paid"  || service?.payment_status === "Not Paid" ) {
      acc[clientName] = (acc[clientName] || 0) + 1;
    }

    return acc;
  }, {});
  const clientCounts = services.reduce((acc, service) => {
    const clientName = service?.client?.name || "Unknown";

    // Count  with "Partial Paid" status
    if (service?.payment_status === "Partial Paid") {
        acc[clientName] = (acc[clientName] || 0) + 1;
      }

      return acc;
    }, {});
    const clientCounts1 = services.reduce((acc, service) => {
        const clientName = service?.client?.name || "Unknown";

        // Count occurrences for each client with "Not Paid" status
        if (service?.payment_status === "Not Paid") {
          acc[clientName] = (acc[clientName] || 0) + 1;
        }

        acc[`${clientName}_amount`] =
          (acc[`${clientName}_amount`] || 0) + (service?.sale || 0);

        return acc;
      }, {});

  const renderedClientNames = new Set();
  const renderedClientNames1 = new Set();
  const renderedClientNames3 = new Set();
  const renderedClientNames4 = new Set();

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

            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg pb-6">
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
                        {auth.user.role === "ACCOUNTANT" && (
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
                        )}
                        {auth.user.role === "ADMIN" && (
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
                                        BDT {Math.abs(current_balance).toLocaleString()}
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
            Total Expense:{" "}
            {new Intl.NumberFormat("en-GB").format(
                Math.floor(
                    expenses.reduce((sum, purpose) => {
                        const total = Number(purpose.total);
                        return isNaN(total) ? sum : sum + total;
                    }, 0)
                )
            )}{" "}
            BDT
        </span>
        <span> <Link
                                                                    className="bg-green-500 text-white px-4 py-2 rounded"
                                                                    href={route("payment.index")}
                                                                >
                                                                    Details
                                                                </Link></span>
                                            {/* <span>{isOpen ? "▲" : "▼"}</span> */}
                                        </div>
                                        {/* {isOpen && ( */}
                                            <div className="p-4 bg-blue-100 text-gray-800 rounded-b-lg">
                                                <div className="overflow-x-auto overflow-y-auto h-37vh">
                                                    <table className="w-full bg-white border border-gray-300">
                                                        <thead>
                                                        {expenses.length === 0 ? (
    <tr>
        <td colSpan="3" className="py-2 px-4 border-b text-center">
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
                                                        {expenses.length === 0 ? (
                                                        ''
    // <tr>
    //     <td colSpan="3" className="py-2 px-4 border-b text-center">
    //         No data found
    //     </td>
    // </tr>
) : (
    expenses
    .filter(purpose => parseFloat(purpose.total) > 0) // Filter out entries with total <= 0
    .map((purpose, index) => (
      <tr key={index}>
        <td className="py-2 px-4 border-b text-center">
          {purpose.purpose}
        </td>
        <td className="py-2 px-4 border-b text-center">
          {purpose.total
            .toString()
            .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
        </td>
        <td className="py-2 px-4 border-b text-center"></td>
      </tr>
    ))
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
                                        <p>All Visa:                      {(
                                                paymentCounts1.paid + paymentCounts1.partialPaid + paymentCounts1.notPaid
                                            ).toLocaleString()}{" "}</p>
                                        <p>Amount: BDT {" "}{totalSaleAmount.toLocaleString()}  </p>

                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Paid: {paymentCounts1.paid} </p>
                                        <p>Amount: BDT {" "}{paymentCounts.paid.toLocaleString()}</p>

                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Partially Paid: {paymentCounts1.partialPaid} </p>
                                        <p>Amount: BDT {" "}{paymentCounts.partialPaid.toLocaleString()}</p>

                                    </div>
                                    <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Not Paid: {paymentCounts1.notPaid}</p>
                                        <p>Amount: BDT {" "}{paymentCounts.notPaid.toLocaleString()}</p>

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
        <td colSpan="3" className="py-2 px-4 border-b text-center">
            No data
        </td>
    </tr>
) : (
                                                <tr>
                                                <th className="py-2 px-4 border-b text-center">Name</th>
                                                <th className="py-2 px-4 border-b text-center">Count</th>
                                                <th className="py-2 px-4 border-b text-center">Amount (BDT)</th>
                                                </tr>
)}
                                            </thead>
                                            <tbody>
                                            {services.length > 0 ? (
  services
    .filter((service) => {
      const clientName = service?.client?.name || "Unknown";

      // Skip duplicate client names
      if (renderedClientNames1.has(clientName)) {
        return false;
      }

      // Mark the clientName as rendered
      renderedClientNames1.add(clientName);
      return true;
    })
    .map((service, index) => {
      const clientName = service?.client?.name || "Unknown";

      // Calculate total payment amount for the client
      const clientCount = clientNameCounts1[clientName] || 0; // Total count of services for the client
      const individualPaymentAmount = service?.sale || 0; // Payment for a single service
      const totalPaymentAmount = clientCount * individualPaymentAmount; // Total payment for the client

      return (
        <tr key={index}>
          <td className="py-2 px-4 border-b text-center">{clientName}</td>
          <td className="py-2 px-4 border-b text-center">{clientCount}</td>
          <td className="py-2 px-4 border-b text-center">
            {Math.floor(totalPaymentAmount).toLocaleString("en-BD")}
          </td>
        </tr>
      );
    })
) : (
    ''
//   <tr>
//     <td colSpan="3" className="py-2 px-4 border-b text-center">
//       No data found
//     </td>
//   </tr>
)}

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
                                                {services.filter((service) => service?.payment_status === "Paid").length === 0 ? (
    <tr>
        <td colSpan="3" className="py-2 px-4 border-b text-center">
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
                                                {services.filter((service) => service?.payment_status === "Paid").length === 0 ? (
                                                    ''
//   <tr>
//     <td colSpan="3" className="py-2 px-4 border-b text-center">
//       No data found
//     </td>
//   </tr>
) : (
  services
    .filter((service) => service?.payment_status === "Paid") // Filter only "Paid" services
    .map((service, index) => {
      const clientName = service?.client?.name || "Unknown";

      // Skip rendering duplicate rows
      if (renderedClientNames.has(clientName)) {
        return null;
      }

      // Mark the clientName as rendered
      renderedClientNames.add(clientName);

      // Calculate client count and payment amount
      const clientCount = clientNameCounts[clientName] || 0;
      const individualPayment = service?.sale || 0;
      const totalPaymentAmount = clientCount * individualPayment;

      return (
        <tr key={index}>
          <td className="py-2 px-4 border-b text-center">{clientName}</td>
          <td className="py-2 px-4 border-b text-center">{clientCount}</td>
          <td className="py-2 px-4 border-b text-center">
            {Math.floor(totalPaymentAmount).toLocaleString("en-BD")}
          </td>
        </tr>
      );
    })
)}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    <div className="w-1/2 p-4 bg-blue-100 rounded-lg mr-4">
                                        <p className="mb-1 font-bold">
                                           Partially Paid
                                            {/* Total Vendor Due:{" "} */}
                                            {/* <b>
                                                {total_payable_amount.toLocaleString()}{" "}
                                                BDT
                                            </b> */}
                                        </p>
                                        <div className="overflow-x-auto overflow-y-auto h-37vh">
                                            <table className="w-full bg-white border border-gray-300">
                                                <thead>
                                                {services.filter((service) => service?.payment_status === "Partial Paid").length === 0 ? (
    <tr>
        <td colSpan="3" className="py-2 px-4 border-b text-center">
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
                                                {services.filter((service) => service?.payment_status === "Partial Paid").length === 0 ? (
                                                    ''
//   <tr>
//     <td colSpan="3" className="py-2 px-4 border-b text-center">
//       No data found
//     </td>
//   </tr>
) : (
  services
    .filter((service) => service?.payment_status === "Partial Paid")
    .map((service, index) => {
      const clientName = service?.client?.name || "Unknown";

      // Check if the clientName has already been rendered
      if (renderedClientNames3.has(clientName)) {
        return null; // Exclude duplicate client names
      }

      // Mark the clientName as rendered
      renderedClientNames3.add(clientName);

      // Get the count of "Partial Paid" services for the client
      const clientCount = clientCounts[clientName] || 0;

      // Get the payment amount for a single service
      const paymentAmount = service?.sale || 0;

      // Calculate total payment amount for the client (clientCount * paymentAmount)
      const totalPaymentAmount = clientCount * paymentAmount;

      return (
        <tr key={index}>
          <td className="py-2 px-4 border-b text-center">{clientName}</td>
          <td className="py-2 px-4 border-b text-center">{clientCount}</td>
          <td className="py-2 px-4 border-b text-center">
            {Math.floor(totalPaymentAmount).toLocaleString("en-BD")}
          </td>
        </tr>
      );
    })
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
                                                {services.filter((service) => service?.payment_status === "Not Paid").length === 0 ? (
    <tr>
        <td colSpan="3" className="py-2 px-4 border-b text-center">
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
                                                {services.filter((service) => service?.payment_status === "Not Paid").length === 0 ? (
                                                    ''
//   <tr>
//     <td colSpan="3" className="py-2 px-4 border-b text-center">
//       No data found
//     </td>
//   </tr>
) : (
  services
    .filter((service) => service?.payment_status === "Not Paid")
    .map((service, index) => {
      const clientName = service?.client?.name || "Unknown";

      // Skip rendering if this client has already been rendered
      if (renderedClientNames4.has(clientName)) {
        return null;
      }

      // Mark this client as rendered
      renderedClientNames4.add(clientName);

      // Get the count of "Not Paid" services for the client
      const clientCount = clientCounts1[clientName] || 0;

      // Get the payment amount for a single "Not Paid" service
      const paymentAmount = service?.sale || 0;

      // Calculate the total payment amount for this client
      const totalPaymentAmount = clientCount * paymentAmount;

      return (
        <tr key={index}>
          <td className="py-2 px-4 border-b text-center">{clientName}</td>
          <td className="py-2 px-4 border-b text-center">
            {clientCount} {/* Display count of "Not Paid" services */}
          </td>
          <td className="py-2 px-4 border-b text-center">
            {Math.floor(totalPaymentAmount).toLocaleString("en-BD")} {/* Format total payment */}
          </td>
        </tr>
      );
    })
)}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">

<div className="w-1/2 p-4 bg-blue-100 rounded-lg">
<p className="mb-1 font-bold">
    Total Collection:{" "}
    <b>

        {/* Format the total credit amount with commas and two decimals */}
        BDT {" "} {new Intl.NumberFormat('en-BD', {
            style: 'decimal',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(
            receivable_client_wise.reduce((total, client) => total + (parseFloat(client.credit) || 0), 0)
        )}

    </b>
</p>
<div className="overflow-x-auto overflow-y-auto h-37vh">
    <table className="w-full bg-white border border-gray-300">
    <thead>
  {receivable_client_wise.length === 0 || receivable_client_wise.every(client => parseFloat(client.credit) === 0) ? (
    <tr>
      <td colSpan="2" className="py-2 px-4 border-b text-center">
        No data
      </td>
    </tr>
  ) : (
    <tr>
      <th className="py-2 px-4 border-b text-center">Client</th>
      <th className="py-2 px-4 border-b text-center">Amount (BDT)</th>
    </tr>
  )}
</thead>
        <tbody>
        {receivable_client_wise.length === 0 ? (
            ''
//   <tr>
//     <td colSpan="2" className="py-2 px-4 border-b text-center">
//       No data found
//     </td>
//   </tr>
) : (
  receivable_client_wise
  .filter(client => parseFloat(client.credit) > 0)  // Filter out clients with credit <= 0
  .map((client, index) => (
    <tr key={index}>
      <td className="py-2 px-4 border-b text-center">{client.name}</td>
      <td className="py-2 px-4 border-b text-center">
        {/* Format client credit amount with commas */}
        {new Intl.NumberFormat('en-BD', {
          style: 'decimal',
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        }).format(parseFloat(client.credit) || 0)}
      </td>
    </tr>
  ))
)}
        </tbody>
    </table>
</div>
</div>
</div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
