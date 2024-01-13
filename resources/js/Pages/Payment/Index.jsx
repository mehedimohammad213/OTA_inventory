import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import InputLabel from "@/Components/InputLabel.jsx";
import InputError from "@/Components/InputError.jsx";
import DangerButton from "@/Components/DangerButton.jsx";
import { useState } from "react";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import Modal from "@/Components/Modal.jsx";

export default function Index({ auth }) {
    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Payment
                </h2>
            }
        >
            <Head title="Payment" />

            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <h3>Make Payment</h3>
                            <div className="w-full mt-3">
                                <InputLabel
                                    htmlFor="paymentType"
                                    value="Payment Mode"
                                />
                                <select
                                    id="paymentType"
                                    name="paymentType"
                                    className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                    // value={data.category}
                                    required
                                    // onChange={(e) =>
                                    //     setData("category", e.target.value)
                                    // }
                                >
                                    <option value="">Select</option>
                                    <option value="Cash">Cash</option>
                                    <option value="bkash">bkash</option>
                                    <option value="UCB">UCB</option>
                                    <option value="Prime Bank">
                                        Prime Bank
                                    </option>
                                    <option value="SCB">SCB</option>
                                    <option value="DBBL">DBBL</option>
                                </select>
                                <InputError
                                    // message={errors.category}
                                    className="mt-2"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
