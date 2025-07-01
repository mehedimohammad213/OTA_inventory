import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import InputLabel from "@/Components/InputLabel.jsx";
import TextInput from "@/Components/TextInput.jsx";
import InputError from "@/Components/InputError.jsx";
import PrimaryButton from "@/Components/PrimaryButton.jsx";
import { useState, useEffect } from "react";
import { router,usePage } from '@inertiajs/react'; 


export default function Create({ auth,services  }) {
    
const { props } = usePage();
const [searchQuery, setSearchQuery] = useState(props.searchKeyword || "");
const [selectedFilter, setSelectedFilter] = useState(props.filteredService || "All");
    const [isModalOpen, setIsModalOpen] = useState(false);
const [modalType, setModalType] = useState(null);
const [currentRowIndex, setCurrentRowIndex] = useState(null);
const [selectedRows, setSelectedRows] = useState([]);



 function prettifyDate(dateStr) {
        if (!dateStr) return "N/A";
        const date = new Date(dateStr);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }
    const { data, setData, post, processing, errors, reset } = useForm({
        invoice_no: "",
        name: "",
        service_type: "",
        total: "",
    });

    // function handleSubmit(e) {
    //     e.preventDefault();
    //     post(route("invoice.store"));
    // }
    function handleSubmit(e) {
    e.preventDefault();

    // 👉 Log selected service IDs
    console.log("Selected Service IDs:", selectedRows);

    // You can post it along with your invoice data:
    post(route("invoice.store"), {
        data: {
            ...data,
            service_ids: selectedRows, // <-- send selected service IDs
        },
    });
}

    console.log("invoice",services)
const handleButtonClick = (services, index) => {
    // if (services.services?.id) {
    //     setModalType("service");
    // } else if (services.vendor?.id) {
    //     setModalType("service");
    // }

    // setCurrentRowIndex(index);
    setSelectedRows(services.tagged_services || []); // Or your logic
    setIsModalOpen(true);
};
  function prettifyDate(dateStr) {
        if (!dateStr) return "N/A";
        const date = new Date(dateStr);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }



    // 🧭 Pagination handler (preserve filter & search optional)

        const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchQuery(value);
        router.get(route("invoice.create"), {
            searchKeyword: value,
            filteredService: selectedFilter,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleFilterChange = (e) => {
        const value = e.target.value;
        setSelectedFilter(value);
        router.get(route("invoice.create"), {
             searchKeyword: searchQuery, 
            filteredService: value,
        }, {
            preserveState: true,
            replace: true,
        });
    };

const handlePageChange = (page) => {
    router.get(route("invoice.create"), {
        page,
        searchKeyword: searchQuery,      // 🔄 FIXED: use searchQuery
        filteredService: selectedFilter,
    }, {
        preserveState: true,
        replace: true,
    });
};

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
                                                               onChange={(e) =>
                                                                   setData("invoice_no", e.target.value)
                                                               }
                                                           />
                                                           <InputError
                                                               message={errors.invoice_no}
                                                               className="mt-2"
                                                           />
                                                       </div>
                                                       <div className="w-1/2">
                                                           <InputLabel
                                                               htmlFor="name"
                                                               value={
                                                                   <>
                                                                      Name
                                                                       <span className="text-red-400">
                                                                           {" "}
                                                                           *
                                                                       </span>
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
                                                               onChange={(e) =>
                                                                   setData("name", e.target.value)
                                                               }
                                                           />
                                                           <InputError
                                                               message={errors.name}
                                                               className="mt-2"
                                                           />
                                                       </div>
                                                       <div className="w-1/2">
                                                           <InputLabel
                                                               htmlFor="balance"
                                                               value={
                                                                   <>
                                                                               Service Type
                                                                       <span className="text-red-400">
                                                                           {" "}
                                                                           *
                                                                       </span>
                                                                   </>
                                                               }
                                                           />
                                                           <TextInput
                                                       
                                                                   id="service_type"
                                                                   type="text"
                                                                   name="service_type"
                                                                   value={data.service_type}
                                       onChange={(e) => setData('service_type', e.target.value)}
                                                               className="mt-1 block w-full"
                                                               autoComplete="balance"
                                                               required
                                                               disabled={
                                                                   auth.user.role === "USER"
                                                                       ? true
                                                                       : false
                                                               }
                                                              
                                                           />
                                                           <InputError
                                                               message={errors.service_type}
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
                                                               type="number"
                                                               name="total"
                                                               value={data.total}
                                       onChange={(e) => setData('total', e.target.value)}
                                                               className="mt-1 block w-full"
                                                               autoComplete="total"
                                                               required
                                                               disabled={
                                                                   auth.user.role === "USER"
                                                                       ? true
                                                                       : false
                                                               }
                                                              
                                                           />
                                                           <InputError
                                                               message={errors.total}
                                                               className="mt-2"
                                                           />
                                                       </div>
                                                      
                                                          
                                                            
                                                          <PrimaryButton
                                                           className=" bg-yellow-500 mt-6 block w-[100px] p-[12px]"
                                                   
                                                           onClick={() => handleButtonClick(services)} 
                                                       >
                                                          Services
                                                       </PrimaryButton>
                                                         
                                                     
                                                   </div>
                                                 
                                                 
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
                                       {isModalOpen && (
                                           <div 
                                        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
                                        onClick={() => {
                                            setIsModalOpen(false);
                                            setCurrentRowIndex(null);
                                        }}
                                    >
          <div className="bg-white w-3/5 h-4/5 p-8 overflow-auto rounded-lg shadow-xl relative"
                                            onClick={(e) => e.stopPropagation()}>
          <div className="absolute top-4 left-8 flex items-center space-x-2">
                <input
                    type="text"
                    placeholder="Search by ID, Name, or Mobile"
                     value={searchQuery}
                    onChange={handleSearchChange}
                    className="border border-gray-300 rounded-md p-2 w-80"
                    aria-label="Search services"
                />

                <div className="relative w-64">
                    <select
                        value={selectedFilter}
                    onChange={handleFilterChange}
                        className="border border-gray-300 rounded-md px-2 py-1 bg-white appearance-none w-full text-lg h-10"
                        aria-label="Filter services by type"
                    >
                        <option value="All">All</option>
                        <option value="Visa">Visa</option>
                        <option value="Flight">Flight</option>
                    </select>
                </div>
            </div>

            <br /><br /><br />
            <table className="table-auto w-full border-collapse text-center">
                <thead>
               
                <tr>
                             <th scope="col" className="px-4 py-2 border-l border-gray-300">Select</th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    ID
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Issue Date
                                                </th>
                                                {selectedFilter === 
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
                                                {(selectedFilter === "Visa" ||
                                                    selectedFilter ===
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
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Visa Status
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Customer Paid
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Customer Due
                                                        </th>
                                                      
                                                    </>
                                                )}
                                                {selectedFilter ===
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
                     {services.data.length > 0 ? (
                       services.data.map((service) => (
                        <tr key={service.id} className="hover:bg-gray-50 border-b border-gray-300">
                            <td className="px-2 py-2 border-l border-gray-300">
                                                                        <input
    type="checkbox"
    checked={selectedRows.includes(service.id)}
    onChange={(e) => {
        if (e.target.checked) {
            // ✅ Add the ID
            setSelectedRows((prev) => [...prev, service.id]);
        } else {
            // ❌ Remove the ID
            setSelectedRows((prev) => prev.filter((id) => id !== service.id));
        }
    }}
    aria-label={`Select service ${service.id}`}
/>

                                                                    </td>
                          
                                                                                   <td className="py-2 px-4 border-b text-center">
                                                                                       {service.id}
                                                                                   </td>
                                                                                   <td className="py-2 px-4 border-b text-center">
                                                                                       {prettifyDate(
                                                                                           service.issueDate ||
                                                                                               "N/A"
                                                                                       )}
                                                                                   </td>
                                                                                   {selectedFilter === "Flight"  && (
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
                                                                                   {(selectedFilter  ===
                                                                                       "Visa" ||
                                                                                       selectedFilter ===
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
                                                                                               {(service.cost ?? 0)
                                                                                                   .toString()
                                                                                                   .replace(
                                                                                                       /\B(?=(\d{3})+(?!\d))/g,
                                                                                                       ","
                                                                                                   )}
                                                                                           </td>
                                                                                           <td className="py-2 px-4 border-b text-center">
                                                                                               {(service.sale ?? 0)
                                                                                                   .toString()
                                                                                                   .replace(
                                                                                                       /\B(?=(\d{3})+(?!\d))/g,
                                                                                                       ","
                                                                                                   )}
                                                                                           </td>
                                                                                           <td className="py-2 px-4 border-b text-center">
                                                                                               {(service.profit?? 0)
                                                                                                   .toString()
                                                                                                   .replace(
                                                                                                       /\B(?=(\d{3})+(?!\d))/g,
                                                                                                       ","
                                                                                                   )}
                                                                                           </td>
                                                                                           <td className="py-2 px-4 border-b text-center">
                                                                                               {(service.payment_amount?? 0)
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
                                                                                               {(service.payment_amount_vendor ?? 0)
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
                                                                                           <td className="py-2 px-4 border-b text-center">
                                                                                               <div
                                                                                                   className={`inline-block ${
                                                                                                       service.visa_status ===
                                                                                                       "APPROVED"
                                                                                                           ? "bg-green-500 text-white"
                                                                                                           : service.visa_status ===
                                                                                                             "REJECTED"
                                                                                                           ? "bg-red-500 text-white"
                                                                                                           : service.visa_status ===
                                                                                                                 "PENDING" ||
                                                                                                             "SUBMITTED"
                                                                                                           ? "bg-yellow-500 text-white"
                                                                                                           : "text-black"
                                                                                                   } text-sm rounded-full px-4`}
                                                                                               >
                                                                                                   {service.visa_status
                                                                                                       ? service.visa_status ||
                                                                                                         "N/A"
                                                                                                       : "N/A"}
                                                                                               </div>
                                                                                               {/* {service.visa_status
                                                                                                   ? service.visa_status ||
                                                                                                     "N/A"
                                                                                                   : "N/A"} */}
                                                                                           </td>
                                                                                           <td className="py-2 px-4 border-b text-center">
                                                                                               {service.invoice
                                                                                                   ? service
                                                                                                         .invoice
                                                                                                         .paid ||
                                                                                                     "N/A"
                                                                                                   : "N/A"}
                                                                                           </td>
                                                                                           <td className="py-2 px-4 border-b text-center">
                                                                                               {service.invoice
                                                                                                   ? service
                                                                                                         .invoice
                                                                                                         .due ||
                                                                                                     "N/A"
                                                                                                   : "N/A"}
                                                                                           </td>
                                                                                          
                                                                                       </>
                                                                                   )}
                                                                                   {selectedFilter ===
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
                                                                                               {(service.baseFare ?? 0)
                                                                                                   ?.toString()
                                                                                                   .replace(
                                                                                                       /\B(?=(\d{3})+(?!\d))/g,
                                                                                                       ","
                                                                                                   ) ||
                                                                                                   "N/A"}
                                                                                           </td>
                                                                                           <td className="py-2 px-4 border-b text-center">
                                                                                               {(service.grossFare?? 0)
                                                                                                   ?.toString()
                                                                                                   .replace(
                                                                                                       /\B(?=(\d{3})+(?!\d))/g,
                                                                                                       ","
                                                                                                   ) ||
                                                                                                   "N/A"}
                                                                                           </td>
                                                                                           <td className="py-2 px-4 border-b text-center">
                                                                                               {(service.sale ?? 0)
                                                                                                   .toString()
                                                                                                   .replace(
                                                                                                       /\B(?=(\d{3})+(?!\d))/g,
                                                                                                       ","
                                                                                                   )}
                                                                                           </td>
                                                                                           <td className="py-2 px-4 border-b text-center">
                                                                                               {(service.penalty ?? 0)
                                                                                                   ?.toString()
                                                                                                   .replace(
                                                                                                       /\B(?=(\d{3})+(?!\d))/g,
                                                                                                       ","
                                                                                                   ) ||
                                                                                                   "N/A"}
                                                                                           </td>
                                                                                           <td className="py-2 px-4 border-b text-center">
                                                                                               {(service.gross_profit ?? 0)
                                                                                                   .toString()
                                                                                                   .replace(
                                                                                                       /\B(?=(\d{3})+(?!\d))/g,
                                                                                                       ","
                                                                                                   )}
                                                                                           </td>
                                                                                           <td className="py-2 px-4 border-b text-center">
                                                                                               {(service.com ?? 0)
                                                                                                   ?.toString()
                                                                                                   .replace(
                                                                                                       /\B(?=(\d{3})+(?!\d))/g,
                                                                                                       ","
                                                                                                   ) ||
                                                                                                   "N/A"}
                                                                                           </td>
                                                                                           <td className="py-2 px-4 border-b text-center">
                                                                                               {(service.final_cost ?? 0)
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
                   ))   ): (
                        <tr>
                            <td colSpan="5" className="text-center py-4">
                                No matching services found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
{services.total > services.per_page && (
    <div className="flex justify-between items-center mt-4">
        {/* Previous Button */}
        <button
            className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${
                !services.prev_page_url ? "opacity-50 cursor-not-allowed" : ""
            }`}
            onClick={() => handlePageChange(services.current_page - 1)}
            disabled={!services.prev_page_url}
        >
            Previous
        </button>

        {/* Page Numbers */}
        <div className="flex space-x-1">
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
                            className={`px-3 py-1 rounded ${
                                page === services.current_page
                                    ? "bg-blue-500 text-white"
                                    : "bg-gray-200 hover:bg-gray-300"
                            }`}
                        >
                            {page}
                        </button>
                    );
                }

                // Add ellipsis between page groups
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

        {/* Next Button */}
        <button
            className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${
                !services.next_page_url ? "opacity-50 cursor-not-allowed" : ""
            }`}
            onClick={() => handlePageChange(services.current_page + 1)}
            disabled={!services.next_page_url}
        >
            Next
        </button>
    </div>
)}


        </div></div>
)}

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
