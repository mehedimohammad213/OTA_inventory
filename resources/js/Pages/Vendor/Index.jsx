import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import DangerButton from "@/Components/DangerButton.jsx";
import { useState } from "react";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import Modal from "@/Components/Modal.jsx";

export default function Index({ auth, vendors }) {
    const [confirmingVendorDeletion, setConfirmingVendorDeletion] =
        useState(false);
    const [searchKeyword, setSearchKeyword] = useState("");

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

    const filteredVendors = vendors.filter((vendor) =>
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

            <div className="py-5">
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
                                onChange={handleSearchChange}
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
                                        <thead>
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
                                                        {vendor.debit}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {vendor.credit}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {vendor.balance}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        <Link
                                                            href={route(
                                                                "vendor.statement",
                                                                {
                                                                    id: vendor.id,
                                                                }
                                                            )}
                                                            className="bg-green-500 text-xs font-bold text-white uppercase px-2 h-9 w-24 rounded-md flex items-center justify-center inline-flex mx-2"
                                                        >
                                                            Statement
                                                        </Link>
                                                        {auth.user.role ===
                                                            "ADMIN" && (
                                                            <Link
                                                                href={route(
                                                                    "vendor.edit",
                                                                    {
                                                                        id: vendor.id,
                                                                    }
                                                                )}
                                                                className="bg-yellow-500 text-xs font-bold text-white uppercase px-2 h-9 w-24 rounded-md flex items-center justify-center inline-flex mx-2"
                                                            >
                                                                Edit
                                                            </Link>
                                                        )}
                                                        {auth.user.role ===
                                                            "ADMIN" && (
                                                            <DangerButton
                                                                onClick={() =>
                                                                    confirmVendorDeletion(
                                                                        vendor.id
                                                                    )
                                                                }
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
