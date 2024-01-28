import { useState } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import DangerButton from "@/Components/DangerButton.jsx";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import Dropdown from "@/Components/Dropdown";
import Modal from "@/Components/Modal.jsx";
import PrimaryButton from "@/Components/PrimaryButton";

export default function Index({ auth, services }) {
    const {
        data,
        setData,
        delete: destroy,
        patch,
        processing,
        reset,
        errors,
    } = useForm({
        serviceId: "",
    });

    const [searchKeyword, setSearchKeyword] = useState("");
    const [filteredStatus, setFilteredStatus] = useState("All");
    const [filteredService, setFilteredService] = useState("All");
    const [confirmingServiceDeletion, setConfirmingServiceDeletion] =
        useState(false);
    const [confirmingServiceApproval, setConfirmingServiceApproval] =
        useState(false);
    const [confirmingServiceRejection, setConfirmingServiceRejection] =
        useState(false);

    const handleSearchChange = (e) => {
        setSearchKeyword(e.target.value);
    };

    const handleStatusChange = (e) => {
        setFilteredStatus(e.target.value);
    };

    const handleServiceChange = (e) => {
        setFilteredService(e.target.value);
    };

    const filteredServices = services.filter(
        (service) =>
            (service.client.name
                .toLowerCase()
                .includes(searchKeyword.toLowerCase()) ||
            auth.user.role === "USER"
                ? service.client.name
                      .toLowerCase()
                      .includes(searchKeyword.toLowerCase())
                : service.added_by.name
                      .toLowerCase()
                      .includes(searchKeyword.toLowerCase())) &&
            (filteredStatus === "All" ||
                service.status
                    .toLowerCase()
                    .includes(filteredStatus.toLowerCase())) &&
            (filteredService === "All" ||
                service.service
                    .toLowerCase()
                    .includes(filteredService.toLowerCase()))
    );

    const confirmServiceDeletion = (event, id) => {
        event.preventDefault();
        setConfirmingServiceDeletion(true);
        setData("serviceId", id);
    };

    const confirmServiceApproval = (event, id) => {
        event.preventDefault();
        setConfirmingServiceApproval(true);
        setData("serviceId", id);
    };

    const confirmServiceRejection = (event, id) => {
        event.preventDefault();
        setConfirmingServiceRejection(true);
        setData("serviceId", id);
    };

    const closeModal = () => {
        setConfirmingServiceDeletion(false);
        reset();
    };

    const closeApproveModal = () => {
        setConfirmingServiceApproval(false);
        reset();
    };

    const closeRejectModal = () => {
        setConfirmingServiceRejection(false);
        reset();
    };

    const deleteService = (e) => {
        e.preventDefault();

        destroy(route("service.destroy"), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onFinish: () => reset(),
        });
    };

    const approveService = (e) => {
        e.preventDefault();

        patch(route("service.approve"), {
            preserveScroll: true,
            onSuccess: () => closeApproveModal(),
            onFinish: () => reset(),
        });
    };

    const rejectService = (e) => {
        e.preventDefault();

        patch(route("service.reject"), {
            preserveScroll: true,
            onSuccess: () => closeRejectModal(),
            onFinish: () => reset(),
        });
    };

    const prettifyDate = (date) => {
        return new Date(date).toLocaleString("en-US", {
            day: "2-digit",
            month: "2-digit",
            year: "2-digit",
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Service
                </h2>
            }
        >
            <Head title="Service" />

            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex">
                        <div className="w-1/4 mr-4">
                            <select
                                id="client"
                                name="client"
                                className="block w-full h-9 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                value={filteredService}
                                onChange={handleServiceChange}
                            >
                                <option value="" disabled>
                                    Select Service
                                </option>
                                <option value="All">All</option>
                                <option value="Visa">Visa</option>
                            </select>
                        </div>
                        <div className="w-1/4 mr-4">
                            <select
                                id="client"
                                name="client"
                                className="block w-full h-9 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                value={filteredStatus}
                                onChange={handleStatusChange}
                            >
                                <option value="" disabled>
                                    Select Status
                                </option>
                                <option value="All">All</option>
                                <option value="PENDING">PENDING</option>
                                <option value="APPROVED">APPROVED</option>
                                <option value="REJECTED">REJECTED</option>
                            </select>
                        </div>
                        {auth.user.role === "USER" ||
                        auth.user.role === "ADMIN" || auth.user.role === "ACCOUNTANT" ? (
                            <>
                                <div className="w-1/3">
                                    <TextInput
                                        id="searchKeyword"
                                        type="text"
                                        name="searchKeyword"
                                        value={searchKeyword}
                                        className="block w-full h-9"
                                        autoComplete="searchKeyword"
                                        placeholder="Search"
                                        onChange={handleSearchChange}
                                        required
                                    />
                                </div>
                                <Link
                                    href={route("service.create")}
                                    className="bg-blue-500 ml-4 text-xs font-bold text-white uppercase px-2 h-9 w-1/6 rounded-md flex items-center justify-center"
                                >
                                    Issue
                                </Link>
                            </>
                        ) : (
                            <div className="w-1/2">
                                <TextInput
                                    id="searchKeyword"
                                    type="text"
                                    name="searchKeyword"
                                    value={searchKeyword}
                                    className="block w-full h-9"
                                    autoComplete="searchKeyword"
                                    placeholder="Search"
                                    onChange={handleSearchChange}
                                    required
                                />
                            </div>
                        )}
                    </div>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-5">
                        <div className="p-6 text-gray-900">
                            {filteredServices.length > 0 ? (
                                <div className="overflow-x-auto overflow-y-auto h-70vh">
                                    <table className="w-full bg-white border border-gray-300 table-auto">
                                        <thead>
                                            <tr>
                                                <th className="py-2 px-4 border-b text-center">
                                                    ID
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Client / Company Name
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Pax Name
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
                                                    Issue Date
                                                </th>
                                                {auth.user.role ===
                                                    "ACCOUNTANT" && (
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Added By
                                                    </th>
                                                )}
                                                {auth.user.role === "USER" && (
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Reviewed By
                                                    </th>
                                                )}
                                                <th className="py-2 px-4 border-b text-center">
                                                    Ledger Status
                                                </th>
                                                <th className="py-2 px-4 border-b text-right">
                                                    Action
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredServices.map(
                                                (service, index) => (
                                                    <tr>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {service.id}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {
                                                                service.client
                                                                    .name
                                                            }
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {
                                                                service.customerName
                                                            }
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {service.service}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {service.cost
                                                                .toString()
                                                                .replace(
                                                                    /\B(?=(\d{3})+(?!\d))/g,
                                                                    ","
                                                                )}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {service.sale
                                                                .toString()
                                                                .replace(
                                                                    /\B(?=(\d{3})+(?!\d))/g,
                                                                    ","
                                                                )}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {service.profit
                                                                .toString()
                                                                .replace(
                                                                    /\B(?=(\d{3})+(?!\d))/g,
                                                                    ","
                                                                )}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {prettifyDate(
                                                                service.issueDate
                                                            )}
                                                        </td>
                                                        {auth.user.role ===
                                                            "ACCOUNTANT" && (
                                                            <td className="py-2 px-4 border-b text-center">
                                                                {
                                                                    service
                                                                        .added_by
                                                                        .name
                                                                }
                                                            </td>
                                                        )}
                                                        {auth.user.role ===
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
                                                                {service.status}
                                                            </div>
                                                        </td>

                                                        <td className="py-2 px-4 border-b text-right">
                                                            <div className="ms-3 relative">
                                                                <Dropdown>
                                                                    <Dropdown.Trigger>
                                                                        <span className="inline-flex rounded-md">
                                                                            <button
                                                                                type="button"
                                                                                className=" text-gray-500 bg-white hover:text-gray-700 focus:outline-none transition ease-in-out duration-150"
                                                                            >
                                                                                <span className="mr-1 text-lg font-bold">
                                                                                    &#8942;
                                                                                </span>
                                                                            </button>
                                                                        </span>
                                                                    </Dropdown.Trigger>

                                                                    <Dropdown.Content>
                                                                        <Dropdown.Link
                                                                            href={`${route(
                                                                                "service.edit",
                                                                                {
                                                                                    id: service.id,
                                                                                }
                                                                            )}?type=show`}
                                                                            className="text-blue-500"
                                                                        >
                                                                            View
                                                                            Details
                                                                        </Dropdown.Link>
                                                                        {service.status ===
                                                                            "PENDING" &&
                                                                            (auth
                                                                                .user
                                                                                .role ===
                                                                                "USER" ||
                                                                                auth
                                                                                    .user
                                                                                    .role ===
                                                                                    "ADMIN") && (
                                                                                <Dropdown.Link
                                                                                    href={`${route(
                                                                                        "service.edit",
                                                                                        {
                                                                                            id: service.id,
                                                                                        }
                                                                                    )}?type=edit`}
                                                                                    as="button"
                                                                                    className="text-yellow-500"
                                                                                >
                                                                                    Edit
                                                                                </Dropdown.Link>
                                                                            )}
                                                                        {service.status ===
                                                                            "PENDING" &&
                                                                            (auth
                                                                                .user
                                                                                .role ===
                                                                                "ACCOUNTANT" ||
                                                                                auth
                                                                                    .user
                                                                                    .role ===
                                                                                    "ADMIN") && (
                                                                                <Dropdown.Link
                                                                                    onClick={(
                                                                                        event


                                                                                        ) =>
                                                                                        confirmServiceApproval(
                                                                                            event,
                                                                                            service.id
                                                                                        )
                                                                                    }
                                                                                    className="text-green-500"
                                                                                >
                                                                                    Approve
                                                                                </Dropdown.Link>
                                                                            )}
                                                                        {service.status ===
                                                                            "PENDING" &&
                                                                            auth
                                                                                .user
                                                                                .role ===
                                                                                "ADMIN" && (
                                                                                <Dropdown.Link
                                                                                    onClick={(
                                                                                        event
                                                                                    ) =>
                                                                                        confirmServiceRejection(
                                                                                            event,
                                                                                            service.id
                                                                                        )
                                                                                    }
                                                                                    className="text-red-400"
                                                                                >
                                                                                    Reject
                                                                                </Dropdown.Link>
                                                                            )}
                                                                        {service.status ===
                                                                            "PENDING" &&
                                                                            (auth
                                                                                .user
                                                                                .role ===
                                                                                "USER" ||
                                                                                auth
                                                                                    .user
                                                                                    .role ===
                                                                                    "ADMIN") && (
                                                                                <Dropdown.Link
                                                                                    onClick={(
                                                                                        event
                                                                                    ) =>
                                                                                        confirmServiceDeletion(
                                                                                            event,
                                                                                            service.id
                                                                                        )
                                                                                    }
                                                                                    className="text-red-500"
                                                                                >
                                                                                    Delete
                                                                                </Dropdown.Link>
                                                                            )}
                                                                    </Dropdown.Content>
                                                                </Dropdown>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )
                                            )}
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
            <Modal show={confirmingServiceDeletion} onClose={closeModal}>
                <form onSubmit={deleteService} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Are you sure you want to delete the service?
                    </h2>

                    <p className="mt-1 text-sm text-gray-600">
                        Once the service is deleted, all of its resources and
                        data will be permanently deleted. Please confirm you
                        would like to permanently delete the service.
                    </p>

                    <div className="mt-6">
                        <TextInput
                            id="serviceId"
                            type="text"
                            name="serviceId"
                            value={data.serviceId}
                            className="mt-1 block w-3/4 hidden"
                            placeholder="Service Id"
                            disabled
                        />
                    </div>

                    <div className="mt-6 flex justify-end">
                        <SecondaryButton onClick={closeModal}>
                            Cancel
                        </SecondaryButton>
                        <DangerButton className="ms-3" disabled={processing}>
                            Delete Service
                        </DangerButton>
                    </div>
                </form>
            </Modal>
            <Modal show={confirmingServiceApproval} onClose={closeApproveModal}>
                <form onSubmit={approveService} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Are you sure you want to approve the service?
                    </h2>

                    <p className="mt-1 text-sm text-gray-600">
                        Once the service is approved, it can't be undone. Please
                        confirm you would like to approve the service.
                    </p>

                    <div className="mt-6">
                        <TextInput
                            id="serviceId"
                            type="text"
                            name="serviceId"
                            value={data.serviceId}
                            className="mt-1 block w-3/4 hidden"
                            placeholder="Service Id"
                            disabled
                        />
                    </div>

                    <div className="mt-6 flex justify-end">
                        <SecondaryButton onClick={closeApproveModal}>
                            Cancel
                        </SecondaryButton>
                        <PrimaryButton
                            className="ms-3 bg-green-500"
                            disabled={processing}
                        >
                            Approve
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            <Modal show={confirmingServiceRejection} onClose={closeRejectModal}>
                <form onSubmit={rejectService} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Are you sure you want to reject the service?
                    </h2>

                    <p className="mt-1 text-sm text-gray-600">
                        Once the service is rejected, it can't be undone. Please
                        confirm you would like to reject the service.
                    </p>

                    <div className="mt-6">
                        <TextInput
                            id="serviceId"
                            type="text"
                            name="serviceId"
                            value={data.serviceId}
                            className="mt-1 block w-3/4 hidden"
                            placeholder="Service Id"
                            disabled
                        />
                    </div>

                    <div className="mt-6 flex justify-end">
                        <SecondaryButton onClick={closeApproveModal}>
                            Cancel
                        </SecondaryButton>
                        <DangerButton
                            className="ms-3 bg-green-500"
                            disabled={processing}
                        >
                            Reject
                        </DangerButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
