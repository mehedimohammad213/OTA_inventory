import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import DangerButton from "@/Components/DangerButton.jsx";
import { useState,useEffect } from "react";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import Modal from "@/Components/Modal.jsx";
import { router } from '@inertiajs/react';
import Pagination from "@/Components/Pagination";
export default function Index({ auth, vendors,searchKeyword: initialKeyword }) {
    const [confirmingVendorDeletion, setConfirmingVendorDeletion] =
        useState(false);
    const [searchKeyword, setSearchKeyword] = useState(initialKeyword || '');

    const {
        data,
        setData,
        delete: destroy,
        processing,
        reset,
        errors,
    } = useForm({
        vendorId: "",
    });

const handleSearchChange = (e) => {
    setSearchKeyword(e.target.value);
};

const handleSearchSubmit = () => {
    router.get(route('vendor.index'), { searchKeyword }, {
        preserveState: true,
        replace: true,
    });
};

const handlePageChange = (page) => {
    router.get(route('vendor.index'), { searchKeyword, page }, {
        preserveState: true,
        replace: true,
    });
};
    const filteredVendors = vendors.data.filter((vendor) =>
        vendor.name.toLowerCase().includes(searchKeyword.toLowerCase())
    );

    const confirmVendorDeletion = (id) => {
        setConfirmingVendorDeletion(true);
        setData("vendorId", id);
    };

    const closeModal = () => {
        setConfirmingVendorDeletion(false);
        reset();
    };

    const deleteVendor = (e) => {
        e.preventDefault();

        destroy(route("vendor.destroy"), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onFinish: () => reset(),
        });
    };
    useEffect(() => {
        const timeout = setTimeout(() => {
            router.get(route('vendor.index'), { searchKeyword }, {
                preserveState: true,
                replace: true,
            });
        }, 200); // Wait 400ms after typing
    
        return () => clearTimeout(timeout); // Clear timeout on new keystroke
    }, [searchKeyword]);
    
    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Vendor
                </h2>
            }
        >
            <Head title="Vendor" />

            <div className="p-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex">
                        <div className="w-full">
                            <TextInput
                                id="searchKeyword"
                                type="text"
                                name="searchKeyword"
                                value={searchKeyword}
                                className="h-9 block w-full"
                                autoComplete="searchKeyword"
                                placeholder="Search"
                                onChange={(e) => setSearchKeyword(e.target.value)}
                                // onChange={handleSearchChange}
                                // onKeyDown={(e) => {
                                //     if (e.key === 'Enter') handleSearchSubmit();
                                // }}
                                required
                            />
                        </div>
                        <Link
                            href={route("vendor.create")}
                            className="bg-blue-500 ml-5 text-xs font-bold text-white uppercase px-2 h-9 w-32 rounded-md flex items-center justify-center mb-5"
                        >
                            Add vendor
                        </Link>
                    </div>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            {filteredVendors.length > 0 ? (
                                <div className="overflow-x-auto overflow-y-auto h-70vh">
                                    <table className="w-full bg-white border border-gray-300">
                                        <thead className="bg-white sticky top-[-1px] ">
                                            <tr>
                                                <th className="py-2 px-4 border-b text-center">
                                                    ID
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Company Name
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Category
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Debit (BDT)
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Credit (BDT)
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Balance (BDT)
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredVendors.map((vendor) => (
                                                <tr key={vendor.id}>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {vendor.id}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {vendor.name}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {vendor.category}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {vendor.debit.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {vendor.credit.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {vendor.balance.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center flex gap-2 items-center justify-center">
                                                        {auth.user.role !== "USER" && (
                                                            <Link
                                                                href={route("vendor.statement", { id: vendor.id })}
                                                                className="bg-green-500 text-xs font-bold text-white uppercase px-2 h-9 w-24 rounded-md flex items-center justify-center"
                                                            >
                                                                Statement
                                                            </Link>
                                                        )}
                                                        <Link
                                                            href={route("vendor.edit", { id: vendor.id })}
                                                            className="bg-yellow-500 text-xs font-bold text-white uppercase px-2 h-9 w-24 rounded-md flex items-center justify-center"
                                                        >
                                                            Edit
                                                        </Link>
                                                        {auth.user.role !== "USER" && (
                                                            <DangerButton
                                                                onClick={() => confirmVendorDeletion(vendor.id)}
                                                                className="text-xs font-bold uppercase px-2 h-9 w-24 flex items-center justify-center"
                                                            >
                                                                Delete
                                                            </DangerButton>
                                                        )}
                                                    </td>

                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <h3 className="text-center">No data</h3>
                            )}
                            {vendors.total > 50 && (
                              <Pagination
                                  currentPage={vendors.current_page}
                                 lastPage={vendors.last_page}
                                 prevPageUrl={vendors.prev_page_url}
                                 nextPageUrl={vendors.next_page_url}
                                 onPageChange={(page) => {
                                 const params = {
                                     page,
                                                                     
                                                                     
                                 };
                             
                                    router.get(route('vendor.index'), params, {
                                     preserveState: true,
                                     replace: true,
                                 });
                                 }}
                                />
                                                                    
                            //    <div className="flex justify-between items-center mt-4">
                            //     {/* Previous Button */}
                            //     <button
                            //         className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${
                            //             !vendors.prev_page_url ? "opacity-50 cursor-not-allowed" : ""
                            //         }`}
                            //         onClick={() => handlePageChange(vendors.current_page - 1)}
                            //         disabled={!vendors.prev_page_url}
                            //     >
                            //         Previous
                            //     </button>
                            //     {/* Page Numbers */}
                            //     <div className="flex space-x-2">
                            //         {Array.from({ length: vendors.last_page }, (_, i) => i + 1).map((page) => {
                            //             // Show pages 1 to 10
                            //             if (page <= 10) {
                            //                 return (
                            //                     <button
                            //                         key={page}
                            //                         className={`px-3 py-1 rounded ${
                            //                             page === vendors.current_page
                            //                                 ? "bg-blue-500 text-white"
                            //                                 : "bg-gray-200 hover:bg-gray-300"
                            //                         }`}
                            //                         onClick={() => handlePageChange(page)}
                            //                     >
                            //                         {page}
                            //                     </button>
                            //                 );
                            //             }
                            //             // Show ellipsis after page 10
                            //             if (page === 11 && vendors.last_page > 10) {
                            //                 return (
                            //                     <span key="ellipsis" className="px-3 py-1 text-gray-500">
                            //                         ...
                            //                     </span>
                            //                 );
                            //             }
                            //             // Show the last page
                            //             if (page === vendors.last_page && vendors.last_page > 10) {
                            //                 return (
                            //                     <button
                            //                         key={page}
                            //                         className={`px-3 py-1 rounded ${
                            //                             page === vendors.current_page
                            //                                 ? "bg-blue-500 text-white"
                            //                                 : "bg-gray-200 hover:bg-gray-300"
                            //                         }`}
                            //                         onClick={() => handlePageChange(page)}
                            //                     >
                            //                         {page}
                            //                     </button>
                            //                 );
                            //             }
                            //             // Hide other pages
                            //             return null;
                            //         })}
                            //     </div>
                            //     {/* Next Button */}
                            //     <button
                            //         className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${
                            //             !vendors.next_page_url ? "opacity-50 cursor-not-allowed" : ""
                            //         }`}
                            //         onClick={() => handlePageChange(vendors.current_page + 1)}
                            //         disabled={!vendors.next_page_url}
                            //     >
                            //         Next
                            //     </button>
                            // </div>
                        )}
                        </div>
                    </div>
                </div>
            </div>

            <Modal show={confirmingVendorDeletion} onClose={closeModal}>
                <form onSubmit={deleteVendor} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Are you sure you want to delete the vendor?
                    </h2>

                    <p className="mt-1 text-sm text-gray-600">
                        Once the vendor is deleted, all of its resources and
                        data will be permanently deleted. Please confirm you
                        would like to permanently delete the vendor.
                    </p>

                    <div className="mt-6">
                        <TextInput
                            id="clientId"
                            type="text"
                            name="vendorId"
                            value={data.vendorId}
                            className="mt-1 block w-3/4 hidden"
                            placeholder="Vendor Id"
                            disabled
                        />
                    </div>

                    <div className="mt-6 flex justify-end">
                        <SecondaryButton onClick={closeModal}>
                            Cancel
                        </SecondaryButton>
                        <DangerButton className="ms-3" disabled={processing}>
                            Delete Vendor
                        </DangerButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
