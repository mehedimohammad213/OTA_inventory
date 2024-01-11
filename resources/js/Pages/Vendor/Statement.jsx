import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import DangerButton from "@/Components/DangerButton.jsx";
import { useState } from "react";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import Modal from "@/Components/Modal.jsx";

export default function Statement({ auth, statement }) {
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
                    <Link
                        href={route("vendor.index")}
                        className="bg-blue-500 mr-5 text-xs font-bold text-white uppercase px-2 h-9 w-32 rounded-md flex items-center justify-center mb-5"
                    >
                        Back
                    </Link>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <div className="overflow-x-auto overflow-y-auto h-70vh">
                                <table className="w-full bg-white border border-gray-300">
                                    <thead>
                                        <tr>
                                            <th className="py-2 px-4 border-b text-center">
                                                Issue Date
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Service Type
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Service Details
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Pax Name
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
                                                Invoice No
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Note
                                            </th>
                                            <th className="py-2 px-4 border-b text-center">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td className="py-2 px-4 border-b text-center">
                                                {statement}
                                            </td>
                                            <td className="py-2 px-4 border-b text-center">
                                                {statement}
                                            </td>
                                            <td className="py-2 px-4 border-b text-center">
                                                {statement}
                                            </td>
                                            <td className="py-2 px-4 border-b text-center">
                                                {statement}
                                            </td>
                                            <td className="py-2 px-4 border-b text-center">
                                                {statement}
                                            </td>
                                            <td className="py-2 px-4 border-b text-center">
                                                {statement}
                                            </td>
                                            <td className="py-2 px-4 border-b text-center">
                                                {statement}
                                            </td>
                                            <td className="py-2 px-4 border-b text-center">
                                                {statement}
                                            </td>
                                            <td className="py-2 px-4 border-b text-center">
                                                {statement}
                                            </td>
                                            <td className="py-2 px-4 border-b text-center">
                                                {statement}
                                            </td>
                                        </tr>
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
