import { Head } from "@inertiajs/react";
import GuestLayout from "@/Layouts/GuestLayout";

export default function Show({ all_services }) {
    console.log(all_services);

    return (
        <GuestLayout title="Service Status">
            <Head title="Service Status" />

            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900 overflow-y-auto h-77vh">
                            {/* <h2 className="mb-5">Service</h2> */}
                            <div className="overflow-x-auto">
                                <table className="w-full bg-white border border-gray-300">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="py-2 px-4 border-b text-left">
                                                Serial
                                            </th>
                                            <th className="py-2 px-4 border-b text-left">
                                                Name
                                            </th>
                                            <th className="py-2 px-4 border-b text-left">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {all_services.map((service, index) => (
                                            <tr
                                                key={index}
                                                className="hover:bg-gray-50"
                                            >
                                                <td className="py-2 px-4 border-b">
                                                    {index + 1}
                                                </td>
                                                <td className="py-2 px-4 border-b">
                                                    {service.customerName ||
                                                        "N/A"}
                                                </td>
                                                <td className="py-2 px-4 border-b">
                                                    <span
                                                        className={`inline-block px-2 py-1 rounded-full text-sm ${
                                                            service.visa_status ===
                                                            "APPROVED"
                                                                ? "bg-green-100 text-green-800"
                                                                : service.visa_status ===
                                                                  "REJECTED"
                                                                ? "bg-red-100 text-red-800"
                                                                : "bg-yellow-100 text-yellow-800"
                                                        }`}
                                                    >
                                                        {service.visa_status ||
                                                            "PENDING"}
                                                    </span>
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
        </GuestLayout>
    );
}
