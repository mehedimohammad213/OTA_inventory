import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import InputLabel from "@/Components/InputLabel.jsx";
import TextInput from "@/Components/TextInput.jsx";
import InputError from "@/Components/InputError.jsx";
import PrimaryButton from "@/Components/PrimaryButton.jsx";

export default function Create({ auth }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        invoice_no: "",
        name: "",
        service_type: "",
        total: "",
    });

    function handleSubmit(e) {
        e.preventDefault();
        post(route("invoice.store"));
    }

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Create Invoice
                </h2>
            }
        >
            <Head title="Create Invoice" />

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
                                                   Create invoice 
                                               </h2>
                                               <form onSubmit={handleSubmit}>
                                                   <div className="flex space-x-4">
                                                             <div className="w-1/2">
                                                           <InputLabel
                                                               htmlFor="invoice_no"
                                                               value={
                                                                   <>
                                                                      Invoice No
                                                                       <span className="text-red-400">
                                                                           {" "}
                                                                           *
                                                                       </span>
                                                                   </>
                                                               }
                                                           />
                                                           <TextInput
                                                               id="invoice_no"
                                                               type="text"
                                                               name="invoice_no"
                                                               value={data.invoice_no}
                                                               className="mt-1 block w-full"
                                                               autoComplete="invoice_no"
                                                               isFocused={true}
                                                               required
                                                               onChange={(e) =>
                                                                   setData("invoice_no", e.target.value)
                                                               }
                                                           />
                                                           <InputError
                                                               message={errors.invoice_no}
                                                               className="mt-2"
                                                           />
                                                       </div>
                                                       <div className="w-1/2">
                                                           <InputLabel
                                                               htmlFor="name"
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
                                                       <div className="w-1/2">
                                                           <InputLabel
                                                               htmlFor="balance"
                                                               value={
                                                                   <>
                                                                               Service Type
                                                                       <span className="text-red-400">
                                                                           {" "}
                                                                           *
                                                                       </span>
                                                                   </>
                                                               }
                                                           />
                                                           <TextInput
                                                       
                                                                   id="service_type"
                                                                   type="text"
                                                                   name="service_type"
                                                                   value={data.service_type}
                                       onChange={(e) => setData('service_type', e.target.value)}
                                                               className="mt-1 block w-full"
                                                               autoComplete="balance"
                                                               required
                                                               disabled={
                                                                   auth.user.role === "USER"
                                                                       ? true
                                                                       : false
                                                               }
                                                              
                                                           />
                                                           <InputError
                                                               message={errors.service_type}
                                                               className="mt-2"
                                                           />
                                                       </div>
                                                    
                                                       <div className="w-1/2">
                                                           <InputLabel
                                                               htmlFor="total"
                                                               value={
                                                                   <>
                                                                   Total
                                                                       <span className="text-red-400">
                                                                           {" "}
                                                                           *
                                                                       </span>
                                                                   </>
                                                               }
                                                           />
                                                           <TextInput
                                                               id="total"
                                                               type="number"
                                                               name="total"
                                                               value={data.total}
                                       onChange={(e) => setData('total', e.target.value)}
                                                               className="mt-1 block w-full"
                                                               autoComplete="total"
                                                               required
                                                               disabled={
                                                                   auth.user.role === "USER"
                                                                       ? true
                                                                       : false
                                                               }
                                                              
                                                           />
                                                           <InputError
                                                               message={errors.total}
                                                               className="mt-2"
                                                           />
                                                       </div>
                                                   </div>
                                                 
                                                 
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
