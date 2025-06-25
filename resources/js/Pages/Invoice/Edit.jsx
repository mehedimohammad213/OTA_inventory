import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import { useEffect } from "react";
import InputLabel from "@/Components/InputLabel.jsx";
import TextInput from "@/Components/TextInput.jsx";
import InputError from "@/Components/InputError.jsx";
import PrimaryButton from "@/Components/PrimaryButton.jsx";

export default function Edit({ auth, invoice }) {
    // const { data, setData, patch, processing, errors, reset } = useForm({
    //     name: client.name,
    //     balance: client.balance,
    //     contactPerson: JSON.parse(client.contactPerson),
    //     address: client.address,
    // });

    useEffect(() => {
        // return () => {
        //     reset('password');
        // };
    }, []);

    // const contactPersonHandler = (purpose, index = "") => {
    //     if (purpose === "add") {
    //         const tempObj = {
    //             name: "",
    //             designation: "",
    //             email: "",
    //             phone: "",
    //         };

    //         setData("contactPerson", [...data.contactPerson, tempObj]);
    //     } else if (purpose === "remove") {
    //         const updatedDetails = [...data.contactPerson];
    //         updatedDetails.splice(index, 1);
    //         setData("contactPerson", updatedDetails);
    //     }
    // };

    const submit = (e) => {
        e.preventDefault();
        patch(route("invoice.update", { id: invoice.id }));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Invoice
                </h2>
            }
        >
            <Head title="Invoice" />

            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <Link
                        href={route("invoice.index")}
                        className="bg-blue-500 mr-5 text-xs font-bold text-white uppercase px-2 h-9 w-32 rounded-md flex items-center justify-center mb-5"
                    >
                        Back
                    </Link>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <h2 className="mb-5 font-semibold">
                                Edit invoice #{invoice.id}
                            </h2>
                            <form onSubmit={submit}>
                                <div className="flex space-x-4">
                                    <div className="w-1/2">
                                        <InputLabel
                                            htmlFor="name"
                                            value={
                                                <>
                                                    Company / Customer Name
                                                    <span className="text-red-400">
                                                        {" "}
                                                        *
                                                    </span>
                                                </>
                                            }
                                        />
                                        <TextInput
                                            id="name"
                                            type="text"
                                            name="name"
                                            // value={data.name}
                                            className="mt-1 block w-full"
                                            autoComplete="name"
                                            isFocused={true}
                                            required
                                            // onChange={(e) =>
                                            //     setData("name", e.target.value)
                                            // }
                                        />
                                        <InputError
                                            // message={errors.name}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="w-1/2">
                                        <InputLabel
                                            htmlFor="balance"
                                            value={
                                                <>
                                                    Opening Balance
                                                    <span className="text-red-400">
                                                        {" "}
                                                        *
                                                    </span>
                                                </>
                                            }
                                        />
                                        <TextInput
                                            id="balance"
                                            type="number"
                                            name="balance"
                                            // value={data.balance}
                                            className="mt-1 block w-full"
                                            autoComplete="balance"
                                            required
                                            disabled={
                                                auth.user.role === "USER"
                                                    ? true
                                                    : false
                                            }
                                            // onChange={(e) =>
                                            //     setData(
                                            //         "balance",
                                            //         e.target.value
                                            //     )
                                            // }
                                        />
                                        <InputError
                                            // message={errors.balance}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center justify-start mt-4">
                                    <h2>Contact person</h2>
                                    <div
                                        className="rounded-full bg-green-500 p-2 mx-2"
                                        // onClick={() =>
                                        //     contactPersonHandler("add")
                                        // }
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            className="h-5 w-5 text-white cursor-pointer"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M12 4v16m8-8H4"
                                            />
                                        </svg>
                                    </div>
                                </div>
                                {/* {data.contactPerson.map((contact, index) => (
                                    <div className="flex space-x-4 mt-1">
                                        <div className="w-1/4">
                                            <InputLabel
                                                htmlFor={`name_${index}`}
                                                value={
                                                    <>
                                                        Name
                                                        <span className="text-red-400">
                                                            {" "}
                                                            *
                                                        </span>
                                                    </>
                                                }
                                            />
                                            <TextInput
                                                id={`name_${index}`}
                                                type="text"
                                                required
                                                name={`name_${index}`}
                                                value={contact.name}
                                                className="mt-1 block w-full"
                                                autoComplete={`name_${index}`}
                                                onChange={(e) => {
                                                    const newContactPerson = [
                                                        ...data.contactPerson,
                                                    ];
                                                    newContactPerson[
                                                        index
                                                    ].name = e.target.value;
                                                    setData((prevData) => ({
                                                        ...prevData,
                                                        contactPerson:
                                                            newContactPerson,
                                                    }));
                                                }}
                                            />
                                            <InputError
                                                message={
                                                    errors &&
                                                    errors.contactPerson &&
                                                    errors.contactPerson[index]
                                                        ? errors.contactPerson[
                                                              index
                                                          ].name
                                                        : ""
                                                }
                                                className="mt-2"
                                            />
                                        </div>
                                        <div className="w-1/4">
                                            <InputLabel
                                                htmlFor={`designation_${index}`}
                                                value="Designation"
                                            />
                                            <TextInput
                                                id={`designation_${index}`}
                                                type="text"
                                                name={`designation_${index}`}
                                                value={contact.designation}
                                                className="mt-1 block w-full"
                                                autoComplete={`designation_${index}`}
                                                onChange={(e) => {
                                                    const newContactPerson = [
                                                        ...data.contactPerson,
                                                    ];
                                                    newContactPerson[
                                                        index
                                                    ].designation =
                                                        e.target.value;
                                                    setData((prevData) => ({
                                                        ...prevData,
                                                        contactPerson:
                                                            newContactPerson,
                                                    }));
                                                }}
                                            />
                                            <InputError
                                                message={
                                                    errors &&
                                                    errors.contactPerson &&
                                                    errors.contactPerson[index]
                                                        ? errors.contactPerson[
                                                              index
                                                          ].designation
                                                        : ""
                                                }
                                                className="mt-2"
                                            />
                                        </div>
                                        <div className="w-1/4">
                                            <InputLabel
                                                htmlFor={`email_${index}`}
                                                value="Email"
                                            />
                                            <TextInput
                                                id={`email_${index}`}
                                                type="email"
                                                name={`email_${index}`}
                                                value={contact.email}
                                                className="mt-1 block w-full"
                                                autoComplete={`email_${index}`}
                                                onChange={(e) => {
                                                    const newContactPerson = [
                                                        ...data.contactPerson,
                                                    ];
                                                    newContactPerson[
                                                        index
                                                    ].email = e.target.value;
                                                    setData((prevData) => ({
                                                        ...prevData,
                                                        contactPerson:
                                                            newContactPerson,
                                                    }));
                                                }}
                                            />
                                            <InputError
                                                message={
                                                    errors &&
                                                    errors.contactPerson &&
                                                    errors.contactPerson[index]
                                                        ? errors.contactPerson[
                                                              index
                                                          ].email
                                                        : ""
                                                }
                                                className="mt-2"
                                            />
                                        </div>
                                        <div className="w-1/4">
                                            <InputLabel
                                                htmlFor={`phone_${index}`}
                                                value={
                                                    <>
                                                        Phone
                                                        <span className="text-red-400">
                                                            {" "}
                                                            *
                                                        </span>
                                                    </>
                                                }
                                            />
                                            <TextInput
                                                id={`phone_${index}`}
                                                type="tel"
                                                required
                                                name={`phone_${index}`}
                                                value={contact.phone}
                                                className="mt-1 block w-full"
                                                autoComplete={`phone_${index}`}
                                                onChange={(e) => {
                                                    const newContactPerson = [
                                                        ...data.contactPerson,
                                                    ];
                                                    newContactPerson[
                                                        index
                                                    ].phone = e.target.value;
                                                    setData((prevData) => ({
                                                        ...prevData,
                                                        contactPerson:
                                                            newContactPerson,
                                                    }));
                                                }}
                                            />
                                            <InputError
                                                message={
                                                    errors &&
                                                    errors.contactPerson &&
                                                    errors.contactPerson[index]
                                                        ? errors.contactPerson[
                                                              index
                                                          ].phone
                                                        : ""
                                                }
                                                className="mt-2"
                                            />
                                        </div>

                                        <div
                                            className="rounded-full bg-red-500 p-2 m-6"
                                            onClick={() =>
                                                contactPersonHandler(
                                                    "remove",
                                                    index
                                                )
                                            }
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                                className="h-5 w-5 text-white cursor-pointer"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="2"
                                                    d="M20 12H4"
                                                />
                                            </svg>
                                        </div>
                                    </div>
                                ))} */}
                                <div className="flex space-x-4 mt-4">
                                    <div className="w-full">
                                        <InputLabel
                                            htmlFor="address"
                                            value="Billing Address"
                                        />
                                        <TextInput
                                            id="address"
                                            type="text"
                                            name="address"
                                            // value={data.address}
                                            className="mt-1 block w-full"
                                            autoComplete="address"
                                            // onChange={(e) =>
                                            //     setData(
                                            //         "address",
                                            //         e.target.value
                                            //     )
                                            // }
                                        />
                                        <InputError
                                            // message={errors.address}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center justify-end mt-4">
                                    <PrimaryButton
                                        className="ms-4 bg-green-500"
                                        // disabled={processing}
                                    >
                                        Save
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
