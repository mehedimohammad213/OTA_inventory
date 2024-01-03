import { useState } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import Dropdown from "@/Components/Dropdown";

export default function Index({ auth, services }) {
    const [searchKeyword, setSearchKeyword] = useState("");
    const [filteredStatus, setFilteredStatus] = useState("All");
    const [filteredService, setFilteredService] = useState("All");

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
            service.client.name
                .toLowerCase()
                .includes(searchKeyword.toLowerCase()) &&
            (filteredStatus === "All" ||
                service.status
                    .toLowerCase()
                    .includes(filteredStatus.toLowerCase())) &&
            (filteredService === "All" ||
                service.service
                    .toLowerCase()
                    .includes(filteredService.toLowerCase()))
    );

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
                        <Link
                            href={route("service.create")}
                            className="bg-blue-500 mr-4 text-xs font-bold text-white uppercase px-2 h-10 w-32 rounded-md flex items-center justify-center mb-5"
                        >
                            Issue
                        </Link>
                        <div className="w-full mr-4">
                            <select
                                id="client"
                                name="client"
                                className="block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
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
                        <div className="w-full mr-4">
                            <select
                                id="client"
                                name="client"
                                className="block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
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
                        <div className="w-full">
                            <TextInput
                                id="searchKeyword"
                                type="text"
                                name="searchKeyword"
                                value={searchKeyword}
                                className="block w-full"
                                autoComplete="searchKeyword"
                                placeholder="Search"
                                onChange={handleSearchChange}
                                required
                            />
                        </div>
                    </div>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <div className="overflow-x-auto h-dvh">
                                <table className="w-full bg-white border border-gray-300 table-auto">
                                    <thead>
                                        <tr>
                                            <th className="py-2 px-4 border-b text-center">
                                                ID
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Client
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Service
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Issue Date
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Status
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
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
                                                        {service.client.name}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {service.service}
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {service.issueDate}
                                                    </td>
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
                                                        <div className="hidden sm:flex sm:items-center sm:ms-6">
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
                                                                            href={route(
                                                                                "service.edit",
                                                                                {
                                                                                    id: 1,
                                                                                }
                                                                            )}
                                                                        >
                                                                            View
                                                                        </Dropdown.Link>
                                                                        <Dropdown.Link
                                                                            href={route(
                                                                                "service.edit",
                                                                                {
                                                                                    id: 1,
                                                                                }
                                                                            )}
                                                                            as="button"
                                                                        >
                                                                            Edit
                                                                        </Dropdown.Link>
                                                                        <Dropdown.Link
                                                                            href={route(
                                                                                "service.edit",
                                                                                {
                                                                                    id: 1,
                                                                                }
                                                                            )}
                                                                            as="button"
                                                                        >
                                                                            Approve
                                                                        </Dropdown.Link>
                                                                        <Dropdown.Link
                                                                            href={route(
                                                                                "service.edit",
                                                                                {
                                                                                    id: 1,
                                                                                }
                                                                            )}
                                                                            as="button"
                                                                        >
                                                                            Reject
                                                                        </Dropdown.Link>
                                                                        <Dropdown.Link
                                                                            href={route(
                                                                                "service.edit",
                                                                                {
                                                                                    id: 1,
                                                                                }
                                                                            )}
                                                                            as="button"
                                                                        >
                                                                            Delete
                                                                        </Dropdown.Link>
                                                                    </Dropdown.Content>
                                                                </Dropdown>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
