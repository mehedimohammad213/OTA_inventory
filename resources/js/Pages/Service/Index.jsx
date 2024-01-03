import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";

export default function Index({ auth, services }) {
    console.log(services)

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
                            className="bg-black mr-5 text-xs font-bold text-white uppercase px-2 h-9 w-32 rounded-md flex items-center justify-center mb-5"
                        >
                            Issue
                        </Link>
                        <div className="w-full">
                            <TextInput
                                id="searchKeyword"
                                type="text"
                                name="searchKeyword"
                                // value={searchKeyword}
                                className="h-9 block w-full"
                                autoComplete="searchKeyword"
                                placeholder="Search"
                                // onChange={handleSearchChange}
                                required
                            />
                        </div>
                    </div>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <div className="overflow-x-auto">
                                <table className="w-full bg-white border border-gray-300 table-auto">
                                    <thead>
                                        {/* <tr>
                                            <th className="py-2 px-4 border-b text-center">
                                                ID
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Issue Date
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Client
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Passport No
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Passport Type
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Country
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Visa Type
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Vendor
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Cost
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Sale
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Vendor Paid Amount
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Client Paid Amount
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Profit
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Status
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Action
                                            </th>
                                        </tr> */}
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
                                        {services.map((service, index) => (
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

                                                <td className="py-2 px-4 border-b text-center">
                                                    <Link
                                                        href={route(
                                                            "service.edit",
                                                            { id: 1 }
                                                        )}
                                                        className="bg-black text-xs font-bold text-white uppercase px-2 h-9 w-24 rounded-md flex items-center justify-center inline-flex mx-2"
                                                    >
                                                        Details
                                                    </Link>
                                                    <Link
                                                        href={route(
                                                            "service.edit",
                                                            { id: 1 }
                                                        )}
                                                        className="bg-black text-xs font-bold text-white uppercase px-2 h-9 w-24 rounded-md flex items-center justify-center inline-flex mx-2"
                                                    >
                                                        Delete
                                                    </Link>
                                                    {service.status ===
                                                        "PENDING" && (
                                                        <Link
                                                            href={route(
                                                                "service.edit",
                                                                { id: 1 }
                                                            )}
                                                            className="bg-black text-xs font-bold text-white uppercase px-2 h-9 w-24 rounded-md flex items-center justify-center inline-flex mx-2"
                                                        >
                                                            Edit
                                                        </Link>
                                                    )}
                                                    {/*<Link href={route('service.edit', {id:1})} className="bg-black text-xs font-bold text-white uppercase px-2 h-9 w-24 rounded-md flex items-center justify-center inline-flex mx-2">Delete</Link>*/}
                                                </td>
                                            </tr>
                                        ))}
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
