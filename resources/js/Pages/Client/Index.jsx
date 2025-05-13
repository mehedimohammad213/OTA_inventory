import { useState,useEffect  } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import DangerButton from "@/Components/DangerButton.jsx";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import Modal from "@/Components/Modal.jsx";
import PrimaryButton from "@/Components/PrimaryButton";
import { router } from '@inertiajs/react';
export default function Index({ auth, clients ,searchKeyword: initialKeyword}) {
    const [confirmingUserDeletion, setConfirmingUserDeletion] = useState(false);
    const [searchKeyword, setSearchKeyword] = useState(initialKeyword || '');

    const {
        data,
        setData,
        delete: destroy,
        processing,
        reset,
        errors,
    } = useForm({
        clientId: "",
    });
console.log("clients",clients)
    const confirmUserDeletion = (id) => {
        setConfirmingUserDeletion(true);
        setData("clientId", id);
    };

    const closeModal = () => {
        setConfirmingUserDeletion(false);
        reset();
    };

    const deleteClient = (e) => {
        e.preventDefault();

        destroy(route("client.destroy"), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onFinish: () => reset(),
        });
    };

    const handleSearchChange = (e) => {
        setSearchKeyword(e.target.value);
    };

    const filteredClients = clients.data.filter((client) =>
        client.name.toLowerCase().includes(searchKeyword.toLowerCase())
    );
const handlePageChange = (page) => {
    router.get(route('client.index'), { searchKeyword, page }, {
        preserveState: true,
        replace: true,
    });
};
    useEffect(() => {
        const timeout = setTimeout(() => {
            router.get(route('client.index'), { searchKeyword }, {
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
                    Client
                </h2>
            }
        >
            <Head title="Client" />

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
                                onChange={(e) => setSearchKeyword(e.target.value)}
                                required
                            />
                        </div>
                        <Link
                            href={route("client.create")}
                            className="bg-blue-500 ml-5 text-xs font-bold text-white uppercase px-2 h-9 w-32 rounded-md flex items-center justify-center mb-5"
                        >
                            Add client
                        </Link>
                    </div>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            {filteredClients.length > 0 ? (
                                <div className="overflow-x-auto overflow-y-auto h-70vh">
                                    <table className="w-full bg-white border border-gray-300">
                                        <thead className="bg-white sticky top-[-1px] ">
                                            <tr>
                                                <th className="py-2 px-4 border-b text-center">
                                                    ID
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Client / Company Name
                                                </th>
                                                {/* {auth.user.role !== "USER" && (
                                                    <> */}
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Debit (BDT)
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Credit (BDT)
                                                        </th>
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Balance (BDT)
                                                        </th>
                                                    {/* </>
                                                )} */}
                                                <th className="py-2 px-4 border-b text-center">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredClients.map((client) => (
                                                <tr key={client.id}>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {client.id}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {client.name}
                                                    </td>
                                                    {/* {auth.user.role !==
                                                        "USER" && (
                                                        <> */}
                                                            <td className="py-2 px-4 border-b text-center">
                                                                {client.debit
                                                                    .toString()
                                                                    .replace(
                                                                        /\B(?=(\d{3})+(?!\d))/g,
                                                                        ","
                                                                    )}
                                                            </td>
                                                            <td className="py-2 px-4 border-b text-center">
                                                                {client.credit
                                                                    .toString()
                                                                    .replace(
                                                                        /\B(?=(\d{3})+(?!\d))/g,
                                                                        ","
                                                                    )}
                                                            </td>
                                                            <td className="py-2 px-4 border-b text-center">
                                                                {client.balance
                                                                    .toString()
                                                                    .replace(
                                                                        /\B(?=(\d{3})+(?!\d))/g,
                                                                        ","
                                                                    )}
                                                            </td>
                                                        {/* </>
                                                    )} */}
                                                    <td className="py-2 px-4 border-b text-center flex gap-2 items-center justify-center">
                                                        {auth.user.role !==
                                                            "USER" && (
                                                            <Link
                                                                href={route(
                                                                    "client.statement",
                                                                    {
                                                                        id: client.id,
                                                                    }
                                                                )}
                                                                className="bg-green-500 text-xs font-bold text-white uppercase px-2 h-9 w-24 rounded-md flex items-center justify-center"
                                                            >
                                                                Statement
                                                            </Link>
                                                        )}
                                                        {client.id !== 30 && (
                                                            <Link
                                                                href={route(
                                                                    "client.edit",
                                                                    {
                                                                        id: client.id,
                                                                    }
                                                                )}
                                                                className="bg-yellow-500 text-xs font-bold text-white uppercase px-2 h-9 w-24 rounded-md flex items-center justify-center"
                                                            >
                                                                Edit
                                                            </Link>
                                                        )}
                                                        {auth.user.role !==
                                                            "USER" &&
                                                            client.id !==
                                                                30 && (
                                                                <DangerButton
                                                                    onClick={() =>
                                                                        confirmUserDeletion(
                                                                            client.id
                                                                        )
                                                                    }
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
                                {clients.total > 50 && (
                               <div className="flex justify-between items-center mt-4">
                                {/* Previous Button */}
                                <button
                                    className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${
                                        !clients.prev_page_url ? "opacity-50 cursor-not-allowed" : ""
                                    }`}
                                    onClick={() => handlePageChange(clients.current_page - 1)}
                                    disabled={!clients.prev_page_url}
                                >
                                    Previous
                                </button>
                                {/* Page Numbers */}
                                <div className="flex space-x-2">
                                    {Array.from({ length: clients.last_page }, (_, i) => i + 1).map((page) => {
                                        // Show pages 1 to 10
                                        if (page <= 10) {
                                            return (
                                                <button
                                                    key={page}
                                                    className={`px-3 py-1 rounded ${
                                                        page === clients.current_page
                                                            ? "bg-blue-500 text-white"
                                                            : "bg-gray-200 hover:bg-gray-300"
                                                    }`}
                                                    onClick={() => handlePageChange(page)}
                                                >
                                                    {page}
                                                </button>
                                            );
                                        }
                                        // Show ellipsis after page 10
                                        if (page === 11 && clients.last_page > 10) {
                                            return (
                                                <span key="ellipsis" className="px-3 py-1 text-gray-500">
                                                    ...
                                                </span>
                                            );
                                        }
                                        // Show the last page
                                        if (page === clients.last_page && clients.last_page > 10) {
                                            return (
                                                <button
                                                    key={page}
                                                    className={`px-3 py-1 rounded ${
                                                        page === clients.current_page
                                                            ? "bg-blue-500 text-white"
                                                            : "bg-gray-200 hover:bg-gray-300"
                                                    }`}
                                                    onClick={() => handlePageChange(page)}
                                                >
                                                    {page}
                                                </button>
                                            );
                                        }
                                        // Hide other pages
                                        return null;
                                    })}
                                </div>
                                {/* Next Button */}
                                <button
                                    className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${
                                        !clients.next_page_url ? "opacity-50 cursor-not-allowed" : ""
                                    }`}
                                    onClick={() => handlePageChange(clients.current_page + 1)}
                                    disabled={!clients.next_page_url}
                                >
                                    Next
                                </button>
                            </div>)}
                        </div>
                    </div>
                </div>
            </div>
            <Modal show={confirmingUserDeletion} onClose={closeModal}>
                <form onSubmit={deleteClient} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Are you sure you want to delete the client?
                    </h2>

                    <p className="mt-1 text-sm text-gray-600">
                        Once the client is deleted, all of its resources and
                        data will be permanently deleted. Please confirm you
                        would like to permanently delete the client.
                    </p>

                    <div className="mt-6">
                        <TextInput
                            id="clientId"
                            type="text"
                            name="clientId"
                            value={data.clientId}
                            className="mt-1 block w-3/4 hidden"
                            placeholder="Client Id"
                            disabled
                        />
                    </div>

                    <div className="mt-6 flex justify-end">
                        <SecondaryButton onClick={closeModal}>
                            Cancel
                        </SecondaryButton>
                        <DangerButton className="ms-3" disabled={processing}>
                            Delete Client
                        </DangerButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
