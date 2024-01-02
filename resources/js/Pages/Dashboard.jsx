import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Dashboard({ auth, totalClient, totalVendor }) {
    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Dashboard</h2>}
        >
            <Head title="Dashboard" />

            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="flex p-6">
                            <div className="w-1/2 p-4 bg-blue-500 text-white rounded-lg mr-2">
                                <p>Total Clients:</p>
                                <p className="text-3xl font-bold">{totalClient}</p>
                            </div>

                            <div className="w-1/2 p-4 bg-green-500 text-white rounded-lg ml-2">
                                <p>Total Vendors:</p>
                                <p className="text-3xl font-bold">{totalVendor}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
