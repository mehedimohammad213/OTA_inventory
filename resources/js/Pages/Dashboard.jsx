import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import { useState } from "react";
import dayjs from "dayjs";

export default function Dashboard({
    auth,clientsData,
    totalClient,
    totalVendor,
    total_pending_service,
    total_approved_service,
    total_rejected_service,monthly_total_balance,todays_total_balance,weekly_total_balance,todays_vendor_balance,monthly_vendor_balance,weekly_vendor_balance,
    total_payable_amount,
    total_receivable_amount,
    total_expense,created_at,todays_expense,monthly_expense,weekly_expense,
    current_balance,todays_balance,weekly_balance,monthly_balance,
    visa_payable,
    visa_receivable,
    payable_vendor_wise,
    receivable_client_wise,
    transactions,
}) {
    // console.log("payable_vendor_wise",payable_vendor_wise)
    // console.log("receivable_client_wise",receivable_client_wise)
    const [filterOption, setFilterOption] = useState("ALL");

 // Filter function based on the selected option
 const filterData = (data) => {
    const today = dayjs();
    
    return data.filter((item) => {
        const createdAt = dayjs(item.issueDate);

        switch (filterOption) {
            case "Today":
                return createdAt.isSame(today, "day");
            case "This month":
                return createdAt.isAfter(today.subtract(30, 'days')) && createdAt.isBefore(today.add(1, 'day'));
            case "This week":
                return createdAt.isAfter(today.subtract(7, 'days')) && createdAt.isBefore(today.add(1, 'day'));
            default:
                return true; // "ALL" option shows all data
        }
    });
};


    // Function to get the appropriate balance based on the selected filter option
    const getBalance = () => {
        switch (filterOption) {
            case "Today":
                return todays_total_balance;
            case "This month":
                return monthly_total_balance;
            case "This week":
                return weekly_total_balance;
            default:
                return total_receivable_amount; // "ALL" option
        }
    };
    const getPayableBalance = () => {
        switch (filterOption) {
            case "Today":
                return todays_vendor_balance;
            case "This month":
                return monthly_vendor_balance;
            case "This week":
                return weekly_vendor_balance;
            default:
                return total_payable_amount; // "ALL" option
        }
    };
    const getexpence = () => {
        switch (filterOption) {
            case "Today":
                return todays_expense || 0;  // Default to 0 if undefined
            case "This month":
                return monthly_expense || 0;  // Default to 0 if undefined
            case "This week":
                return weekly_expense || 0;  // Default to 0 if undefined
            default:
                return total_expense || 0; // Default to 0 if undefined
        }
    };
    const getcurrent = () => {
        switch (filterOption) {
            case "Today":
                return current_balance || 0;  // Default to 0 if undefined
            case "This month":
                return current_balance || 0;  // Default to 0 if undefined
            case "This week":
                return current_balance || 0;  // Default to 0 if undefined
            default:
                return current_balance || 0; // Default to 0 if undefined
        }
    };

 
    const filteredPayableVendorWise = filterData(payable_vendor_wise);
    const filteredReceivableClientWise = filterData(receivable_client_wise);
console.log("filteredPayableVendorWise",filteredPayableVendorWise)
console.log("filteredReceivableClientWise",filteredReceivableClientWise)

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
                            <div className="flex items-center justify-between p-6 pb-0">
                            <button
                                className="bg-blue-500 text-white px-4 py-2 rounded"
                                onClick={async () => {
                                    try {
                                        const response = await axios.get('/download-pdf');
                                        if (response.status === 200) {
                                            alert('PDF generated and email sent successfully!');
                                        }
                                    } catch (error) {
                                        console.error('Error generating PDF:', error);
                                        alert('Failed to generate PDF. Please try again.');
                                    }
                                }}
                            >
                                Generate Report
                            </button>
                        
                            {/* Filter Dropdown */}
                            <select
                                value={filterOption}
                                onChange={(e) => setFilterOption(e.target.value)}
                                className="border border-gray-300 rounded px-4 py-2 w-1/3" // Set width to 1/3
                            >
                                <option value="ALL">ALL</option>
                                <option value="This month">Monthly</option>
                                <option value="This week">Weekly</option>
                                <option value="Today">Today</option>
                            </select>
                        </div>
                        
                       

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

                        <div className="flex p-6 pb-0"
                        > 
                                    <div className="w-1/2 p-4 bg-green-500 text-white rounded-lg mr-4">
                                        <p>Capital / Current Balance:</p>
                                        <p className="text-3xl font-bold">
                                        {-getcurrent().toLocaleString()} {" "}
                                            BDT
                                        </p>
                                    
                                    </div>
                                    <div className="w-1/2 p-4 bg-red-500 text-white rounded-lg">
                                        <p>Total Expense:</p>
                                        <p className="text-3xl font-bold">
    {getexpence().toLocaleString()} BDT
</p>
                                    </div>
                                </div>
                                <div className="flex p-6 pb-0">
                                    <div className="w-full p-4 bg-blue-500 text-white rounded-lg mr-4">
                                        <p>Visa:</p>
                                        <p className="text-1xl">
                                            Payable:{" "}
                                            {getPayableBalance().toLocaleString()} BDT
                                        </p>
                                        <p className="text-1xl">
                                        Receivable:{" "}
                                        {getBalance().toLocaleString()} BDT
                                        </p>
                                    </div>
                                    
                                </div>
                        <div className="flex p-6 pb-0">
                            <div className="w-1/2 p-4 bg-blue-100 rounded-lg mr-4">
                                <p className="mb-1">Total Payable Amount: <b> {getPayableBalance().toLocaleString()} BDT</b></p>
                                <div className="overflow-x-auto overflow-y-auto h-37vh">
                                    <table className="w-full bg-white border border-gray-300">
                                        <thead className="bg-white sticky top-[-1px] ">
                                            <tr>
                                                <th className="py-2 px-4 border-b text-center">Vendor</th>
                                                <th className="py-2 px-4 border-b text-center">Amount (BDT)</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredPayableVendorWise.map((vendor, index) => (
                                                <tr key={index}>
                                                    <td className="py-2 px-4 border-b text-center">{vendor.name}</td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {vendor.balance.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="w-1/2 p-4 bg-blue-100 rounded-lg mr-4">
                                <p className="mb-1">Total Receivable Amount: <b> {getBalance().toLocaleString()} BDT</b></p>
                                <div className="overflow-x-auto overflow-y-auto h-37vh">
                                    <table className="w-full bg-white border border-gray-300">
                                        <thead className="bg-white sticky top-[-1px] ">
                                            <tr>
                                                <th className="py-2 px-4 border-b text-center">Client</th>
                                                <th className="py-2 px-4 border-b text-center">Amount (BDT)</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredReceivableClientWise.map((client, index) => (
                                                <tr key={index}>
                                                    <td className="py-2 px-4 border-b text-center">{client.name}</td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {client.balance.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div></> )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
