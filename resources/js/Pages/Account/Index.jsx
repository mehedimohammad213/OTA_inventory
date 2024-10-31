import { useState } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import DangerButton from "@/Components/DangerButton.jsx";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import Modal from "@/Components/Modal.jsx";
import PrimaryButton from "@/Components/PrimaryButton";

export default function Index({
    auth,
    accounts,
    cash_balance,
    total_receivable_amount,
    asset,
    total_payable_amount,
    liabilities,
    total_loan,
    capital,
    total_asset,
}) {
    const [confirmingAccountDeletion, setConfirmingAccountDeletion] =
        useState(false);
    const [searchKeyword, setSearchKeyword] = useState("");

    const {
        data,
        setData,
        delete: destroy,
        processing,
        reset,
        errors,
    } = useForm({
        accountId: "",
    });

    const confirmAccountDeletion = (id) => {
        setConfirmingAccountDeletion(true);
        setData("accountId", id);
    };

    const closeModal = () => {
        setConfirmingAccountDeletion(false);
        reset();
    };

    const deleteAccount = (e) => {
        e.preventDefault();

        destroy(route("account.destroy"), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onFinish: () => reset(),
        });
    };

    const handleSearchChange = (e) => {
        setSearchKeyword(e.target.value);
    };

    const filteredAccounts = accounts.filter((account) =>
        account.name.toLowerCase().includes(searchKeyword.toLowerCase())
    );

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
                    {/* <div className="flex mb-5">
                        <div className="w-full">
                            <TextInput
                                id="searchKeyword"
                                type="text"
                                name="searchKeyword"
                                value={searchKeyword}
                                className="h-9 block w-full"
                                autoComplete="searchKeyword"
                                placeholder="Search"
                                onChange={handleSearchChange}
                                required
                            />
                        </div>
                        <Link
                            href={route("account.create")}
                            className="bg-blue-500 ml-5 text-xs font-bold text-white uppercase px-2 h-9 w-32 rounded-md flex items-center justify-center"
                        >
                            Add Account
                        </Link>
                    </div> */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <div className="flex">
                                <div className="w-1/3 p-4 bg-blue-100 rounded-lg">
                                    <h3>Asset</h3>
                                    <div className="overflow-x-auto overflow-y-auto">
                                        <table className="w-full bg-white border border-gray-300">
                                            <thead>
                                                <tr>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Name
                                                    </th>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Balance (BDT)
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        A/C Receivable
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {total_receivable_amount
                                                            .toString()
                                                            .replace(
                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                ","
                                                            )}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        Total Cash
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {cash_balance
                                                            .toString()
                                                            .replace(
                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                ","
                                                            )}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        Total
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        <b>
                                                            {asset
                                                                .toString()
                                                                .replace(
                                                                    /\B(?=(\d{3})+(?!\d))/g,
                                                                    ","
                                                                )}
                                                        </b>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                <div className="w-1/3 p-4 bg-blue-100 rounded-lg mx-4">
                                    <h3>Liabilities</h3>
                                    <div className="overflow-x-auto overflow-y-auto">
                                        <table className="w-full bg-white border border-gray-300">
                                            <thead>
                                                <tr>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Name
                                                    </th>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Balance (BDT)
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        A/C Payable
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {total_payable_amount
                                                            .toString()
                                                            .replace(
                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                ","
                                                            )}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        Loan
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        {total_loan
                                                            .toString()
                                                            .replace(
                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                ","
                                                            )}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        Total
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        <b>
                                                            {liabilities
                                                                .toString()
                                                                .replace(
                                                                    /\B(?=(\d{3})+(?!\d))/g,
                                                                    ","
                                                                )}
                                                        </b>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                <div className="w-1/3 p-4 bg-blue-100 rounded-lg">
                                    <h3>Owner's Equity</h3>
                                    <div className="overflow-x-auto overflow-y-auto">
                                        <table className="w-full bg-white border border-gray-300">
                                            <thead>
                                                <tr>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Name
                                                    </th>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Balance (BDT)
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        Capital
                                                    </td>
                                                    <td className="py-2 px-4 border-b text-center">
                                                        <b>
                                                            {capital
                                                                .toString()
                                                                .replace(
                                                                    /\B(?=(\d{3})+(?!\d))/g,
                                                                    ","
                                                                )}
                                                        </b>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                        <div className="mt-9 text-center">
                                            <b>
                                                {asset
                                                    .toString()
                                                    .replace(
                                                        /\B(?=(\d{3})+(?!\d))/g,
                                                        ","
                                                    )}{" "}
                                                ={" "}
                                                {total_asset
                                                    .toString()
                                                    .replace(
                                                        /\B(?=(\d{3})+(?!\d))/g,
                                                        ","
                                                    )}
                                            </b>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex mt-5">
                                <div className="w-full">
                                    <TextInput
                                        id="searchKeyword"
                                        type="text"
                                        name="searchKeyword"
                                        value={searchKeyword}
                                        className="h-9 block w-full"
                                        autoComplete="searchKeyword"
                                        placeholder="Search"
                                        onChange={handleSearchChange}
                                        required
                                    />
                                </div>
                                {/* <Link
                            href={route("account.create")}
                            className="bg-blue-500 ml-5 text-xs font-bold text-white uppercase px-2 h-9 w-32 rounded-md flex items-center justify-center"
                        >
                            Add Account
                        </Link> */}
                            </div>
                            <div className="p-4 bg-blue-100 rounded-lg mt-3">
                                <h3>List of Accounts</h3>
                                {filteredAccounts.length > 0 ? (
                                    <div className="overflow-x-auto overflow-y-auto h-70vh">
                                        <table className="w-full bg-white border border-gray-300">
                                        <thead className="bg-white sticky top-[-1px] ">
                                                <tr>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        ID
                                                    </th>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Account Number
                                                    </th>
                                                    <th className="py-2 px-4 border-b text-center">
                                                        Account Name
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
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredAccounts.map(
                                                    (account) =>
                                                        account.id !== 1 &&
                                                        account.id !== 2 &&
                                                        account.id !== 3 &&
                                                        account.id !== 4 &&
                                                        account.id !== 5 &&
                                                        account.id !== 12 && (
                                                            <tr
                                                                key={account.id}
                                                            >
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {account.id}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {
                                                                        account
           .account_number                                                         }
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {
                                                                        account.name
                                                                    }
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {account.debit
                                                                        .toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        )}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {account.credit
                                                                        .toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        )}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    {account.balance
                                                                        .toString()
                                                                        .replace(
                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                            ","
                                                                        )}
                                                                </td>
                                                                <td className="py-2 px-4 border-b text-center">
                                                                    <Link
                                                                        href={route(
                                                                            "account.statement",
                                                                            {
                                                                                id: account.id,
                                                                            }
                                                                        )}
                                                                        className="bg-green-500 text-xs font-bold text-white uppercase px-2 h-9 w-24 rounded-md flex items-center justify-center inline-flex mx-2"
                                                                    >
                                                                        Statement
                                                                    </Link>
                                                                    <Link
                                                                        href={route(
                                                                            "payment.create"
                                                                        )}
                                                                        className="bg-blue-500 w-48 text-xs font-bold text-white uppercase px-2 h-9 rounded-md flex items-center justify-center inline-flex mx-2"
                                                                    >
                                                                        Create
                                                                        Transaction
                                                                    </Link>
                                                                    {account.id ===
                                                                        5 && (
                                                                        <Link
                                                                            href={route(
                                                                                "account.edit",
                                                                                {
                                                                                    id: account.id,
                                                                                }
                                                                            )}
                                                                            className="bg-yellow-500 text-xs font-bold text-white uppercase px-2 h-9 w-24 rounded-md flex items-center justify-center inline-flex mx-2"
                                                                        >
                                                                            Edit
                                                                        </Link>
                                                                    )}
                                                                    {/* <DangerButton
                                                                    onClick={() =>
                                                                        confirmAccountDeletion(
                                                                            account.id
                                                                        )
                                                                    }
                                                                >
                                                                    Delete
                                                                </DangerButton> */}
                                                                </td>
                                                            </tr>
                                                        )
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <h3 className="text-center">No data</h3>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Modal show={confirmingAccountDeletion} onClose={closeModal}>
                <form onSubmit={deleteAccount} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Are you sure you want to delete the account?
                    </h2>

                    <p className="mt-1 text-sm text-gray-600">
                        Once the account is deleted, all of its resources and
                        data will be permanently deleted. Please confirm you
                        would like to permanently delete the account.
                    </p>

                    <div className="mt-6">
                        <TextInput
                            id="accountId"
                            type="text"
                            name="accountId"
                            value={data.accountId}
                            className="mt-1 block w-3/4 hidden"
                            placeholder="Account Id"
                            disabled
                        />
                    </div>

                    <div className="mt-6 flex justify-end">
                        <SecondaryButton onClick={closeModal}>
                            Cancel
                        </SecondaryButton>
                        <DangerButton className="ms-3" disabled={processing}>
                            Delete Account
                        </DangerButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
