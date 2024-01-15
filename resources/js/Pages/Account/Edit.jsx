import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import { useEffect } from "react";
import InputLabel from "@/Components/InputLabel.jsx";
import TextInput from "@/Components/TextInput.jsx";
import InputError from "@/Components/InputError.jsx";
import PrimaryButton from "@/Components/PrimaryButton.jsx";

export default function Edit({ auth, account }) {
    const { data, setData, patch, processing, errors, reset } = useForm({
        name: account.name,
        subNames: JSON.parse(account.subNames),
        balance: account.balance,
        type: account.type,
    });

    useEffect(() => {
        // return () => {
        //     reset('password');
        // };
    }, []);

    const subNameHandler = (purpose, index = "") => {
        if (purpose === "add") {
            const oneDigit = Math.floor(Math.random() * 10000);
            const tempObj = {
                id: oneDigit,
                name: "",
            };

            setData("subNames", [...data.subNames, tempObj]);
        } else if (purpose === "remove") {
            const updatedDetails = [...data.subNames];
            updatedDetails.splice(index, 1);
            setData("subNames", updatedDetails);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        patch(route("account.update", { id: account.id }));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Account
                </h2>
            }
        >
            <Head title="Account" />

            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <Link
                        href={route("account.index")}
                        className="bg-blue-500 mr-5 text-xs font-bold text-white uppercase px-2 h-9 w-32 rounded-md flex items-center justify-center mb-5"
                    >
                        Back
                    </Link>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <h2 className="mb-5 font-semibold">
                                Edit account #{account.id}
                            </h2>
                            <form onSubmit={submit}>
                                <div className="flex space-x-4">
                                    <div className="w-1/3">
                                        <InputLabel
                                            htmlFor="name"
                                            value="Account Name"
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
                                            disabled
                                            onChange={(e) =>
                                                setData("name", e.target.value)
                                            }
                                        />
                                        <InputError
                                            message={errors.name}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="w-1/3">
                                        <InputLabel
                                            htmlFor="type"
                                            value="Type"
                                        />
                                        <TextInput
                                            id="type"
                                            type="text"
                                            name="type"
                                            value={data.type}
                                            className="mt-1 block w-full"
                                            autoComplete="type"
                                            required
                                            disabled
                                            onChange={(e) =>
                                                setData("type", e.target.value)
                                            }
                                        />
                                        <InputError
                                            message={errors.type}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="w-1/3">
                                        <InputLabel
                                            htmlFor="balance"
                                            value="Opening Balance"
                                        />
                                        <TextInput
                                            id="balance"
                                            type="number"
                                            name="balance"
                                            value={data.balance}
                                            className="mt-1 block w-full"
                                            autoComplete="balance"
                                            required
                                            disabled
                                            onChange={(e) =>
                                                setData(
                                                    "balance",
                                                    e.target.value
                                                )
                                            }
                                        />
                                        <InputError
                                            message={errors.balance}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center justify-start mt-4">
                                    <h2>Sub Category</h2>
                                    <div
                                        className="rounded-full bg-green-500 p-2 mx-2"
                                        onClick={() => subNameHandler("add")}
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
                                {data.subNames.map((subName, index) => (
                                    <div className="flex space-x-4 mt-1">
                                        <div className="w-full">
                                            <InputLabel
                                                htmlFor={`name_${index}`}
                                                value="Name"
                                            />
                                            <TextInput
                                                id={`name_${index}`}
                                                type="text"
                                                name={`name_${index}`}
                                                value={subName.name}
                                                className="mt-1 block w-full"
                                                autoComplete={`name_${index}`}
                                                onChange={(e) => {
                                                    const newSubName = [
                                                        ...data.subNames,
                                                    ];
                                                    newSubName[index].name =
                                                        e.target.value;
                                                    setData((prevData) => ({
                                                        ...prevData,
                                                        subNames: newSubName,
                                                    }));
                                                }}
                                            />
                                            <InputError
                                                message={
                                                    errors &&
                                                    errors.subNames &&
                                                    errors.subNames[index]
                                                        ? errors.subNames[index]
                                                              .name
                                                        : ""
                                                }
                                                className="mt-2"
                                            />
                                        </div>

                                        <div
                                            className="rounded-full bg-red-500 p-2 m-6"
                                            onClick={() =>
                                                subNameHandler("remove", index)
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
                                ))}
                                <div className="flex items-center justify-end mt-4">
                                    <PrimaryButton
                                        className="ms-4 bg-green-500"
                                        disabled={processing}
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
