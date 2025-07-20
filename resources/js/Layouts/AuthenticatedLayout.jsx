import { useState } from "react";
import ApplicationLogo from "@/Components/ApplicationLogo";
import Dropdown from "@/Components/Dropdown";
import NavLink from "@/Components/NavLink";
import ResponsiveNavLink from "@/Components/ResponsiveNavLink";
import { Link } from "@inertiajs/react";

export default function Authenticated({ user, header, children }) {
    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);

    const fromDate = new Date();
    fromDate.setMonth(fromDate.getMonth() - 1); // Set to one month before
    const formattedFromDate = fromDate.toISOString().split("T")[0]; // Format as YYYY-MM-DD
    const toDate = new Date().toISOString().split("T")[0];

    console.log(formattedFromDate);
    console.log(toDate);

    return (
        <div className="min-h-screen bg-gray-100">
            <nav className="bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex">
                            <div className="shrink-0 flex items-center">
                                <Link href="/">
                                    {/*<ApplicationLogo className="block h-9 w-auto fill-current text-gray-800" />*/}
                                    <h3>Accounting Software</h3>
                                </Link>
                            </div>

                            <div className="hidden space-x-9 sm:-my-px sm:ms-7 sm:flex text-xs">
                                <NavLink
                                    // href={route("dashboard")}
                                    href={route("dashboard", {
                                        // from: fromDate,
                                        // to: toDate,
                                    })}
                                    active={route().current("dashboard")}
                                >
                                    <img
                                        width="14px"
                                        className="me-2"
                                        alt="not found"
                                        src="../../../assets/dash.svg"
                                    />{" "}
                                    Dashboard
                                </NavLink>
                            </div>

                            {user.role !== "AGENT" && (
                                <div className="hidden space-x-9 sm:-my-px sm:ms-7 sm:flex text-xs">
                                    <NavLink
                                        href={route("client.index")}
                                        active={
                                            route().current("client") ||
                                            route().current("client.*")
                                        }
                                    >
                                        <img
                                            width="14px"
                                            className="me-2"
                                            alt="not found"
                                            src="../../../assets/client.svg"
                                        />{" "}
                                        Client
                                    </NavLink>
                                </div>
                            )}

                            {(user.role === "ACCOUNTANT" ||
                                user.role === "ADMIN" ||
                                user.role === "USER") && (
                                <div className="hidden space-x-9 sm:-my-px sm:ms-7 sm:flex text-xs">
                                    <NavLink
                                        href={route("vendor.index")}
                                        active={
                                            route().current("vendor") ||
                                            route().current("vendor.*")
                                        }
                                    >
                                        <img
                                            width="14px"
                                            alt="not found"
                                            className="me-2"
                                            src="../../../assets/vendor.svg"
                                        />{" "}
                                        Vendor
                                    </NavLink>
                                </div>
                            )}

                            <div className="hidden space-x-9 sm:-my-px sm:ms-7 sm:flex text-xs">
                                <NavLink
                                    href={route("service.index")}
                                    active={
                                        route().current("service") ||
                                        route().current("service.*")
                                    }
                                >
                                    <img
                                        width="14px"
                                        className="me-2"
                                        alt="not found"
                                        src="../../../assets/service.svg"
                                    />{" "}
                                    {user.role === "AGENT" && (
                                        <span className="mr-1">B2C</span>
                                    )}
                                    Service Entry
                                </NavLink>
                            </div>

                            {(user.role === "ACCOUNTANT" ||
                                user.role === "ADMIN") && (
                                <div className="hidden space-x-9 sm:-my-px sm:ms-7 sm:flex text-xs">
                                    <NavLink
                                        href={route("payment.index")}
                                        active={
                                            route().current("payment") ||
                                            route().current("payment.*")
                                        }
                                    >
                                        <img
                                            width="14px"
                                            className="me-2"
                                            alt="not found"
                                            src="../../../assets/tens.svg"
                                        />{" "}
                                        Transaction
                                    </NavLink>
                                </div>
                            )}

                            {(user.role === "ACCOUNTANT" ||
                                user.role === "ADMIN") && (
                                <div className="hidden space-x-9 sm:-my-px sm:ms-7 sm:flex text-xs">
                                    <NavLink
                                        href={route("account.index")}
                                        active={
                                            route().current("account") ||
                                            route().current("account.*")
                                        }
                                    >
                                        <img
                                            width="14px"
                                            className="me-2"
                                            alt="not found"
                                            src="../../../assets/finance.svg"
                                        />{" "}
                                        Finance
                                    </NavLink>
                                </div>
                            )}
                            {user.role === "ACCOUNTANT" && (
                                <div className="hidden space-x-9 sm:-my-px sm:ms-7 sm:flex text-xs">
                                    <NavLink
                                        href={route("invoice.index")}
                                        active={
                                            route().current("invoice") ||
                                            route().current("invoice.*")
                                        }
                                    >
                                        <img
                                            width="14px"
                                            className="me-2"
                                            alt="not found"
                                            src="../../../assets/invo.svg"
                                        />{" "}
                                        Invoice
                                    </NavLink>
                                </div>
                            )}
                        </div>

                        <div className="hidden sm:flex sm:items-center sm:ms-6">
                            <div className="ms-3 relative">
                                <Dropdown>
                                    <Dropdown.Trigger>
                                        <span className="inline-flex rounded-md">
                                            <button
                                                type="button"
                                                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-gray-500 bg-white hover:text-gray-700 focus:outline-none transition ease-in-out duration-150"
                                            >
                                                <img
                                                    width="14px"
                                                    alt="not found"
                                                    className="me-2"
                                                    src="../../../assets/userr.svg"
                                                />{" "}
                                                {user.name}
                                                <svg
                                                    className="ms-2 -me-0.5 h-4 w-4"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 20 20"
                                                    fill="currentColor"
                                                >
                                                    <path
                                                        fillRule="evenodd"
                                                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                        clipRule="evenodd"
                                                    />
                                                </svg>
                                            </button>
                                        </span>
                                    </Dropdown.Trigger>

                                    <Dropdown.Content>
                                        <Dropdown.Link
                                            href={route("profile.edit")}
                                        >
                                            Profile
                                        </Dropdown.Link>
                                        <Dropdown.Link
                                            href={route("logout")}
                                            method="post"
                                            as="button"
                                        >
                                            Log Out
                                        </Dropdown.Link>
                                    </Dropdown.Content>
                                </Dropdown>
                            </div>
                        </div>

                        <div className="-me-2 flex items-center sm:hidden">
                            <button
                                onClick={() =>
                                    setShowingNavigationDropdown(
                                        (previousState) => !previousState
                                    )
                                }
                                className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:bg-gray-100 focus:text-gray-500 transition duration-150 ease-in-out"
                            >
                                <svg
                                    className="h-6 w-6"
                                    stroke="currentColor"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        className={
                                            !showingNavigationDropdown
                                                ? "inline-flex"
                                                : "hidden"
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M4 6h16M4 12h16M4 18h16"
                                    />
                                    <path
                                        className={
                                            showingNavigationDropdown
                                                ? "inline-flex"
                                                : "hidden"
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                <div
                    className={
                        (showingNavigationDropdown ? "block" : "hidden") +
                        " sm:hidden"
                    }
                >
                    <div className="pt-2 pb-3 space-y-1">
                        <ResponsiveNavLink
                            href={route("dashboard")}
                            active={route().current("dashboard")}
                        >
                            <img
                                width="14px"
                                className="inline-block me-2"
                                alt="icon"
                                src="../../../assets/dash.svg"
                            />
                            Dashboard
                        </ResponsiveNavLink>

                        {user.role !== "AGENT" && (
                            <ResponsiveNavLink
                                href={route("client.index")}
                                active={
                                    route().current("client") ||
                                    route().current("client.*")
                                }
                            >
                                <img
                                    width="14px"
                                    className="inline-block me-2"
                                    alt="icon"
                                    src="../../../assets/client.svg"
                                />
                                Client
                            </ResponsiveNavLink>
                        )}

                        {(user.role === "ACCOUNTANT" ||
                            user.role === "ADMIN" ||
                            user.role === "USER") && (
                            <ResponsiveNavLink
                                href={route("vendor.index")}
                                active={
                                    route().current("vendor") ||
                                    route().current("vendor.*")
                                }
                            >
                                <img
                                    width="14px"
                                    className="inline-block me-2"
                                    alt="icon"
                                    src="../../../assets/vendor.svg"
                                />
                                Vendor
                            </ResponsiveNavLink>
                        )}

                        <ResponsiveNavLink
                            href={route("service.index")}
                            active={
                                route().current("service") ||
                                route().current("service.*")
                            }
                        >
                            <img
                                width="14px"
                                className="inline-block me-2"
                                alt="icon"
                                src="../../../assets/service.svg"
                            />
                            {user.role === "AGENT" && (
                                <span className="mr-1">B2C</span>
                            )}
                            Service Entry
                        </ResponsiveNavLink>

                        {(user.role === "ACCOUNTANT" ||
                            user.role === "ADMIN") && (
                            <>
                                <ResponsiveNavLink
                                    href={route("payment.index")}
                                    active={
                                        route().current("payment") ||
                                        route().current("payment.*")
                                    }
                                >
                                    <img
                                        width="14px"
                                        className="inline-block me-2"
                                        alt="icon"
                                        src="../../../assets/tens.svg"
                                    />
                                    Transaction
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    href={route("account.index")}
                                    active={
                                        route().current("account") ||
                                        route().current("account.*")
                                    }
                                >
                                    <img
                                        width="14px"
                                        className="inline-block me-2"
                                        alt="icon"
                                        src="../../../assets/finance.svg"
                                    />
                                    Finance
                                </ResponsiveNavLink>
                            </>
                        )}

                        {user.role !== "AGENT" && (
                            <ResponsiveNavLink
                                href={route("invoice.index")}
                                active={
                                    route().current("invoice") ||
                                    route().current("invoice.*")
                                }
                            >
                                <img
                                    width="14px"
                                    className="inline-block me-2"
                                    alt="icon"
                                    src="../../../assets/invo.svg"
                                />
                                Invoice
                            </ResponsiveNavLink>
                        )}
                    </div>

                    <div className="pt-4 pb-1 border-t border-gray-200">
                        <div className="px-4">
                            <div className="font-medium text-base text-gray-800">
                                {user.name}
                            </div>
                            <div className="font-medium text-sm text-gray-500">
                                {user.email}
                            </div>
                        </div>

                        <div className="mt-3 space-y-1">
                            <ResponsiveNavLink href={route("profile.edit")}>
                                Profile
                            </ResponsiveNavLink>
                            <ResponsiveNavLink
                                method="post"
                                href={route("logout")}
                                as="button"
                            >
                                Log Out
                            </ResponsiveNavLink>
                        </div>
                    </div>
                </div>
            </nav>

            {/*{header && (*/}
            {/*    <header className="bg-white shadow">*/}
            {/*        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">{header}</div>*/}
            {/*    </header>*/}
            {/*)}*/}

            <main>{children}</main>
        </div>
    );
}
