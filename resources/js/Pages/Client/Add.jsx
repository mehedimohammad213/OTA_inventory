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
        balance: 0.0,
        contactPerson: [
            {
                name: "",
                designation: "",
                email: "",
                phone: "",
            },
        ],
        address: "",
    });

    useEffect(() => {
        // return () => {
        //     reset('password');
        // };
    }, []);

    const contactPersonHandler = (purpose, index = "") => {
        if (purpose === "add") {
            const tempObj = {
                name: "",
                designation: "",
                email: "",
                phone: "",
            };

            setData("contactPerson", [...data.contactPerson, tempObj]);
        } else if (purpose === "remove") {
            const updatedDetails = [...data.contactPerson];
            updatedDetails.splice(index, 1);
            setData("contactPerson", updatedDetails);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route("client.store"));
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
            <Head title="Client" />
            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <Link
                        href={route("client.index")}
                        className="bg-blue-500 mr-5 text-xs font-bold text-white uppercase px-2 h-9 w-32 rounded-md flex items-center justify-center mb-5"
                    >
                        Back
                    </Link>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                    <div className="p-6 text-gray-900">
                        <h2 className="mb-5 text-lg font-semibold">Add Client</h2>
                        <form onSubmit={submit}>
                        
                        {/* Company Name & Opening Balance */}
                        <div className="flex flex-col sm:flex-row sm:space-x-4">
                            <div className="w-full sm:w-1/2">
                            <InputLabel
                                htmlFor="name"
                                value={
                                <>
                                    Company / Customer Name
                                    <span className="text-red-400"> *</span>
                                </>
                                }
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
                                onChange={(e) => setData("name", e.target.value)}
                            />
                            <InputError message={errors.name} className="mt-2" />
                            </div>
                            <div className="w-full sm:w-1/2 mt-4 sm:mt-0">
                            <InputLabel
                                htmlFor="balance"
                                value={
                                <>
                                    Opening Balance
                                    <span className="text-red-400"> *</span>
                                </>
                                }
                            />
                            <TextInput
                                id="balance"
                                type="number"
                                name="balance"
                                value={data.balance}
                                className="mt-1 block w-full"
                                autoComplete="balance"
                                required
                                disabled={auth.user.role === "USER"}
                                onChange={(e) => setData("balance", e.target.value)}
                            />
                            <InputError message={errors.balance} className="mt-2" />
                            </div>
                        </div>

                        {/* Contact Person Header */}
                        <div className="flex items-center justify-start mt-6">
                            <h2 className="text-base font-medium">Contact Person</h2>
                            <div
                            className="rounded-full bg-green-500 p-2 mx-2 cursor-pointer"
                            onClick={() => contactPersonHandler("add")}
                            >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                className="h-5 w-5 text-white"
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

                        {/* Contact Person Fields */}
                        {data.contactPerson.map((contact, index) => (
                            <div key={index} className="flex flex-col md:flex-row md:space-x-4 mt-4">
                            <div className="w-full md:w-1/4">
                                <InputLabel
                                htmlFor={`name_${index}`}
                                value={
                                    <>
                                    Name<span className="text-red-400"> *</span>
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
                                onChange={(e) => {
                                    const updated = [...data.contactPerson];
                                    updated[index].name = e.target.value;
                                    setData("contactPerson", updated);
                                }}
                                />
                                <InputError
                                message={errors?.contactPerson?.[index]?.name || ""}
                                className="mt-2"
                                />
                            </div>

                            <div className="w-full md:w-1/4 mt-4 md:mt-0">
                                <InputLabel htmlFor={`designation_${index}`} value="Profession" />
                                <TextInput
                                id={`designation_${index}`}
                                type="text"
                                name={`designation_${index}`}
                                value={contact.designation}
                                className="mt-1 block w-full"
                                onChange={(e) => {
                                    const updated = [...data.contactPerson];
                                    updated[index].designation = e.target.value;
                                    setData("contactPerson", updated);
                                }}
                                />
                                <InputError
                                message={errors?.contactPerson?.[index]?.designation || ""}
                                className="mt-2"
                                />
                            </div>

                            <div className="w-full md:w-1/4 mt-4 md:mt-0">
                                <InputLabel htmlFor={`email_${index}`} value="Email" />
                                <TextInput
                                id={`email_${index}`}
                                type="email"
                                name={`email_${index}`}
                                value={contact.email}
                                className="mt-1 block w-full"
                                onChange={(e) => {
                                    const updated = [...data.contactPerson];
                                    updated[index].email = e.target.value;
                                    setData("contactPerson", updated);
                                }}
                                />
                                <InputError
                                message={errors?.contactPerson?.[index]?.email || ""}
                                className="mt-2"
                                />
                            </div>

                            <div className=" md:w-1/4 mt-4 md:mt-0">
                                <InputLabel
                                htmlFor={`phone_${index}`}
                                value={
                                    <>
                                    Phone<span className="text-red-400"> *</span>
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
                                onChange={(e) => {
                                    const updated = [...data.contactPerson];
                                    updated[index].phone = e.target.value;
                                    setData("contactPerson", updated);
                                }}
                                />
                                <InputError
                                message={errors?.contactPerson?.[index]?.phone || ""}
                                className="mt-2"
                                />
                            </div>

                            {/* Remove Button */}
                            <div
  className="mt-4 md:mt-0 md:self-end md:ml-2"
  onClick={() => contactPersonHandler("remove", index)}
>
  <button
    type="button"
    className="w-10 h-10 flex items-center justify-center bg-red-500 text-white rounded-full hover:bg-red-600 transition"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      className="w-5 h-5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M20 12H4"
      />
    </svg>
  </button>
</div>

                            </div>
                        ))}

                        {/* Billing Address */}
                        <div className="mt-6">
                            <InputLabel htmlFor="address" value="Billing Address" />
                            <TextInput
                            id="address"
                            type="text"
                            name="address"
                            value={data.address}
                            className="mt-1 block w-full"
                            onChange={(e) => setData("address", e.target.value)}
                            />
                            <InputError message={errors.address} className="mt-2" />
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end mt-6">
                            <PrimaryButton className="bg-green-500" disabled={processing}>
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
