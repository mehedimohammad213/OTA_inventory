import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.jsx';
import {Head, Link} from '@inertiajs/react';

export default function Index({ auth }) {
    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Service</h2>}
        >
            <Head title="Service" />

            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <Link href={route('service.create')} className="bg-black text-xs font-bold text-white uppercase px-2 h-9 w-32 rounded-md flex items-center justify-center mb-5">Add service</Link>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <table className="w-full bg-white border border-gray-300">
                                <thead>
                                <tr>
                                    <th className="py-2 px-4 border-b text-center">ID</th>
                                    <th className="py-2 px-4 border-b text-center">Name</th>
                                    <th className="py-2 px-4 border-b text-center">Email</th>
                                    <th className="py-2 px-4 border-b text-center">Actions</th>
                                </tr>
                                </thead>
                                <tbody>
                                <tr>
                                    <td className="py-2 px-4 border-b text-center">2</td>
                                    <td className="py-2 px-4 border-b text-center">Jane Smith</td>
                                    <td className="py-2 px-4 border-b text-center">jane@example.com</td>
                                    <td className="py-2 px-4 border-b text-center">
                                        <Link href={route('service.edit', {id:1})} className="bg-black text-xs font-bold text-white uppercase px-2 h-9 w-24 rounded-md flex items-center justify-center inline-flex mx-2">Edit</Link>
                                        <Link href={route('service.edit', {id:1})} className="bg-black text-xs font-bold text-white uppercase px-2 h-9 w-24 rounded-md flex items-center justify-center inline-flex mx-2">Delete</Link>
                                    </td>
                                </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
