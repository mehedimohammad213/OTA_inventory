import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import { useEffect } from "react";
import InputLabel from "@/Components/InputLabel.jsx";
import TextInput from "@/Components/TextInput.jsx";
import InputError from "@/Components/InputError.jsx";
import PrimaryButton from "@/Components/PrimaryButton.jsx";

export default function Add({ auth }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: "",
        closingBalance: null,
        email: "",
        phone: "",
        officePhone: "",
        city: "",
        state: "",
        postalCode: "",
        address: "",
        closingBalanceDate: "",
        category: "",
    });

    useEffect(() => {
        // return () => {
        //     reset('password');
        // };
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route("vendor.store"));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Client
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
                            <h2 className="mb-5">Add vendor</h2>
                            <form onSubmit={submit}>
                                <div className="flex space-x-4">
                                    <div className="w-1/4">
                                        <InputLabel
                                            htmlFor="name"
                                            value="Name"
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
                                    <div className="w-1/4">
                                        <InputLabel
                                            htmlFor="closingBalance"
                                            value="Closing Balance"
                                        />
                                        <TextInput
                                            id="closingBalance"
                                            type="number"
                                            name="closingBalance"
                                            value={data.closingBalance}
                                            className="mt-1 block w-full"
                                            autoComplete="closingBalance"
                                            required
                                            onChange={(e) =>
                                                setData(
                                                    "closingBalance",
                                                    e.target.value
                                                )
                                            }
                                        />
                                        <InputError
                                            message={errors.closingBalance}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="w-1/4">
                                        <InputLabel
                                            htmlFor="closingBalanceDate"
                                            value="Closing Balance Date"
                                        />
                                        <TextInput
                                            id="closingBalanceDate"
                                            type="date"
                                            name="closingBalanceDate"
                                            value={data.closingBalanceDate}
                                            className="mt-1 block w-full"
                                            autoComplete="closingBalanceDate"
                                            required
                                            onChange={(e) =>
                                                setData(
                                                    "closingBalanceDate",
                                                    e.target.value
                                                )
                                            }
                                        />
                                        <InputError
                                            message={errors.closingBalanceDate}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="w-1/4">
                                        <InputLabel
                                            htmlFor="category"
                                            value="Category"
                                        />
                                        <select
                                            id="category"
                                            name="category"
                                            className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                            value={data.category}
                                            required
                                            onChange={(e) =>
                                                setData(
                                                    "category",
                                                    e.target.value
                                                )
                                            }
                                        >
                                            <option value="">Select</option>
                                            <option value="Visa">Visa</option>
                                        </select>
                                        <InputError
                                            message={errors.category}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>
                                <div className="flex space-x-4 mt-4">
                                    <div className="w-1/4">
                                        <InputLabel
                                            htmlFor="phone"
                                            value="Phone"
                                        />
                                        <TextInput
                                            id="phone"
                                            type="tel"
                                            name="phone"
                                            value={data.phone}
                                            className="mt-1 block w-full"
                                            autoComplete="phone"
                                            onChange={(e) =>
                                                setData("phone", e.target.value)
                                            }
                                        />
                                        <InputError
                                            message={errors.phone}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="w-1/4">
                                        <InputLabel
                                            htmlFor="officePhone"
                                            value="Office Phone"
                                        />
                                        <TextInput
                                            id="officePhone"
                                            type="tel"
                                            name="officePhone"
                                            value={data.officePhone}
                                            className="mt-1 block w-full"
                                            autoComplete="officePhone"
                                            onChange={(e) =>
                                                setData(
                                                    "officePhone",
                                                    e.target.value
                                                )
                                            }
                                        />
                                        <InputError
                                            message={errors.officePhone}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="w-1/4">
                                        <InputLabel
                                            htmlFor="city"
                                            value="City"
                                        />
                                        <TextInput
                                            id="city"
                                            type="text"
                                            name="city"
                                            value={data.city}
                                            className="mt-1 block w-full"
                                            autoComplete="city"
                                            onChange={(e) =>
                                                setData("city", e.target.value)
                                            }
                                        />
                                        <InputError
                                            message={errors.city}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="w-1/4">
                                        <InputLabel
                                            htmlFor="state"
                                            value="State"
                                        />
                                        <TextInput
                                            id="state"
                                            type="text"
                                            name="state"
                                            value={data.state}
                                            className="mt-1 block w-full"
                                            autoComplete="state"
                                            onChange={(e) =>
                                                setData("state", e.target.value)
                                            }
                                        />
                                        <InputError
                                            message={errors.state}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>
                                <div className="flex space-x-4 mt-4">
                                    <div className="w-1/3">
                                        <InputLabel
                                            htmlFor="email"
                                            value="Email"
                                        />
                                        <TextInput
                                            id="email"
                                            type="email"
                                            name="email"
                                            value={data.email}
                                            className="mt-1 block w-full"
                                            autoComplete="email"
                                            onChange={(e) =>
                                                setData("email", e.target.value)
                                            }
                                        />
                                        <InputError
                                            message={errors.email}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="w-1/3">
                                        <InputLabel
                                            htmlFor="postalCode"
                                            value="Postal Code"
                                        />
                                        <TextInput
                                            id="postalCode"
                                            type="text"
                                            name="postalCode"
                                            value={data.postalCode}
                                            className="mt-1 block w-full"
                                            autoComplete="postalCode"
                                            onChange={(e) =>
                                                setData(
                                                    "postalCode",
                                                    e.target.value
                                                )
                                            }
                                        />
                                        <InputError
                                            message={errors.postalCode}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="w-1/3">
                                        <InputLabel
                                            htmlFor="address"
                                            value="Address"
                                        />
                                        <TextInput
                                            id="address"
                                            type="text"
                                            name="address"
                                            value={data.address}
                                            className="mt-1 block w-full"
                                            autoComplete="address"
                                            onChange={(e) =>
                                                setData(
                                                    "address",
                                                    e.target.value
                                                )
                                            }
                                        />
                                        <InputError
                                            message={errors.address}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center justify-end mt-4">
                                    <PrimaryButton
                                        className="ms-4 bg-green-500"
                                        disabled={processing}
                                    >
                                        Add
                                    </PrimaryButton>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
