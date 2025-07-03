import { useState, useEffect } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import DangerButton from "@/Components/DangerButton.jsx";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import Modal from "@/Components/Modal.jsx";
import PrimaryButton from "@/Components/PrimaryButton";
import { router } from "@inertiajs/react";
import jsPDF from "jspdf";
import "jspdf-autotable";
import Dropdown from "@/Components/Dropdown";
import autoTable, { applyPlugin } from "jspdf-autotable"; // Import applyPlugin
export default function Index({
    auth,
    invoices,
    searchKeyword: initialKeyword,
}) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showPDFModal, setShowPDFModal] = useState(false);
    const [pdfData, setPdfData] = useState({
        billTo: "",
        date: "",
        paymentMethod: "online",
        receivedBy: "",
        fromUser: "",
        bankDetails: {
            bank: "",
            branch: "",
            accountName: "",
            accountNumber: "",
            routingNumber: "",
            swiftCode: "",
        },
        financeContact: {
            name: "",
            designation: "",
            phone: "",
            email: "",
        },
    });
    const [selectedInvoice, setSelectedInvoice] = useState(null);
console.log("invoices",invoices)
    const [modalServices, setModalServices] = useState([]);
    const handleOpenModal = (services) => {
        setModalServices(services);
        setIsModalOpen(true);
    };
    // function prettifyDate(dateStr) {
    //     if (!dateStr) return "N/A";
    //     const date = new Date(dateStr);
    //     const day = String(date.getDate()).padStart(2, "0");
    //     const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    //     const year = date.getFullYear();
    //     return `${day}/${month}/${year}`;
    // }
    function prettifyDate(dateStr) {
    if (!dateStr) return "N/A";

    const date = new Date(dateStr);

    // Check for invalid date
    if (isNaN(date.getTime())) return "N/A";

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
}

    const [searchKeyword, setSearchKeyword] = useState(initialKeyword || "");
    const handlePageChange = (page) => {
        router.get(
            route("invoice.index"),
            { searchKeyword, page },
            {
                preserveState: true,
                replace: true,
            }
        );
    };
    useEffect(() => {
        const timeout = setTimeout(() => {
            router.get(
                route("invoice.index"),
                { searchKeyword },
                {
                    preserveState: true,
                    replace: true,
                }
            );
        }, 200); // Wait 400ms after typing

        return () => clearTimeout(timeout); // Clear timeout on new keystroke
    }, [searchKeyword]);

    console.log("modalServices", modalServices);

    const deleteInvoice = () => {
        router.delete(route("invoice.destroy"), {
            data: { invoiceId: selectedInvoiceId },
            preserveScroll: true,
            onSuccess: () => {
                setShowDeleteModal(false);
            },
            onError: (errors) => {
                console.error("Delete error:", errors);
            },
            onFinish: () => {
                console.log("Delete complete");
            },
        });
    };

    const generateInvoicePDF = (invoice, data) => {
        const doc = new jsPDF("p", "pt", "a4");
        //   doc.text(`Service ID: ${service?.id || "N/A"}`, 20, 20);
        const logoBase644 =
            "data:image/png;base64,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";
        doc.addImage(logoBase644, "PNG", 40, 40); // Add image below "Regards"

        const topPadding = 120;

        // Title
        doc.setFontSize(18);
        doc.setFont("helvetica", "bold");
        doc.text("INVOICE", 250, topPadding - 10); // Adjusted from 50 → 50 + 10 = 60

        // Invoice and billing info
        doc.setFontSize(11);

        // INVOICE NUMBER
        doc.setFont("helvetica", "bold");
        doc.text("INVOICE NUMBER:", 40, topPadding + 30);

        doc.setFont("helvetica", "normal");
        doc.text(
            `${invoice.invoice_no}`,
            doc.getTextWidth("INVOICE NUMBER:  ") + 40,
            topPadding + 30
        );

        // BILL TO
        doc.setFont("helvetica", "bold");
        doc.text("BILL TO: ", 40, topPadding + 48);

        doc.setFont("helvetica", "normal");
        // doc.text(" ISLAM MOHAMMAD ARIFUL MR", doc.getTextWidth("BILL TO:") + 40, topPadding + 48);
        doc.text(
            data.billTo || "N/A",
            doc.getTextWidth("BILL TO:  ") + 40,
            topPadding + 48
        );

        const rightPaddinggf = 40;
        const startx = 330 - rightPaddinggf;
        let ys = topPadding + 30;

        // Line 1: DATE
        doc.setFont("helvetica", "bold");
        doc.text("DATE: ", startx, ys);
        doc.setFont("helvetica", "normal");
        // doc.text("18-Feb-25", startx + 38, ys);
        doc.text(data.date || "N/A", startx + 38, ys);

        // Line 2: FROM
        ys += 15;
        doc.setFont("helvetica", "bold");
        doc.text("FROM:", startx, ys);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.text("Navigator Tourism", startx + 38, ys);

        // Block under FROM
        ys += 15;
        doc.text(
            "Registered Address: 1/3 Eskaton Garden, Ramna",
            startx + 38,
            ys
        );
        ys += 15;
        doc.text("Dhaka-1000, Bangladesh", startx + 38, ys);
        ys += 15;
        doc.text("E-TIN: 650817299922", startx + 38, ys);
        ys += 15;
        doc.text("VAT Registration No. (BIN): 001928005-0208", startx + 38, ys);

        const numberToWords = (num) => {
            if (num === null || num === undefined || isNaN(num)) return "Zero";

            const a = [
                "",
                "One",
                "Two",
                "Three",
                "Four",
                "Five",
                "Six",
                "Seven",
                "Eight",
                "Nine",
                "Ten",
                "Eleven",
                "Twelve",
                "Thirteen",
                "Fourteen",
                "Fifteen",
                "Sixteen",
                "Seventeen",
                "Eighteen",
                "Nineteen",
            ];
            const b = [
                "",
                "",
                "Twenty",
                "Thirty",
                "Forty",
                "Fifty",
                "Sixty",
                "Seventy",
                "Eighty",
                "Ninety",
            ];

            if ((num = num.toString()).length > 9) return "Overflow";

            let n = ("000000000" + num)
                .substr(-9)
                .match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
            if (!n) return;

            let str = "";
            str +=
                n[1] != 0
                    ? (a[Number(n[1])] || b[n[1][0]] + " " + a[n[1][1]]) +
                      " Crore "
                    : "";
            str +=
                n[2] != 0
                    ? (a[Number(n[2])] || b[n[2][0]] + " " + a[n[2][1]]) +
                      " Lakh "
                    : "";
            str +=
                n[3] != 0
                    ? (a[Number(n[3])] || b[n[3][0]] + " " + a[n[3][1]]) +
                      " Thousand "
                    : "";
            str +=
                n[4] != 0
                    ? (a[Number(n[4])] || b[n[4][0]] + " " + a[n[4][1]]) +
                      " Hundred "
                    : "";
            str +=
                n[5] != 0
                    ? (str != "" ? "and " : "") +
                      (a[Number(n[5])] || b[n[5][0]] + " " + a[n[5][1]]) +
                      " "
                    : "";

            return str.trim();
        };

        const formatDate = (rawDate) => {
            if (!rawDate) return "N/A";
            const date = new Date(rawDate);
            const day = String(date.getDate()).padStart(2, "0");
            const month = date.toLocaleString("en-US", { month: "short" }); // Feb
            const year = String(date.getFullYear()).slice(-2); // '25'
            return `${day}-${month}-${year}`;
        };

        // Optional: format time as "10:30 AM"
        const formatTime = (rawDate) => {
            if (!rawDate) return "";
            const date = new Date(rawDate);
            return date.toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
            });
        };
        function formatBDTAmount(amount) {
            amount = Number(amount); // convert to number safely
            if (isNaN(amount)) return "0.00";

            const parts = amount.toFixed(2).split(".");
            const num = parts[0];
            const decimal = parts[1];

            let lastThree = num.slice(-3);
            let otherNumbers = num.slice(0, -3);

            if (otherNumbers !== "") {
                lastThree = "," + lastThree;
            }

            const formatted =
                otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;

            return formatted + "." + decimal;
        }

        let totalRawAmount = 0;

        const tableBody = invoice.services.map((service) => {
            const rawAmount =
                service.serviceType === "Flight"
                    ? Number(service.grossFare) || 0
                    : Number(service.sale) || 0;

            totalRawAmount += rawAmount;

            return [
                formatDate(service.issueDate) +
                    " " +
                    formatTime(service.issueDate),
                formatDate(service.travel_date),
                service.sector || "N/A",
                service.customerName || "N/A",
                service.ticket_no || "N/A",
                service.airlines || "N/A",
                service.cabin || "N/A",
                formatBDTAmount(rawAmount),
            ];
        });
        const totalAmount = formatBDTAmount(totalRawAmount);
        autoTable(doc, {
            startY: 245,
            head: [
                [
                    "Issue Date",
                    "Travel Date",
                    "Flying Sector",
                    "Passenger Name",
                    "Ticket Number",
                    "Airlines",
                    "Cabin",
                    "Fare Amount (BDT)",
                ],
            ],
            body: tableBody,
            foot: [
                [
                    { content: "", styles: { fillColor: false, lineWidth: 0 } },
                    { content: "", styles: { fillColor: false, lineWidth: 0 } },
                    { content: "", styles: { fillColor: false, lineWidth: 0 } },
                    { content: "", styles: { fillColor: false, lineWidth: 0 } },
                    { content: "", styles: { fillColor: false, lineWidth: 0 } },
                    { content: "", styles: { fillColor: false, lineWidth: 0 } },
                    {
                        content: "Amount Payable (BDT)",
                        styles: {
                            halign: "right",
                            fontStyle: "bold",
                            fillColor: [217, 217, 217],
                            textColor: [0, 0, 0],
                            lineWidth: 0.5,
                            lineColor: [0, 0, 0],
                        },
                    },
                    {
                        content: totalAmount,
                        styles: {
                            halign: "right",
                            fontStyle: "bold",
                            fillColor: [217, 217, 217],
                            textColor: [0, 0, 0],
                            lineWidth: 0.5,
                            lineColor: [0, 0, 0],
                        },
                    },
                ],
            ],
            styles: {
                fontSize: 6,
                cellPadding: 3,
                lineColor: [0, 0, 0],
                lineWidth: 0.5,
                textColor: [0, 0, 0],
                valign: "middle",
                halign: "center",
            },
            headStyles: {
                fillColor: [217, 217, 217],
                textColor: [0, 0, 0],
                fontStyle: "bold",
                fontSize: 6,
                halign: "center",
            },
            footStyles: {
                fillColor: [217, 217, 217],
                textColor: [0, 0, 0],
                fontStyle: "bold",
                fontSize: 6,
            },
            columnStyles: {
                7: { halign: "right" },
            },
            margin: { left: 40, right: 40 },
        });

        const amountInWords =
            numberToWords(totalRawAmount).toUpperCase() + " TAKA ONLY.";

        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.text(
            "IN WORDS: " + amountInWords,
            40,
            doc.lastAutoTable.finalY + 40
        );

        // Notes
        // Set bold for NOTE
        doc.setFont("helvetica", "bold");
        const noteX = 40;
        const noteY = doc.lastAutoTable.finalY + 70;
        doc.text("NOTE", noteX, noteY);

        // Measure text width to draw underline
        const noteText = "NOTE";
        const textWidth = doc.getTextWidth(noteText);

        // Draw underline: a line under the text
        doc.setLineWidth(0.8);
        doc.line(noteX, noteY + 1, noteX + textWidth, noteY + 1); // x1,y1 to x2,y2

        // Set normal font for first note line
        doc.setFont("helvetica", "bolditalic"); // bold + italic style
        doc.setFontSize(11);
        doc.text(
            "1. All payment should be made in favor of “Navigator Tourism”",
            40,
            doc.lastAutoTable.finalY + 85
        );

        // Set italic font for second note line
        doc.setFont("helvetica", "bolditalic"); // bold + italic style
        doc.setFontSize(11);
        // doc.text(
        //   "2. Bank Charge/Merchant Fee will be added on total amount payable, if the invoice is settled by Credit/Debit Card or any Mobile Financial Services.",
        //   40,
        //   doc.lastAutoTable.finalY + 100
        // );
        const baseyY = doc.lastAutoTable.finalY + 100;

        doc.text(
            "2. Bank Charge/Merchant Fee will be added on total amount payable,",
            40,
            baseyY
        );

        // Measure width of `"2. "` to align second line accordingly
        const indentWidth = doc.getTextWidth("2. ");

        doc.text(
            "if the invoice is settled by Credit/Debit Card or any Mobile Financial Services.",
            40 + indentWidth,
            baseyY + 13
        );

        doc.setFontSize(11);

        // Set bold for title
        doc.setFont("helvetica", "bold");

        const bankTitle =
            data.paymentMethod === "online"
                ? "ONLINE BANK TRANSFER DETAILS"
                : "CASH PAYMENT DETAILS";

        const bankTitleX = 40;
        const bankTitleY = doc.lastAutoTable.finalY + 160;

        doc.text(bankTitle, bankTitleX, bankTitleY);

        // Underline the title
        const titleWidth = doc.getTextWidth(bankTitle);
        doc.setLineWidth(0.9);
        doc.line(
            bankTitleX,
            bankTitleY + 1,
            bankTitleX + titleWidth,
            bankTitleY + 1
        );

        // Reset font for content
        doc.setFont("helvetica", "normal");
        doc.setFontSize(11); // Smaller font

        const startY = doc.lastAutoTable.finalY + 175;
        const lineSpacing = 14; // Reduced line height

        // Build content lines dynamically
        let lines = [];

        if (data.paymentMethod === "online") {
            const bd = data.bankDetails || {};
            lines = [
                `Bank: ${bd.bank || "N/A"}`,
                `Branch: ${bd.branch || "N/A"}`,
                `Account Name: ${bd.accountName || "N/A"}`,
                `Account Number: ${bd.accountNumber || "N/A"}`,
                `Routing Number: ${bd.routingNumber || "N/A"}`,
                `Swift Code: ${bd.swiftCode || "N/A"}`,
            ];
        } else if (data.paymentMethod === "cash") {
            lines = [`Received By: ${data.receivedBy || "N/A"}`];
        }

        // Render the lines
        lines.forEach((line, i) => {
            doc.text(String(line), bankTitleX, startY + i * lineSpacing);
        });

        // Footer
        const baseY = doc.lastAutoTable.finalY + 270;
        const lineSpacingg = 8; // Smaller value for tighter lines

        doc.text("Regards,", 40, baseY);
        const logoBase64 = "";

        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);

        // Use safe fallback values
        const fc = data.financeContact || {};

        doc.text(String(fc.name || "N/A"), 40, baseY + lineSpacing + 40); // Bold name

        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);

        doc.text(
            String(fc.designation || "N/A"),
            40,
            baseY + lineSpacing * 2 + 40
        );
        doc.text(
            `Cell: ${fc.phone || "N/A"}`,
            40,
            baseY + lineSpacing * 3 + 40
        );
        doc.text(
            `Email: ${fc.email || "N/A"}`,
            40,
            baseY + lineSpacing * 4 + 40
        );

        // --- Footer Section ---

        const topImageBase64 =
            "data:image/png;base64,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";

        const pageHeight = doc.internal.pageSize.getHeight(); // A4 height (usually 842)
        const pageWidth = doc.internal.pageSize.getWidth();

        const sidePadding = 0;
        const contentWidth = pageWidth - sidePadding * 2;
        const addressIcon =
            "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB0AAAAnCAYAAADzckPEAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAG7SURBVHgBvZeBccIwDEVlFmg6Qc0GdIJmhI7ACGxANuCYADoB1wmACaATOJ0AOsGvROweFEjkxOHd6QKJ4m/Zsq0YUgAg48uY7Y1txGbPHu/ZSrZPto0xpqQusFjOtkYcCzZLsUhkbDN0YxYjaNl2SINDU9Re0CEtrlYY6QUDMnJZ0BmcCU7pMitTIhk/DX+MF7R8cdQ/r7yk9iHSKT2GU0abllGW3mSeRhTHswztODIh8vMWEJ/xE3lppXS+yMB/whn0a3tBEc62bsz4+UjZjiOl45oUKAM4DEjHj9LvS+GTiehR4fhEOl4UPkcRLRWOMl9ZnYOf85yaKUV0q3AUwaYNRLvBbMNBreWqYcSfvXnYew8+Gg0l24btm6o5fI95l/feYehtgcewEL0QqfTURfS4LUMp3E7rlH/IsvmgflmGStGEO6hSfkf9RTsMon87kr8xp36Y362HUaX/AWlxUFSEE6RlTBoQX9XfQ1+RQH82NmEpBnTfMApqA9p/XrQvZ1EVXW2y2VIXEJ/NBaUA+mxeUSqgq21d52G9Idx02OfUB7i/jArqE1x/EaSbxxpRORSWfg6lA9FH4S9CCNz9T7hsbwAAAABJRU5ErkJggg==";
        const emailIcon =
            "data:image/png;base64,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";
        const webIcon =
            "data:image/png;base64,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";

        // === Background Compass Image at Bottom Right ===
        const topImageWidth = 150;
        const topImageHeight = 150;
        const topImageX = pageWidth - sidePadding - topImageWidth;
        const topImageY = pageHeight - topImageHeight - 30; // Push it 30px from bottom

        doc.setGState(new doc.GState({ opacity: 1 }));
        doc.addImage(
            topImageBase64,
            "PNG",
            topImageX,
            topImageY,
            topImageWidth,
            topImageHeight
        );
        doc.setGState(new doc.GState({ opacity: 1 }));

        // === Bottom Teal Footer Bar ===
        const footerHeight = 30;
        const footerY = pageHeight - footerHeight; // Align to bottom
        doc.setFillColor("#0db8b1");
        doc.rect(sidePadding, footerY, contentWidth, footerHeight, "F");

        // === Contact Info ===
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);

        const iconSize = 7;
        const textY = footerY + 18;

        // Add Icons
        doc.addImage(
            addressIcon,
            "PNG",
            sidePadding + 6,
            textY - 6,
            iconSize,
            iconSize
        );
        doc.addImage(
            emailIcon,
            "PNG",
            pageWidth - sidePadding - 245 - 6,
            textY - 6,
            iconSize,
            iconSize
        );
        doc.addImage(
            webIcon,
            "PNG",
            pageWidth - sidePadding - 115,
            textY - 6,
            iconSize,
            iconSize
        );

        // Add Text
        doc.text(
            "Bashati Avenue, Plot: 10, Flat: C3 Road:53, Gulshan North Ave, Dhaka-1212",
            sidePadding + iconSize + 12,
            textY
        );
        doc.text(
            "info@navigator tourism.com",
            pageWidth - sidePadding - 245 + iconSize,
            textY
        );
        doc.text(
            "www.navigatortourism.com",
            pageWidth - sidePadding - 110 + iconSize,
            textY
        );

        // === Optional: Faded Compass Overlay ===
        doc.setGState(new doc.GState({ opacity: 0.1 }));
        // doc.addImage(compassImg, "PNG", pageWidth - sidePadding - 60, footerY - 5, 60, 60);
        doc.setGState(new doc.GState({ opacity: 1 }));

        // === Optional: Right Rounded Corner Simulation (white curve) ===
        doc.setFillColor(255, 255, 255);

        doc.save("invoice.pdf");
    };
    
    const initialPdfData = {
    billTo: "",
    date: "",
    paymentMethod: "online",
    receivedBy: "",
    bankDetails: {
        bank: "",
        branch: "",
        accountName: "",
        accountNumber: "",
        routingNumber: "",
        swiftCode: "",
    },
    financeContact: {
        name: "",
        designation: "",
        phone: "",
        email: "",
    },
};


    const [pdfErrors, setPdfErrors] = useState(initialPdfData);

// const validatePDFData = () => {
//     const errors = {};

//     // Basic required fields
//     if (!pdfData.billTo) {
//         errors.billTo = "Bill To is required.";
//     }

//     if (!pdfData.date) {
//         errors.date = "Date is required.";
//     }

//     if (!pdfData.paymentMethod) {
//         errors.paymentMethod = "Payment method is required.";
//     }

//     // Payment specific fields
//     if (pdfData.paymentMethod === "cash") {
//         if (!pdfData.receivedBy) {
//             errors.receivedBy = "Receiver name is required.";
//         }
//     } else if (pdfData.paymentMethod === "online") {
//         const bankFields = {
//             bank: "Bank name is required.",
//             branch: "Branch is required.",
//             accountName: "Account name is required.",
//             accountNumber: "Account number is required.",
//             routingNumber: "Routing number is required.",
//             swiftCode: "Swift code is required.",
//         };

//         for (let field in bankFields) {
//             if (!pdfData.bankDetails[field]) {
//                 errors[`bankDetails.${field}`] = bankFields[field];
//             }
//         }
//     }

//     // Finance contact fields
//     const contactFields = {
//         name: "Contact name is required.",
//         designation: "Designation is required.",
//         phone: "Phone number is required.",
//         email: "Email is required.",
//     };

//     for (let field in contactFields) {
//         if (!pdfData.financeContact[field]) {
//             errors[`financeContact.${field}`] = contactFields[field];
//         }
//     }

//     // Set all error messages
//     setPdfErrors(errors);

//     // Return whether the form is valid
//     return Object.keys(errors).length === 0;
// };
const validatePDFData = () => {
    const errors = {};

    // Basic required fields
    if (!pdfData.billTo) {
        errors.billTo = "Bill To is required.";
    }

    if (!pdfData.date) {
        errors.date = "Date is required.";
    }

    if (!pdfData.paymentMethod) {
        errors.paymentMethod = "Payment method is required.";
    }

    // Payment-specific fields
    if (pdfData.paymentMethod === "cash") {
        if (!pdfData.receivedBy) {
            errors.receivedBy = "Receiver name is required.";
        }
    } else if (pdfData.paymentMethod === "online") {
        const bankFields = {
            bank: "Bank name is required.",
            branch: "Branch is required.",
            accountName: "Account name is required.",
            accountNumber: "Account number is required.",
            routingNumber: "Routing number is required.",
            swiftCode: "Swift code is required.",
        };

        for (let field in bankFields) {
            if (!pdfData.bankDetails[field]) {
                errors[`bankDetails.${field}`] = bankFields[field];
            }
        }
    }

    // Finance contact fields
    const contactFields = {
        name: "Contact name is required.",
        designation: "Designation is required.",
        phone: "Phone number is required.",
        email: "Email is required.",
    };

    for (let field in contactFields) {
        if (!pdfData.financeContact[field]) {
            errors[`financeContact.${field}`] = contactFields[field];
        }
    }

    // Show all error messages
    setPdfErrors(errors);

    // Automatically clear all error messages after 5 seconds
    if (Object.keys(errors).length > 0) {
        setTimeout(() => {
            setPdfErrors({});
        }, 5000);
    }

    return Object.keys(errors).length === 0;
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
                    <div className="flex">
                        <div className="w-full">
                            <TextInput
                                id="searchKeyword"
                                type="text"
                                name="searchKeyword"
                                value={searchKeyword}
                                className="h-9 block w-full"
                                autoComplete="searchKeyword"
                                placeholder="Search"
                                onChange={(e) =>
                                    setSearchKeyword(e.target.value)
                                }
                                required
                            />
                        </div>
                        <Link
                            href={route("invoice.create")}
                            className="bg-blue-500 ml-5 text-xs font-bold text-white uppercase px-2 h-9 w-32 rounded-md flex items-center justify-center mb-5"
                        >
                            Create
                        </Link>
                    </div>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            {invoices.data.length > 0 ? (
                                <div className="overflow-x-auto overflow-y-auto h-70vh">
                                    <table className="w-full bg-white border border-gray-300">
                                        <thead className="bg-white sticky top-[-1px] ">
                                            <tr>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Id
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Invoice No
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Name
                                                </th>

                                                <th className="py-2 px-4 border-b text-center">
                                                    Service Type
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Total
                                                </th>

                                                <th className="py-2 px-4 border-b text-center">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {invoices.data.map(
                                                (invoice, index) => (
                                                    <tr key={invoice.id}>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {invoice.id}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {invoice.invoice_no}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {invoice.name}
                                                        </td>
                                                        {/* {auth.user.role !==
                                                        "USER" && (
                                                        <> */}
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {
                                                                invoice.service_type
                                                            }
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {invoice.total}
                                                        </td>

                                                        {/* </>
                                                    )} */}
                                                        <td className="py-2 px-4 border-b text-center flex gap-2 items-center justify-center">
                                                            <Link
                                                                href={route(
                                                                    "invoice.edit",
                                                                    invoice.id
                                                                )}
                                                                className="flex items-center justify-center"
                                                            >
                                                                <img
                                                                    style={{
                                                                        cursor: "pointer",
                                                                    }}
                                                                    width="30px"
                                                                    className="me-2"
                                                                    alt="not found"
                                                                    src="../../../assets/edit.svg"
                                                                />
                                                            </Link>

                                                            <div
                                                                as="button"
                                                                type="button"
                                                                onClick={() => {
                                                                    setSelectedInvoiceId(
                                                                        invoice.id
                                                                    );
                                                                    setShowDeleteModal(
                                                                        true
                                                                    );
                                                                }}
                                                                className="flex items-center justify-center"
                                                            >
                                                                <img
                                                                    style={{
                                                                        cursor: "pointer",
                                                                    }}
                                                                    width="30px"
                                                                    className="me-2"
                                                                    alt="not found"
                                                                    src="../../../assets/delete.svg"
                                                                />
                                                            </div>

                                                            <div
                                                                as="button" // IMPORTANT: prevent navigation
                                                                onClick={() => {
                                                                    setSelectedInvoice(
                                                                        invoice
                                                                    ); // save current invoice
                                                                    setShowPDFModal(
                                                                        true
                                                                    ); // show modal
                                                                }}
                                                                className=""
                                                            >
                                                                <img
                                                                    style={{
                                                                        cursor: "pointer",
                                                                    }}
                                                                    width="30px"
                                                                    className="me-2"
                                                                    alt="not found"
                                                                    src="../../../assets/invoo.svg"
                                                                />
                                                            </div>
                                                            <PrimaryButton
                                                                as="button"
                                                                type="button"
                                                                onClick={() =>
                                                                    handleOpenModal(
                                                                        invoice.services
                                                                    )
                                                                }
                                                                className="bg-green-500 hover:bg-green-600 text-xs font-bold text-white uppercase px-2 h-9 w-24 rounded-md flex items-center justify-center"
                                                            >
                                                                Services
                                                            </PrimaryButton>
                                                        </td>
                                                    </tr>
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                    {showPDFModal && (
                                        <div
                                            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
                                            onClick={() => {
                                                setIsModalOpen(false);
                                            }}
                                        >
                                            <div
                                                className="bg-white w-4/5 max-w-5xl h-[90vh] p-8 overflow-auto rounded-2xl shadow-2xl space-y-6 relative"
                                                onClick={(e) =>
                                                    e.stopPropagation()
                                                }
                                            >
                                                <h2 className="text-2xl font-bold text-gray-800 border-b pb-3">
                                                    Invoice Details
                                                </h2>

                                                {/* 1. Bill To & Date */}
                                                <div className="grid grid-cols-2 gap-6">
                                                    <div>
                                                        <label className="block text-sm font-semibold text-gray-700">
                                                            Bill To
                                                        </label>
                                                        <input
                                                            type="text"
                                                            placeholder="Enter client or company name"
                                                            value={
                                                                pdfData.billTo
                                                            }
                                                            required
                                                            onChange={(e) =>
                                                                setPdfData({
                                                                    ...pdfData,
                                                                    billTo: e
                                                                        .target
                                                                        .value,
                                                                })
                                                            }
                                                            className="mt-1 w-full  border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring focus:border-blue-300"
                                                        />
                                                        {pdfErrors.billTo && (
    <p className="text-red-500 text-sm mt-1">{pdfErrors.billTo}</p>
)}
                                                    </div>

                                                    <div>
                                                        <label className="block text-sm font-semibold text-gray-700">
                                                            Date
                                                        </label>
                                                        <input
                                                            type="date"
                                                            placeholder="Select invoice date"
                                                            value={pdfData.date}
                                                            required
                                                            onChange={(e) =>
                                                                setPdfData({
                                                                    ...pdfData,
                                                                    date: e
                                                                        .target
                                                                        .value,
                                                                })
                                                            }
                                                            className="mt-1 w-full border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring focus:border-blue-300"
                                                        />
                                                          {pdfErrors.date && (
        <p className="text-red-500 text-sm mt-1">{pdfErrors.date}</p>
    )}
                                                    </div>
                                                </div>

                                                {/* 2. Payment Method */}
                                                <div>
                                                    <label className="block text-sm font-semibold mb-2 text-gray-700">
                                                        Payment Method
                                                    </label>
                                                    <div className="flex items-center gap-6">
                                                        <label className="inline-flex items-center gap-2 text-sm">
                                                            <input
                                                                type="radio"
                                                                value="online"
                                                                required
                                                                checked={
                                                                    pdfData.paymentMethod ===
                                                                    "online"
                                                                }
                                                                onChange={(e) =>
                                                                    setPdfData({
                                                                        ...pdfData,
                                                                        paymentMethod:
                                                                            e
                                                                                .target
                                                                                .value,
                                                                    })
                                                                }
                                                            />
                                                            Online
                                                        </label>
                                                        <label className="inline-flex items-center gap-2 text-sm">
                                                            <input
                                                                type="radio"
                                                                value="cash"
                                                                required
                                                                checked={
                                                                    pdfData.paymentMethod ===
                                                                    "cash"
                                                                }
                                                                onChange={(e) =>
                                                                    setPdfData({
                                                                        ...pdfData,
                                                                        paymentMethod:
                                                                            e
                                                                                .target
                                                                                .value,
                                                                    })
                                                                }
                                                            />
                                                            Cash
                                                        </label>
                                                    </div>
                                                </div>

                                                {/* 3. Received By or Bank Info */}
                                                {pdfData.paymentMethod ===
                                                "cash" ? (
                                                    <div className="grid grid-cols-2 gap-6">
                                                        <div className="bg-gray-50 p-4 rounded-md">
                                                            <label className="block text-sm font-semibold text-gray-700">
                                                                Cash Received By
                                                            </label>
                                                            <input
                                                                type="text"
                                                                placeholder="Enter receiver's name"
                                                                required
                                                                value={
                                                                    pdfData.receivedBy
                                                                }
                                                                onChange={(e) =>
                                                                    setPdfData({
                                                                        ...pdfData,
                                                                        receivedBy:
                                                                            e
                                                                                .target
                                                                                .value,
                                                                    })
                                                                }
                                                                className="mt-1 w-full border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring focus:border-blue-300"
                                                            />
                                                            {pdfErrors.receivedBy && (
                <p className="text-red-500 text-sm mt-1">
                    {pdfErrors.receivedBy}
                </p>
            )}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="bg-gray-50 p-4 rounded-md">
                                                        <h3 className="text-sm font-semibold mb-4 text-gray-700">
                                                            Online Bank Transfer
                                                            Details
                                                        </h3>
                                                        <div className="grid grid-cols-2 gap-6">
                                                            {[
                                                                {
                                                                    label: "Bank",
                                                                    key: "bank",
                                                                    placeholder:
                                                                        "Enter bank name",
                                                                },
                                                                {
                                                                    label: "Branch",
                                                                    key: "branch",
                                                                    placeholder:
                                                                        "Enter branch location",
                                                                },
                                                                {
                                                                    label: "Account Name",
                                                                    key: "accountName",
                                                                    placeholder:
                                                                        "Enter account name",
                                                                },
                                                                {
                                                                    label: "Account Number",
                                                                    key: "accountNumber",
                                                                    placeholder:
                                                                        "Enter account number",
                                                                },
                                                                {
                                                                    label: "Routing Number",
                                                                    key: "routingNumber",
                                                                    placeholder:
                                                                        "Enter routing number",
                                                                },
                                                                {
                                                                    label: "Swift Code",
                                                                    key: "swiftCode",
                                                                    placeholder:
                                                                        "Enter swift code",
                                                                },
                                                            ].map(
                                                                ({
                                                                    label,
                                                                    key,
                                                                    placeholder,
                                                                }) => (
                                                                    <div
                                                                        key={
                                                                            key
                                                                        }
                                                                    >
                                                                        <label className="block text-sm font-medium text-gray-700">
                                                                            {
                                                                                label
                                                                            }
                                                                        </label>
                                                                        <input
                                                                            type="text"
                                                                            required
                                                                            placeholder={
                                                                                placeholder
                                                                            }
                                                                            value={
                                                                                pdfData
                                                                                    .bankDetails[
                                                                                    key
                                                                                ]
                                                                            }
                                                                            onChange={(
                                                                                e
                                                                            ) =>
                                                                                setPdfData(
                                                                                    {
                                                                                        ...pdfData,
                                                                                        bankDetails:
                                                                                            {
                                                                                                ...pdfData.bankDetails,
                                                                                                [key]: e
                                                                                                    .target
                                                                                                    .value,
                                                                                            },
                                                                                    }
                                                                                )
                                                                            }
                                                                            className="mt-1 w-full border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring focus:border-blue-300"
                                                                        />
                                                                          {pdfErrors[`bankDetails.${key}`] && (
            <p className="text-red-500 text-sm mt-1">{pdfErrors[`bankDetails.${key}`]}</p>
        )}
                                                                    </div>
                                                                )
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* 4. Finance Contact */}
                                                <div className=" rounded-md">
                                                    <h3 className="text-sm font-semibold mb-4 text-gray-700">
                                                        Finance Contact Details
                                                    </h3>
                                                    <div className="grid grid-cols-2 gap-6">
                                                        {[
                                                            {
                                                                label: "Name",
                                                                key: "name",
                                                                placeholder:
                                                                    "Enter full name",
                                                            },
                                                            {
                                                                label: "Designation",
                                                                key: "designation",
                                                                placeholder:
                                                                    "Enter designation",
                                                            },
                                                            {
                                                                label: "Phone",
                                                                key: "phone",
                                                                placeholder:
                                                                    "Enter phone number",
                                                            },
                                                            {
                                                                label: "Email",
                                                                key: "email",
                                                                placeholder:
                                                                    "Enter email address",
                                                            },
                                                        ].map(
                                                            ({
                                                                label,
                                                                key,
                                                                placeholder,
                                                            }) => (
                                                                <div key={key}>
                                                                    <label className="block text-sm font-medium text-gray-700">
                                                                        {label}
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        required
                                                                        placeholder={
                                                                            placeholder
                                                                        }
                                                                        value={
                                                                            pdfData
                                                                                .financeContact[
                                                                                key
                                                                            ]
                                                                        }
                                                                        onChange={(
                                                                            e
                                                                        ) =>
                                                                            setPdfData(
                                                                                {
                                                                                    ...pdfData,
                                                                                    financeContact:
                                                                                        {
                                                                                            ...pdfData.financeContact,
                                                                                            [key]: e
                                                                                                .target
                                                                                                .value,
                                                                                        },
                                                                                }
                                                                            )
                                                                        }
                                                                        className="mt-1 w-full border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring focus:border-blue-200"
                                                                    />
                                                                     {pdfErrors[`financeContact.${key}`] && (
                    <p className="text-red-500 text-sm mt-1">
                        {pdfErrors[`financeContact.${key}`]}
                    </p>
                )}
                                                                </div>
                                                            )
                                                        )}
                                                    </div>
                                                </div>

                                                {/* 5. Action Buttons */}
                                                <div className="flex justify-end gap-3 pt-4 border-t mt-4 pt-6">
                                                    <button
                                                        onClick={() =>
                                                            setShowPDFModal(
                                                                false
                                                            )
                                                        }
                                                        className="px-5 py-2 rounded-md bg-gray-400 text-white font-semibold hover:bg-gray-500 transition"
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        // onClick={() => {
                                                        //     setShowPDFModal(
                                                        //         false
                                                        //     );
                                                        //     generateInvoicePDF(
                                                        //         selectedInvoice,
                                                        //         pdfData
                                                        //     );
                                                        // }}
                                                        onClick={() => {
                                                                if (validatePDFData()) {
                                                                    setShowPDFModal(false);
                                                                    generateInvoicePDF(selectedInvoice, pdfData);

                                                                    // Reset form after download
                                                                    setPdfData(initialPdfData);
                                                                    setPdfErrors({});
                                                                }
                                                            }}
                                                        className="px-5 py-2 rounded-md bg-green-600 text-white font-semibold hover:bg-green-700 transition"
                                                    >
                                                        Download PDF
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {isModalOpen && (
                                        <div
                                            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
                                            onClick={() => {
                                                setIsModalOpen(false);
                                            }}
                                        >
                                            <div
                                                className="bg-white w-3/5 h-4/5 p-8 overflow-auto rounded-lg shadow-xl relative"
                                                onClick={(e) =>
                                                    e.stopPropagation()
                                                }
                                            >
                                                {modalServices.length > 0 ? (
                                                    <table className="table-auto w-full border-collapse text-center">
                                                        <thead>
                                                            <tr className="bg-gray-100">
                                                                <th className="py-2 px-4 border-b text-center">
                                                                    ID
                                                                </th>
                                                                <th className="py-2 px-4 border-b text-center">
                                                                    Issue Date
                                                                </th>
                                                               
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Travel
                                                                            Date
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Travel
                                                                            Sector
                                                                        </th>
                                                                 
                                                                <th className="py-2 px-4 border-b text-center">
                                                                    Client /
                                                                    Company Name
                                                                </th>
                                                                <th className="py-2 px-4 border-b text-center">
                                                                    Vendor /
                                                                    Company Name
                                                                </th>
                                                                <th className="py-2 px-4 border-b text-center">
                                                                    Pax Name
                                                                </th>
                                                               
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Passport
                                                                            No
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Mobile
                                                                            No
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Service
                                                                            Type
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Cost
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Sale
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Profit
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Client
                                                                            Payment
                                                                            Amount
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Client
                                                                            Payment
                                                                            Status
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Vendor
                                                                            Payment
                                                                            Amount
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Vendor
                                                                            Payment
                                                                            Status
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Pax
                                                                            Type
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Family/Group
                                                                            Name
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Note
                                                                        </th>
                                                                        {auth
                                                                            .user
                                                                            .role ===
                                                                            "ACCOUNTANT" && (
                                                                            <th className="py-2 px-4 border-b text-center">
                                                                                Added
                                                                                By
                                                                            </th>
                                                                        )}
                                                                       {auth.user.role ===
                                                        "USER" && (
                                                        <th className="py-2 px-4 border-b text-center">
                                                            Reviewed By
                                                        </th>
                                                    )}
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Ledger
                                                                            Status
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Visa
                                                                            Status
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Customer
                                                                            Paid
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Customer
                                                                            Due
                                                                        </th>
                                                                
                                                               
                                                          
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Ticket
                                                                            No
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            PNR
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Airlines
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Cabin
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Base
                                                                            Fare
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Gross
                                                                            Fare
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Sell
                                                                            Price
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Taxes
                                                                            &
                                                                            Sub
                                                                            Charges
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Discount
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Commission
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Total
                                                                            Amount
                                                                        </th>
                                                                        <th className="py-2 px-4 border-b text-center">
                                                                            Invoice/Bill
                                                                            Status
                                                                        </th>
                                                               
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {modalServices.map(
                                                                (
                                                                    service,
                                                                    index
                                                                ) => (
                                                                    <tr
                                                                        key={
                                                                            index
                                                                        }
                                                                    >
                                                                        <td className="py-2 px-4 border-b text-center">
                                                                            {
                                                                                service.id
                                                                            }
                                                                        </td>
                                                                        <td className="py-2 px-4 border-b text-center">
                                                                            {prettifyDate(
                                                                                service.issueDate ||
                                                                                    "N/A"
                                                                            )}
                                                                        </td>
                                                                      
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {prettifyDate(
                                                                                        service.travel_date ||
                                                                                            "N/A"
                                                                                    )}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {service.sector ||
                                                                                        "N/A"}
                                                                                </td>
                                                                       
                                                                        <td className="py-2 px-4 border-b text-center">
                                                                            {service
                                                                                .client
                                                                                ?.name ||
                                                                                "N/A"}
                                                                        </td>
                                                                        <td className="py-2 px-4 border-b text-center">
                                                                            {service
                                                                                .vendor
                                                                                ?.name ||
                                                                                "N/A"}
                                                                        </td>
                                                                        <td className="py-2 px-4 border-b text-center">
                                                                            {service.customerName ||
                                                                                "N/A"}
                                                                        </td>
                                                                      
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {service.passportNo ||
                                                                                        "N/A"}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {service.mobileNo ||
                                                                                        "N/A"}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {
                                                                                        service.service
                                                                                    }
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {(
                                                                                        service.cost ??
                                                                                        0
                                                                                    )
                                                                                        .toString()
                                                                                        .replace(
                                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                                            ","
                                                                                        )}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {(
                                                                                        service.sale ??
                                                                                        0
                                                                                    )
                                                                                        .toString()
                                                                                        .replace(
                                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                                            ","
                                                                                        )}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {(
                                                                                        service.profit ??
                                                                                        0
                                                                                    )
                                                                                        .toString()
                                                                                        .replace(
                                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                                            ","
                                                                                        )}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {(
                                                                                        service.payment_amount ??
                                                                                        0
                                                                                    )
                                                                                        .toString()
                                                                                        .replace(
                                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                                            ","
                                                                                        )}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    <div
                                                                                        className={`inline-block ${
                                                                                            service.payment_status ===
                                                                                            "Paid"
                                                                                                ? "bg-green-500"
                                                                                                : service.payment_status ===
                                                                                                  "Not Paid"
                                                                                                ? "bg-red-500"
                                                                                                : "bg-yellow-500"
                                                                                        } text-sm text-white rounded-full px-4`}
                                                                                        style={{
                                                                                            whiteSpace:
                                                                                                "nowrap",
                                                                                        }}
                                                                                    >
                                                                                        {
                                                                                            service.payment_status
                                                                                        }
                                                                                    </div>
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {(
                                                                                        service.payment_amount_vendor ??
                                                                                        0
                                                                                    )
                                                                                        .toString()
                                                                                        .replace(
                                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                                            ","
                                                                                        )}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    <div
                                                                                        className={`inline-block ${
                                                                                            service.payment_status_vendor ===
                                                                                            "Paid"
                                                                                                ? "bg-green-500"
                                                                                                : service.payment_status_vendor ===
                                                                                                  "Not Paid"
                                                                                                ? "bg-red-500"
                                                                                                : "bg-yellow-500"
                                                                                        } text-sm text-white rounded-full px-4`}
                                                                                        style={{
                                                                                            whiteSpace:
                                                                                                "nowrap",
                                                                                        }}
                                                                                    >
                                                                                        {
                                                                                            service.payment_status_vendor
                                                                                        }
                                                                                    </div>
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {service.paxType ||
                                                                                        "N/A"}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {service.paxTypeName ||
                                                                                        "N/A"}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {service.remarks ||
                                                                                        "N/A"}
                                                                                </td>

                                                                               {auth.user
                                                                    .role ===
                                                                    "ACCOUNTANT" && (
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {
                                                                            service
                                                                                .added_by
                                                                                ?.name
                                                                        }
                                                                    </td>
                                                                )}

                                                                                {auth
                                                                                    .user
                                                                                    .role ===
                                                                                    "USER" && (
                                                                                    <td className="py-2 px-4 border-b text-center">
                                                                                        {service.reviewer
                                                                                            ? service
                                                                                                  .reviewer
                                                                                                  .name
                                                                                            : "N/A"}
                                                                                    </td>
                                                                                )}
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    <div
                                                                                        className={`inline-block ${
                                                                                            service.status ===
                                                                                            "APPROVED"
                                                                                                ? "bg-green-500"
                                                                                                : service.status ===
                                                                                                  "REJECTED"
                                                                                                ? "bg-red-500"
                                                                                                : "bg-yellow-500"
                                                                                        } text-sm text-white rounded-full px-4`}
                                                                                    >
                                                                                        {
                                                                                            service.status
                                                                                        }
                                                                                    </div>
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    <div
                                                                                        className={`inline-block ${
                                                                                            service.visa_status ===
                                                                                            "APPROVED"
                                                                                                ? "bg-green-500 text-white"
                                                                                                : service.visa_status ===
                                                                                                  "REJECTED"
                                                                                                ? "bg-red-500 text-white"
                                                                                                : service.visa_status ===
                                                                                                      "PENDING" ||
                                                                                                  "SUBMITTED"
                                                                                                ? "bg-yellow-500 text-white"
                                                                                                : "text-black"
                                                                                        } text-sm rounded-full px-4`}
                                                                                    >
                                                                                        {service.visa_status
                                                                                            ? service.visa_status ||
                                                                                              "N/A"
                                                                                            : "N/A"}
                                                                                    </div>
                                                                                    {/* {service.visa_status
                                                                                                   ? service.visa_status ||
                                                                                                     "N/A"
                                                                                                   : "N/A"} */}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {service.invoice
                                                                                        ? service
                                                                                              .invoice
                                                                                              .paid ||
                                                                                          "N/A"
                                                                                        : "N/A"}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {service.invoice
                                                                                        ? service
                                                                                              .invoice
                                                                                              .due ||
                                                                                          "N/A"
                                                                                        : "N/A"}
                                                                                </td>
                                                                         
                                                                        
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {service.ticket_no ||
                                                                                        "N/A"}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {service.pnr ||
                                                                                        "N/A"}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {service.airlines ||
                                                                                        "N/A"}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {service.cabin ||
                                                                                        "N/A"}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {(
                                                                                        service.baseFare ??
                                                                                        0
                                                                                    )
                                                                                        ?.toString()
                                                                                        .replace(
                                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                                            ","
                                                                                        ) ||
                                                                                        "N/A"}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {(
                                                                                        service.grossFare ??
                                                                                        0
                                                                                    )
                                                                                        ?.toString()
                                                                                        .replace(
                                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                                            ","
                                                                                        ) ||
                                                                                        "N/A"}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {(
                                                                                        service.sale ??
                                                                                        0
                                                                                    )
                                                                                        .toString()
                                                                                        .replace(
                                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                                            ","
                                                                                        )}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {(
                                                                                        service.penalty ??
                                                                                        0
                                                                                    )
                                                                                        ?.toString()
                                                                                        .replace(
                                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                                            ","
                                                                                        ) ||
                                                                                        "N/A"}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {(
                                                                                        service.gross_profit ??
                                                                                        0
                                                                                    )
                                                                                        .toString()
                                                                                        .replace(
                                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                                            ","
                                                                                        )}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {(
                                                                                        service.com ??
                                                                                        0
                                                                                    )
                                                                                        ?.toString()
                                                                                        .replace(
                                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                                            ","
                                                                                        ) ||
                                                                                        "N/A"}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                    {(
                                                                                        service.final_cost ??
                                                                                        0
                                                                                    )
                                                                                        .toString()
                                                                                        .replace(
                                                                                            /\B(?=(\d{3})+(?!\d))/g,
                                                                                            ","
                                                                                        )}
                                                                                </td>
                                                                                <td className="py-2 px-4 border-b text-center">
                                                                                 {!service.billStatus || service.billStatus === "NULL" ? "N/A" : service.billStatus}

                                                                                </td>
                                                                       
                                                                    </tr>
                                                                )
                                                            )}
                                                        </tbody>
                                                    </table>
                                                ) : (
                                                    <p>
                                                        No services linked to
                                                        this invoice.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <h3 className="text-center">No data</h3>
                            )}

                            {invoices.total > 50 && (
                                <div className="flex justify-between items-center mt-4">
                                    <button
                                        className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${
                                            !invoices.prev_page_url
                                                ? "opacity-50 cursor-not-allowed"
                                                : ""
                                        }`}
                                        onClick={() =>
                                            handlePageChange(
                                                invoices.current_page - 1
                                            )
                                        }
                                        disabled={!invoices.prev_page_url}
                                    >
                                        Previous
                                    </button>

                                    <div className="flex space-x-2">
                                        {Array.from(
                                            { length: invoices.last_page },
                                            (_, i) => i + 1
                                        ).map((page) => {
                                            if (page <= 10) {
                                                return (
                                                    <button
                                                        key={page}
                                                        className={`px-3 py-1 rounded ${
                                                            page ===
                                                            invoices.current_page
                                                                ? "bg-blue-500 text-white"
                                                                : "bg-gray-200 hover:bg-gray-300"
                                                        }`}
                                                        onClick={() =>
                                                            handlePageChange(
                                                                page
                                                            )
                                                        }
                                                    >
                                                        {page}
                                                    </button>
                                                );
                                            }

                                            if (
                                                page === 11 &&
                                                invoices.last_page > 10
                                            ) {
                                                return (
                                                    <span
                                                        key="ellipsis"
                                                        className="px-3 py-1 text-gray-500"
                                                    >
                                                        ...
                                                    </span>
                                                );
                                            }

                                            if (
                                                page === invoices.last_page &&
                                                invoices.last_page > 10
                                            ) {
                                                return (
                                                    <button
                                                        key={page}
                                                        className={`px-3 py-1 rounded ${
                                                            page ===
                                                            invoices.current_page
                                                                ? "bg-blue-500 text-white"
                                                                : "bg-gray-200 hover:bg-gray-300"
                                                        }`}
                                                        onClick={() =>
                                                            handlePageChange(
                                                                page
                                                            )
                                                        }
                                                    >
                                                        {page}
                                                    </button>
                                                );
                                            }

                                            return null;
                                        })}
                                    </div>

                                    <button
                                        className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${
                                            !invoices.next_page_url
                                                ? "opacity-50 cursor-not-allowed"
                                                : ""
                                        }`}
                                        onClick={() =>
                                            handlePageChange(
                                                invoices.current_page + 1
                                            )
                                        }
                                        disabled={!invoices.next_page_url}
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <Modal
                show={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
            >
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        deleteInvoice();
                    }}
                    className="p-6"
                >
                    <h2 className="text-lg font-medium text-gray-900">
                        Are you sure you want to delete the Invoice?
                    </h2>

                    <p className="mt-1 text-sm text-gray-600">
                        Once the invoice is deleted, all of its resources and
                        data will be permanently deleted. Please confirm you
                        would like to permanently delete the Invoice.
                    </p>

                    <div className="mt-6">
                        <TextInput
                            id="invoiceId"
                            type="text"
                            name="invoiceId"
                            // value={data.invoiceId}
                            className="mt-1 block w-3/4 hidden"
                            placeholder="Invoice Id"
                            disabled
                        />
                    </div>

                    <div className="mt-6 flex justify-end">
                        <SecondaryButton
                            onClick={() => setShowDeleteModal(false)}
                        >
                            Cancel
                        </SecondaryButton>
                        <DangerButton className="ms-3">
                            Delete Invoice
                        </DangerButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
