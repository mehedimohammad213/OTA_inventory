import { useState, useEffect } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Head, Link, useForm } from "@inertiajs/react";
import TextInput from "@/Components/TextInput.jsx";
import DangerButton from "@/Components/DangerButton.jsx";
import SecondaryButton from "@/Components/SecondaryButton.jsx";
import Dropdown from "@/Components/Dropdown";
import Modal from "@/Components/Modal.jsx";
import PrimaryButton from "@/Components/PrimaryButton";
import * as XLSX from "xlsx";
import axios from "axios";
import { router } from "@inertiajs/react";
import jsPDF from "jspdf";
import "jspdf-autotable";
import QRCode from "qrcode";

import autoTable, { applyPlugin } from "jspdf-autotable"; // Import applyPlugin
import numberToWords from "number-to-words";

// Apply the autoTable plugin to jsPDF
applyPlugin(jsPDF);

const styles = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  .animate-spin {
    animation: spin 1s linear infinite;
    -webkit-animation: spin 1s linear infinite; /* Safari */
  }
`;

export default function Index({ auth, services }) {
    console.log(services);
    const {
        data,
        setData,
        delete: destroy,
        patch,
        processing,
        reset,
        errors,
    } = useForm({
        serviceId: "",
    });
    const [searchKeyword, setSearchKeyword] = useState("");
    const [filteredStatus, setFilteredStatus] = useState("All");
    const [filteredService, setFilteredService] = useState("All");
    const [filteredType, setFilteredType] = useState("All");
    const [filteredType1, setFilteredType1] = useState("All");
    const [filteredType2, setFilteredType2] = useState("All");
    const [confirmingServiceDeletion, setConfirmingServiceDeletion] =
        useState(false);
    const [confirmingServiceApproval, setConfirmingServiceApproval] =
        useState(false);
    const [confirmingServiceRejection, setConfirmingServiceRejection] =
        useState(false);
    const [confirmingServiceStatusChange, setConfirmingServiceStatusChange] =
        useState(false);
    const [isDownloading, setIsDownloading] = useState(false);

    const handleSearchChange = (e) => {
        setSearchKeyword(e.target.value);
    };

    const handleStatusChange = (e) => {
        setFilteredStatus(e.target.value);
    };

    const handleServiceChange = (e) => {
        setFilteredService(e.target.value);
    };

    const handleTypeChange = (e) => {
        setFilteredType(e.target.value);
    };
    const handleTypeChange1 = (e) => {
        setFilteredType1(e.target.value);
    };
    const handleTypeChange2 = (e) => {
        setFilteredType2(e.target.value);
    };

    const applyFilters = () => {
        const filters = {
            searchKeyword,
            filteredService,
            filteredType,
            filteredStatus,
            filteredType1,
            filteredType2,
        };

        router.get(route("service.index"), filters, {
            preserveState: true,
            replace: true,
        });
    };

    const confirmServiceDeletion = (event, id) => {
        event.preventDefault();
        setConfirmingServiceDeletion(true);
        setData("serviceId", id);
    };

    const confirmServiceApproval = (event, id) => {
        event.preventDefault();
        setConfirmingServiceApproval(true);
        setData("serviceId", id);
    };

    const confirmServiceRejection = (event, id) => {
        event.preventDefault();
        setConfirmingServiceRejection(true);
        setData("serviceId", id);
    };

    const confirm_service_status_change = (event, id, purpose) => {
        event.preventDefault();
        setConfirmingServiceStatusChange(true);
        setData((prev) => ({
            ...prev,
            serviceId: id,
            purpose: purpose,
        }));
    };

    const closeModal = () => {
        setConfirmingServiceDeletion(false);
        reset();
    };

    const closeApproveModal = () => {
        setConfirmingServiceApproval(false);
        reset();
    };

    const closeRejectModal = () => {
        setConfirmingServiceRejection(false);
        reset();
    };

    const closeServiceStatusChangeModal = () => {
        setConfirmingServiceStatusChange(false);
        reset();
    };

    const deleteService = (e) => {
        e.preventDefault();

        destroy(route("service.destroy"), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onFinish: () => reset(),
        });
    };

    const approveService = (e) => {
        e.preventDefault();

        const currentParams = new URLSearchParams(window.location.search);

        patch(route("service.approve"), {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
                closeApproveModal();
                router.get(
                    route("service.index"),
                    Object.fromEntries(currentParams),
                    {
                        preserveState: true,
                        replace: true,
                    }
                );
            },
            onFinish: () => reset(),
        });
    };

    const rejectService = (e) => {
        e.preventDefault();

        patch(route("service.reject"), {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => closeRejectModal(),
            onFinish: () => reset(),
        });
    };

    const changeServiceStatus = (e) => {
        e.preventDefault();

        patch(route("service.change_status"), {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => closeServiceStatusChangeModal(),
            onFinish: () => reset(),
        });
    };

    function prettifyDate(dateStr) {
        if (!dateStr) return "N/A";
        const date = new Date(dateStr);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    // const generate_invoice = (event, service) => {

    // const generate_invoice = (event, service) => {
    //     event.preventDefault();

    //     // Helper function to create and download a PDF
    //     const createAndDownloadPDF = (title, filename, contentGenerator) => {
    //         const doc = new jsPDF();
    //         contentGenerator(doc);
    //         doc.save(filename);
    //     };

    //     // Function to generate the Debit Voucher PDF
    //     const generateDebitVoucher = (doc) => {
    //         const pageWidth = doc.internal.pageSize.getWidth();
    //         const margin = 20; // ~p-6 (24px ~ 6mm)
    //         let yOffset = margin;
    //         const defaultTextColor = [31, 41, 55]; // text-gray-800 for main text
    //         const greyTextColor = [75, 85, 99]; // text-gray-600 for contact info
    //         const darkGreyTextColor = [55, 65, 81]; // text-gray-700 for labels

    //         // --- Header Section ---
    //         // Company Name (Left)
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(12);
    //         doc.setTextColor(
    //             defaultTextColor[0],
    //             defaultTextColor[1],
    //             defaultTextColor[2]
    //         );
    //         doc.text("NAVIGATOR TOURISM", margin, yOffset); // Adjusted Y for better alignment

    //         // Title (Center with black background)
    //         const titleText = "Debit Voucher";

    //         doc.setFont("Helvetica", "bold"); // Ensure bold for title
    //         doc.setFontSize(10); // Slightly smaller for better fit in background
    //         const titleWidth = doc.getTextWidth(titleText);
    //         const titlePadding = 5; // Reduced padding
    //         const titleHeight = 8; // Estimated height of text + padding
    //         const titleX = (pageWidth - titleWidth) / 2.1;

    //         doc.setFillColor(0, 0, 0); // bg-black
    //         doc.roundedRect(
    //             titleX - titlePadding,
    //             yOffset - titleHeight / 2 - 1,
    //             titleWidth + 2 * titlePadding,
    //             titleHeight,
    //             4,
    //             4,
    //             "F"
    //         ); // Adjust y for vertical centering
    //         doc.setTextColor(255, 255, 255); // text-white
    //         doc.text(titleText, titleX, yOffset + 0.4); // Adjust y to center text in rect

    //         // Contact Info (Right)
    //         doc.setFont("Helvetica", "normal");
    //         doc.setFontSize(9); // text-xs, slightly smaller for more lines
    //         doc.setTextColor(
    //             greyTextColor[0],
    //             greyTextColor[1],
    //             greyTextColor[2]
    //         );
    //         const contactLines = [
    //             "Phone: 01319866334, 01726460277",
    //             "Website: www.navigatortourism.com",
    //             "Email: info@navigatortourism.com",
    //             "Email: accounts@navigatortourism.com",
    //             "1/3 Eskaton Garden, Ramna, Dhaka-1000",
    //         ];
    //         const contactX = pageWidth - margin; // Start from right margin
    //         let tempContactY = yOffset - 12; // Start above company name

    //         contactLines.forEach((line) => {
    //             const line_width = doc.getTextWidth(line);
    //             doc.text(line, contactX - line_width, tempContactY); // Align right
    //             tempContactY += 4.5; // Line height
    //         });

    //         // --- Paid To and Date Section ---
    //         yOffset = Math.max(yOffset + 22, tempContactY + 5); // Ensure enough space after header

    //         doc.setFontSize(11); // text-base
    //         doc.setFont("Helvetica", "bold");
    //         doc.setTextColor(
    //             darkGreyTextColor[0],
    //             darkGreyTextColor[1],
    //             darkGreyTextColor[2]
    //         );

    //         // Paid To
    //         const paidToLabel = "Paid To:";
    //         doc.text(paidToLabel, 18, yOffset - 1);
    //         const paidToText = service.vendor?.name || "N/A";
    //         const paidToBoxX = 16 + doc.getTextWidth(paidToLabel) + 5; // Space after label
    //         const paidToBoxWidth = 50; // Fixed width for consistency
    //         const paidToBoxHeight = 8; // Consistent height
    //         doc.setDrawColor(156, 163, 175); // border-gray-400
    //         doc.rect(paidToBoxX, yOffset - 6, paidToBoxWidth, paidToBoxHeight); // Adjust y for vertical centering
    //         doc.setFont("Helvetica", "normal");
    //         doc.setTextColor(
    //             defaultTextColor[0],
    //             defaultTextColor[1],
    //             defaultTextColor[2]
    //         ); // Back to default text color
    //         doc.text(paidToText, paidToBoxX + 2, yOffset - 1, {
    //             maxWidth: paidToBoxWidth - 4,
    //             align: "left",
    //         });

    //         // Date
    //         const dateLabel = "Date:";
    //         const dateBoxX = pageWidth - 10 - 60;
    //         const dateBoxWidth = 50;
    //         doc.setFont("Helvetica", "bold");
    //         doc.setTextColor(
    //             darkGreyTextColor[0],
    //             darkGreyTextColor[1],
    //             darkGreyTextColor[2]
    //         );
    //         doc.text(
    //             dateLabel,
    //             dateBoxX - doc.getTextWidth(dateLabel) - 1.5,
    //             yOffset - 1
    //         ); // Position label to the left of box
    //         doc.setFont("Helvetica", "normal");
    //         const dateText = prettifyDate(service.issueDate) || "N/A";
    //         doc.setDrawColor(156, 163, 175);
    //         doc.rect(dateBoxX, yOffset - 6, dateBoxWidth, paidToBoxHeight); // Adjust y for vertical centering
    //         doc.setTextColor(
    //             defaultTextColor[0],
    //             defaultTextColor[1],
    //             defaultTextColor[2]
    //         );
    //         doc.text(dateText, dateBoxX + 2, yOffset - 1, {
    //             maxWidth: dateBoxWidth - 4,
    //             align: "left",
    //         });

    //         // --- Table of Particulars ---
    //         yOffset += 15; // mt-4 for table start
    //         doc.autoTable({
    //             startY: yOffset,
    //             head: [["Particulars", "Taka", "P/s"]],
    //             body: [
    //                 [
    //                     service.service || "N/A",
    //                     `BDT ${service.cost || "0"}`,
    //                     "",
    //                 ],
    //                 ...[...Array(5)].map(() => ["", "", ""]), // Additional empty rows for structure
    //             ],
    //             theme: "grid",
    //             styles: {
    //                 font: "Helvetica",
    //                 fontSize: 10,
    //                 cellPadding: 2,
    //                 textColor: darkGreyTextColor, // Text color for table body
    //                 lineColor: [107, 114, 128], // border-gray-500 for table lines
    //                 lineWidth: 0.1,
    //                 minCellHeight: 8, // Slightly reduced min cell height
    //                 valign: "middle", // Vertically align text in middle
    //                 halign: "left",
    //             },
    //             headStyles: {
    //                 fillColor: [229, 231, 235], // bg-gray-200
    //                 textColor: darkGreyTextColor,
    //                 fontStyle: "bold",
    //                 minCellHeight: 8,
    //             },
    //             columnStyles: {
    //                 0: { halign: "left", cellWidth: 100 }, // Ensure Particulars has enough width
    //                 1: { halign: "right", cellWidth: 40 }, // Taka column width
    //                 2: { halign: "right", cellWidth: 40 }, // P/s column width
    //             },
    //             // Hook to potentially adjust column widths after table creation (if needed)
    //             didDrawPage: (data) => {
    //                 // If you need to make dynamic adjustments after the page is drawn
    //             },
    //         });
    //         yOffset = doc.autoTable.previous?.finalY || yOffset + 60; // Get exact Y after table

    //         // --- Total and Total Amount in Words ---
    //         yOffset += 5; // Small margin after table
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(11);
    //         doc.setTextColor(
    //             darkGreyTextColor[0],
    //             darkGreyTextColor[1],
    //             darkGreyTextColor[2]
    //         );

    //         // Total Label and Amount
    //         doc.text("Total:", 13, yOffset);
    //         doc.text(`BDT ${service.cost || "0"}.00`, 2 + 23, yOffset); // Align with Taka column

    //         // Total Amount in Words
    //         const amountInWordsLabel = "Total amount in words:";
    //         const amountInWords = service.cost
    //             ? numberToWords.toWords(service.cost)
    //             : "Zero";
    //         const amountInWordsText = `${amountInWordsLabel} ${amountInWords} Taka only`;

    //         doc.setFont("Helvetica", "normal"); // Normal font for actual words
    //         doc.setFontSize(11); // Smaller font for words if long
    //         doc.setTextColor(
    //             defaultTextColor[0],
    //             defaultTextColor[1],
    //             defaultTextColor[2]
    //         );

    //         const maxWordsWidth =
    //             pageWidth -
    //             margin -
    //             (margin +
    //                 40 +
    //                 doc.getTextWidth(`BDT ${service.cost || "0"}.00`) +
    //                 10); // Space available for words
    //         const splitWords = doc.splitTextToSize(
    //             amountInWordsText,
    //             maxWordsWidth
    //         ); // Split if too long

    //         let wordsY = yOffset;
    //         if (splitWords.length > 1) {
    //             // If text wraps, adjust position
    //             wordsY -= (splitWords.length - 1) * 3; // Move up for multi-line
    //         }

    //         doc.text(
    //             splitWords,
    //             pageWidth - margin - doc.getTextWidth(splitWords[0]),
    //             wordsY
    //         ); // Align right, adjust for potential multi-line

    //         // --- Signatures ---
    //         yOffset = Math.max(
    //             yOffset + 30,
    //             doc.internal.pageSize.getHeight() - margin - 10
    //         ); // Push to bottom, ensure enough space
    //         // Ensure signature labels don't get cut off by pushing yOffset further up if needed
    //         const signatureLineHeight = 10; // Space for the line
    //         const labelOffset = 7; // Offset for label below the line

    //         const signatureCount = 4;
    //         const totalSignatureAreaWidth = pageWidth - 2 * margin;
    //         const spaceBetweenSignatures = 10; // Adjustable space between each
    //         const effectiveSignatureWidth =
    //             (totalSignatureAreaWidth -
    //                 (signatureCount - 1) * spaceBetweenSignatures) /
    //             signatureCount;

    //         const signatureLabels = [
    //             "Received by",
    //             "Accounts",
    //             "Manager",
    //             "Approved by",
    //         ];

    //         doc.setFontSize(10);
    //         doc.setTextColor(
    //             darkGreyTextColor[0],
    //             darkGreyTextColor[1],
    //             darkGreyTextColor[2]
    //         );
    //         doc.setDrawColor(0, 0, 0); // Black for signature lines
    //         doc.setLineWidth(0.2); // Thin line

    //         signatureLabels.forEach((label, idx) => {
    //             const currentX =
    //                 margin +
    //                 idx * (effectiveSignatureWidth + spaceBetweenSignatures);
    //             const labelWidth = doc.getTextWidth(label);
    //             const labelX =
    //                 currentX + (effectiveSignatureWidth - labelWidth) / 2; // Center label under line

    //             // Draw line
    //             doc.line(
    //                 currentX,
    //                 yOffset,
    //                 currentX + effectiveSignatureWidth,
    //                 yOffset
    //             );

    //             // Draw label
    //             doc.text(label, labelX, yOffset + labelOffset);
    //         });
    //     };

    //     // Function to generate the Money Receipt PDF
    //     const generateMoneyReceipt = (doc) => {
    //         const pageWidth = doc.internal.pageSize.getWidth();
    //         const margin = 20; // p-8 (32px ~ 8mm)
    //         let yOffset = margin - 5; // Reduced top margin
    //         const defaultTextColor = [55, 65, 81]; // text-gray-700
    //         const blue800 = [0, 0, 0]; // text-blue-800
    //         const gray600 = [75, 85, 99]; // text-gray-600
    //         const gray300 = [209, 213, 219]; // border-gray-300
    //         const gray400 = [156, 163, 175]; // border-gray-400
    //         const black = [0, 0, 0]; // text-black

    //         // --- Header Section ---
    //         // Company Name (Top-Left)
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(14); // Reduced font size
    //         doc.setTextColor(blue800[0], blue800[1], blue800[2]); // text-blue-800
    //         doc.text("NAVIGATOR TOURISM", margin, yOffset);

    //         // Title (Centered)
    //         const titleText = "MONEY RECEIPT";
    //         const titleWidth = doc.getTextWidth(titleText);
    //         doc.setFontSize(12); // Reduced font size
    //         doc.text(titleText, (pageWidth - titleWidth) / 2, yOffset);

    //         // Contact Info (Top-Right, separate lines)
    //         yOffset += 0; // No additional space
    //         doc.setFont("Helvetica", "normal");
    //         doc.setFontSize(8); // Reduced font size
    //         doc.setTextColor(gray600[0], gray600[1], gray600[2]);
    //         const contactLines = [
    //             "Phone: +88 01933989333, +88 02 226600275",
    //             "Website: www.navigatortourism.com",
    //             "Email: accounts@navigatortourism.com",
    //             "Y.S. Sakanari Garden, Romina, Dhaka-1200, Bangladesh",
    //             "Email: info@navigatortourism.com",
    //         ];
    //         let tempContactY = yOffset; // Start at updated yOffset
    //         contactLines.forEach((line) => {
    //             const lineWidth = doc.getTextWidth(line);
    //             doc.text(line, pageWidth - margin - lineWidth, tempContactY);
    //             tempContactY += 3; // Reduced line spacing
    //         });

    //         // Border Below Header
    //         yOffset = Math.max(yOffset + 5, tempContactY + 0); // Minimal spacing
    //         doc.setDrawColor(gray300[0], gray300[1], gray300[2]); // border-gray-300
    //         doc.setLineWidth(0.5); // border-b-2
    //         doc.line(margin, yOffset, pageWidth - margin, yOffset);

    //         // --- Receipt Details Section ---
    //         let leftColYOffset = yOffset + 12; // Increased space below divider to ~30px
    //         doc.setFontSize(10); // Reduced font size for details
    //         doc.setTextColor(
    //             defaultTextColor[0],
    //             defaultTextColor[1],
    //             defaultTextColor[2]
    //         );

    //         // Left Column (SL No., Received From, Purpose)
    //         doc.setFont("Helvetica", "bold");
    //         doc.text("SL No.:", margin, leftColYOffset);
    //         doc.setFont("Helvetica", "normal");
    //         doc.setFontSize(12); // Reduced from 14
    //         doc.setTextColor(black[0], black[1], black[2]);
    //         const slNoText = `${service.id || "N/A"}`;
    //         doc.text(
    //             slNoText,
    //             margin + doc.getTextWidth("SL No.:") + 5,
    //             leftColYOffset
    //         );
    //         doc.setDrawColor(gray400[0], gray400[1], gray400[2]);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             margin + doc.getTextWidth("SL No.:") + 5,
    //             leftColYOffset + 2,
    //             margin +
    //                 doc.getTextWidth("SL No.:") +
    //                 5 +
    //                 doc.getTextWidth(slNoText),
    //             leftColYOffset + 2
    //         );
    //         doc.setLineDash();

    //         leftColYOffset += 8;
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(10);
    //         doc.text("Received From:", margin, leftColYOffset);
    //         doc.setFont("Helvetica", "normal");
    //         const receivedFromText = service.customerName || "N/A";
    //         const maxTextWidth =
    //             pageWidth / 2 -
    //             margin -
    //             doc.getTextWidth("Received From:") -
    //             10;
    //         const splitReceivedFrom = doc.splitTextToSize(
    //             receivedFromText,
    //             maxTextWidth
    //         );
    //         doc.text(
    //             splitReceivedFrom,
    //             margin + doc.getTextWidth("Received From:") + 5,
    //             leftColYOffset
    //         );
    //         doc.setDrawColor(gray400[0], gray400[1], gray400[2]);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             margin + doc.getTextWidth("Received From:") + 5,
    //             leftColYOffset + 2,
    //             margin +
    //                 doc.getTextWidth("Received From:") +
    //                 5 +
    //                 doc.getTextWidth(splitReceivedFrom[0]),
    //             leftColYOffset + 2
    //         );
    //         doc.setLineDash();
    //         leftColYOffset += 4 * splitReceivedFrom.length;

    //         leftColYOffset += 4;
    //         doc.setFont("Helvetica", "bold");
    //         doc.text("Purpose:", margin, leftColYOffset);
    //         doc.setFont("Helvetica", "normal");
    //         const purposeText = `${service.service || "N/A"}`;
    //         const splitPurpose = doc.splitTextToSize(purposeText, maxTextWidth);
    //         doc.text(
    //             splitPurpose,
    //             margin + doc.getTextWidth("Purpose:") + 5,
    //             leftColYOffset
    //         );
    //         doc.setDrawColor(gray400[0], gray400[1], gray400[2]);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             margin + doc.getTextWidth("Purpose:") + 5,
    //             leftColYOffset + 2,
    //             margin +
    //                 doc.getTextWidth("Purpose:") +
    //                 5 +
    //                 doc.getTextWidth(splitPurpose[0]),
    //             leftColYOffset + 2
    //         );
    //         doc.setLineDash();
    //         leftColYOffset += 4 * splitPurpose.length;

    //         // Right Column (Date, Invoice No.) immediately below divider, aligned right
    //         let rightColYOffset = yOffset + 12; // Align with divider, including 30px space
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(10);
    //         const dateTextRight = prettifyDate(service.issueDate) || "N/A";
    //         const dateValueX =
    //             pageWidth - margin - doc.getTextWidth(dateTextRight); // Right-aligned value
    //         const dateLabelX = dateValueX - doc.getTextWidth("Date:") - 10; // Increased gap to 10 units
    //         doc.text("Date:", dateLabelX, rightColYOffset);
    //         doc.setFont("Helvetica", "normal");
    //         doc.text(dateTextRight, dateValueX, rightColYOffset);
    //         doc.setDrawColor(gray400[0], gray400[1], gray400[2]);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             dateValueX,
    //             rightColYOffset + 2,
    //             pageWidth - margin,
    //             rightColYOffset + 2
    //         ); // Underline to right margin
    //         doc.setLineDash();

    //         rightColYOffset += 8;
    //         const invoiceText = `${service.id || "N/A"}`;
    //         const invoiceValueX =
    //             pageWidth - margin - doc.getTextWidth(invoiceText); // Right-aligned value
    //         const invoiceLabelX =
    //             invoiceValueX - doc.getTextWidth("Invoice No.:") - 10; // Increased gap to 10 units
    //         doc.setFont("Helvetica", "bold");
    //         doc.text("Invoice No.:", invoiceLabelX, rightColYOffset);
    //         doc.setFont("Helvetica", "normal");
    //         doc.text(invoiceText, invoiceValueX, rightColYOffset);
    //         doc.setDrawColor(gray400[0], gray400[1], gray400[2]);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             invoiceValueX,
    //             rightColYOffset + 2,
    //             pageWidth - margin,
    //             rightColYOffset + 2
    //         ); // Underline to right margin
    //         doc.setLineDash();

    //         // --- Payment Method Section ---
    //         yOffset = Math.max(leftColYOffset + 12, rightColYOffset + 12); // Use max of left and right columns
    //         doc.setFontSize(10);
    //         doc.setTextColor(
    //             defaultTextColor[0],
    //             defaultTextColor[1],
    //             defaultTextColor[2]
    //         );

    //         doc.setDrawColor(gray400[0], gray400[1], gray400[2]);
    //         doc.rect(margin, yOffset - 3, 4, 4);
    //         doc.text("Cash", margin + 8, yOffset);

    //         yOffset += 6;
    //         doc.rect(margin, yOffset - 3, 4, 4);
    //         doc.text("Bank Cheque/Transfer", margin + 8, yOffset);
    //         doc.setTextColor(gray600[0], gray600[1], gray600[2]);
    //         const chqNoX = margin + 70;
    //         doc.text("CHQ NO.", chqNoX, yOffset);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             chqNoX + doc.getTextWidth("CHQ NO.") + 2,
    //             yOffset + 2,
    //             chqNoX + doc.getTextWidth("CHQ NO.") + 2 + 32,
    //             yOffset + 2
    //         );
    //         doc.setLineDash();

    //         const bankX = chqNoX + 60;
    //         doc.text("Bank", bankX, yOffset);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             bankX + doc.getTextWidth("Bank") + 2,
    //             yOffset + 2,
    //             bankX + doc.getTextWidth("Bank") + 2 + 32,
    //             yOffset + 2
    //         );
    //         doc.setLineDash();

    //         const chqDateX = bankX + 60;
    //         doc.text("CHQ Date", chqDateX, yOffset);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             chqDateX + doc.getTextWidth("CHQ Date") + 2,
    //             yOffset + 2,
    //             chqDateX + doc.getTextWidth("CHQ Date") + 2 + 27,
    //             yOffset + 2
    //         );
    //         doc.setLineDash();

    //         yOffset += 6;
    //         doc.setTextColor(
    //             defaultTextColor[0],
    //             defaultTextColor[1],
    //             defaultTextColor[2]
    //         );
    //         doc.setDrawColor(gray400[0], gray400[1], gray400[2]);
    //         doc.rect(margin, yOffset - 3, 4, 4);
    //         doc.text("Other", margin + 8, yOffset);

    //         yOffset += 6;
    //         doc.setDrawColor(gray300[0], gray300[1], gray300[2]);
    //         doc.setLineWidth(0.2);
    //         doc.line(margin, yOffset, pageWidth - margin, yOffset);

    //         // --- Amount Section ---
    //         yOffset += 10;
    //         const colWidth = (pageWidth - 2 * margin - 10) / 2;

    //         // Amount Box
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(10); // Reduced font size
    //         doc.setTextColor(
    //             defaultTextColor[0],
    //             defaultTextColor[1],
    //             defaultTextColor[2]
    //         );
    //         doc.text("Amount", margin, yOffset);

    //         let currentAmountY = yOffset + 8; // Increased gap between label and box
    //         const amountText = `BDT ${String(service.sale || "0")}`;
    //         const amountWidth = doc.getTextWidth(amountText);
    //         const amountX = margin + (colWidth - amountWidth) / 2;
    //         doc.setDrawColor(black[0], black[1], black[2]);
    //         doc.setLineWidth(0.5);
    //         doc.roundedRect(margin, currentAmountY - 5, colWidth, 12, 3, 3);
    //         doc.setFontSize(12); // Reduced from 14
    //         doc.text(amountText, amountX, currentAmountY + 3);

    //         // Amount in Words Box
    //         let currentWordsY = yOffset + 8; // Match spacing with Amount
    //         doc.setFontSize(10);
    //         doc.text("Amount (In Words)", margin + colWidth + 10, yOffset);

    //         const amountInWords = service.sale
    //             ? numberToWords.toWords(service.sale)
    //             : "Zero";
    //         const wordsText = `${amountInWords} Taka only`;
    //         const wordsWidth = doc.getTextWidth(wordsText);
    //         const wordsX = margin + colWidth + 10 + (colWidth - wordsWidth) / 2; // Center the text
    //         doc.setDrawColor(black[0], black[1], black[2]);
    //         doc.setLineWidth(0.5);
    //         doc.roundedRect(
    //             margin + colWidth + 10,
    //             currentWordsY - 5,
    //             colWidth,
    //             12,
    //             3,
    //             3
    //         );
    //         doc.setFont("Helvetica", "bold"); // Set bold font
    //         doc.setFontSize(8); // Reduced font size
    //         doc.text(wordsText, wordsX, currentWordsY + 3); // Centered text

    //         // --- Received By Section ---
    //         yOffset = Math.max(
    //             currentAmountY + 20,
    //             currentWordsY + 20,
    //             doc.internal.pageSize.getHeight() - margin - 15
    //         );
    //         doc.setDrawColor(gray300[0], gray300[1], gray300[2]);
    //         doc.setLineWidth(0.5);
    //         doc.line(margin, yOffset, pageWidth - margin, yOffset);

    //         doc.setFontSize(8); // Reduced font size
    //         doc.setTextColor(
    //             defaultTextColor[0],
    //             defaultTextColor[1],
    //             defaultTextColor[2]
    //         );
    //         const receivedText = "RECEIVED BY";
    //         const receivedWidth = doc.getTextWidth(receivedText);
    //         doc.text(
    //             receivedText,
    //             pageWidth - margin - receivedWidth,
    //             yOffset + 5
    //         );
    //     };
    //     // Generate and download Debit Voucher
    //     createAndDownloadPDF(
    //         "Debit Voucher",
    //         `debit_voucher_${service.id || "N/A"}.pdf`,
    //         generateDebitVoucher
    //     );

    //     // Generate and download Money Receipt with increased delay
    //     // This delay is good to ensure the first PDF is fully handled by the browser
    //     setTimeout(() => {
    //         createAndDownloadPDF(
    //             "Money Receipt",
    //             `money_receipt_${service.id || "N/A"}.pdf`,
    //             generateMoneyReceipt
    //         );
    //     }, 1000); // Delay of 1 second (1000ms)
    // };

    // const generate_invoice = async (event, service, used_for) => {
    //     event.preventDefault();
    //     if (!service?.invoice) {
    //         console.warn(
    //             "service.invoice is null or undefined, using default values",
    //             service
    //         );
    //         service.invoice = {}; // Provide a default empty invoice
    //     }
    //     console.log("invoice", service.invoice);
    //     console.log("invoice", service.invoice?.invoice_no || "N/A");

    //     // Helper function to create and download a PDF
    //     const createAndDownloadPDF = (title, filename, contentGenerator) => {
    //         const doc = new jsPDF();
    //         contentGenerator(doc);
    //         doc.save(filename);
    //     };

    //     // Function to generate the Debit Voucher PDF
    //     const generateDebitVoucher = (doc) => {
    //         const pageWidth = doc.internal.pageSize.getWidth();
    //         const margin = 20; // ~p-6 (24px ~ 6mm)
    //         let yOffset = margin; // Starting point for top alignment
    //         const defaultTextColor = [31, 41, 55]; // text-gray-800 for main text
    //         const greyTextColor = [75, 85, 99]; // text-gray-600 for contact info
    //         const darkGreyTextColor = [55, 65, 81]; // text-gray-700 for labels

    //         // --- Header Section ---
    //         // Company Logo (Left)
    //         const logoBase64 =
    //             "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"; // Placeholder for base64 logo
    //         try {
    //             doc.addImage(logoBase64, "PNG", margin, yOffset - 10, 40, 0); // 40mm wide (smaller), auto height
    //             yOffset += 10; // Adjust yOffset based on smaller logo height
    //         } catch (error) {
    //             console.error("Error adding logo image:", error);
    //             // Fallback text if logo fails
    //             doc.setFont("Helvetica", "bold");
    //             doc.setFontSize(12);
    //             doc.setTextColor(...defaultTextColor);
    //             doc.text("Company Logo", margin, yOffset);
    //             yOffset += 5;
    //         }

    //         // Title (Center, aligned with logo top)
    //         const titleText = "Debit Voucher";
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(10);
    //         const titleWidth = doc.getTextWidth(titleText);
    //         const titlePadding = 5;
    //         const titleHeight = 8;
    //         const titleX = (pageWidth - titleWidth) / 2;
    //         doc.setFillColor(0, 0, 0); // bg-black
    //         doc.roundedRect(
    //             titleX - titlePadding,
    //             margin - titleHeight / 2 - 1, // Align with logo top
    //             titleWidth + 2 * titlePadding,
    //             titleHeight,
    //             4,
    //             4,
    //             "F"
    //         );
    //         doc.setTextColor(255, 255, 255); // text-white
    //         doc.text(titleText, titleX, margin + 0.4); // Align with logo top

    //         // Contact Info (Right, aligned with logo top)
    //         doc.setFont("Helvetica", "normal");
    //         doc.setFontSize(9);
    //         doc.setTextColor(...greyTextColor);
    //         const contactLines = [
    //             "Phone: 01319866334, 01726460277",
    //             "Website: www.navigatortourism.com",
    //             "Email: info@navigatortourism.com",
    //             "Email: accounts@navigatortourism.com",
    //             "1/3 Eskaton Garden, Ramna, Dhaka-1000",
    //         ];
    //         const contactX = pageWidth - margin;
    //         let tempContactY = margin - 5; // Start at top, aligned with logo
    //         contactLines.forEach((line) => {
    //             const line_width = doc.getTextWidth(line);
    //             doc.text(line, contactX - line_width, tempContactY);
    //             tempContactY += 4.5;
    //         });

    //         // --- Invoice No, Paid To, and Date Section ---
    //         yOffset = Math.max(yOffset, tempContactY + 5);

    //         doc.setFontSize(11);
    //         doc.setFont("Helvetica", "bold");
    //         doc.setTextColor(...darkGreyTextColor);

    //         // Invoice No.
    //         const invoiceNoLabel = "Invoice No.:";
    //         doc.text(invoiceNoLabel, margin, yOffset - 1);
    //         const invoiceNoText = service.invoice?.invoice_no || "N/A";
    //         const invoiceNoBoxX = margin + doc.getTextWidth(invoiceNoLabel) + 5;
    //         const invoiceNoBoxWidth = 50;
    //         const invoiceNoBoxHeight = 8;
    //         doc.setDrawColor(156, 163, 175);
    //         doc.rect(
    //             invoiceNoBoxX,
    //             yOffset - 6,
    //             invoiceNoBoxWidth,
    //             invoiceNoBoxHeight
    //         );
    //         doc.setFont("Helvetica", "normal");
    //         doc.setTextColor(...defaultTextColor);
    //         doc.text(invoiceNoText, invoiceNoBoxX + 2, yOffset - 1, {
    //             maxWidth: invoiceNoBoxWidth - 4,
    //             align: "left",
    //         });

    //         yOffset += 10;

    //         // Paid To
    //         const paidToLabel = "Paid To:";
    //         doc.setFont("Helvetica", "bold");
    //         doc.text(paidToLabel, margin, yOffset - 1);
    //         const paidToText = "Accounts Team";
    //         const paidToBoxX = margin + doc.getTextWidth(paidToLabel) + 5;
    //         const paidToBoxWidth = 50;
    //         const paidToBoxHeight = 8;
    //         doc.setDrawColor(156, 163, 175);
    //         doc.rect(paidToBoxX, yOffset - 6, paidToBoxWidth, paidToBoxHeight);
    //         doc.setFont("Helvetica", "normal");
    //         doc.setFontSize(11);
    //         doc.setTextColor(...defaultTextColor);
    //         doc.text(paidToText, paidToBoxX + 2, yOffset - 1, {
    //             maxWidth: paidToBoxWidth - 4,
    //             align: "left",
    //         });
    //         doc.setFont("Helvetica", "normal");

    //         // Date
    //         const dateLabel = "Date:";
    //         const dateBoxX = pageWidth - margin - 60;
    //         const dateBoxWidth = 50;
    //         doc.setFont("Helvetica", "bold");
    //         doc.setTextColor(...darkGreyTextColor);
    //         doc.text(
    //             dateLabel,
    //             dateBoxX - doc.getTextWidth(dateLabel) - 1.5,
    //             yOffset - 1
    //         );
    //         doc.setFont("Helvetica", "normal");
    //         const dateText = prettifyDate(service.issueDate) || "N/A";
    //         doc.setDrawColor(156, 163, 175);
    //         doc.rect(dateBoxX, yOffset - 6, dateBoxWidth, paidToBoxHeight);
    //         doc.setTextColor(...defaultTextColor);
    //         doc.text(dateText, dateBoxX + 2, yOffset - 1, {
    //             maxWidth: dateBoxWidth - 4,
    //             align: "left",
    //         });

    //         // --- Table of Particulars ---
    //         yOffset += 15;
    //         doc.autoTable({
    //             startY: yOffset,
    //             head: [["Particulars", "Taka", "P/s"]],
    //             body: [
    //                 [
    //                     service.invoice.details || "N/A",
    //                     `BDT ${service.invoice.total || "0"}`,
    //                     "",
    //                 ],
    //                 ...[...Array(5)].map(() => ["", "", ""]),
    //             ],
    //             theme: "grid",
    //             styles: {
    //                 font: "Helvetica",
    //                 fontSize: 10,
    //                 cellPadding: 2,
    //                 textColor: darkGreyTextColor,
    //                 lineColor: [107, 114, 128],
    //                 lineWidth: 0.1,
    //                 minCellHeight: 8,
    //                 valign: "middle",
    //                 halign: "left",
    //             },
    //             headStyles: {
    //                 fillColor: [229, 231, 235],
    //                 textColor: darkGreyTextColor,
    //                 fontStyle: "bold",
    //                 minCellHeight: 8,
    //             },
    //             columnStyles: {
    //                 0: { halign: "left", cellWidth: 100 },
    //                 1: { halign: "right", cellWidth: 40 },
    //                 2: { halign: "right", cellWidth: 40 },
    //             },
    //         });
    //         yOffset = doc.autoTable.previous?.finalY || yOffset + 60;

    //         // --- Total and Total Amount in Words ---
    //         yOffset += 5;
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(11);
    //         doc.setTextColor(...darkGreyTextColor);

    //         // Total Label and Amount
    //         doc.text("Total:", margin, yOffset);
    //         doc.text(
    //             `BDT ${service.invoice.total || "0"}.00`,
    //             margin + 23,
    //             yOffset
    //         );

    //         // Total Amount in Words
    //         const amountInWordsLabel = "Total amount in words:";
    //         const amountInWords = service.invoice.total
    //             ? numberToWords.toWords(service.invoice.total)
    //             : "Zero";
    //         const amountInWordsText = `${amountInWordsLabel} ${amountInWords} Taka only`;

    //         doc.setFont("Helvetica", "normal");
    //         doc.setFontSize(11);
    //         doc.setTextColor(...defaultTextColor);

    //         const maxWordsWidth =
    //             pageWidth -
    //             margin -
    //             (margin +
    //                 40 +
    //                 doc.getTextWidth(`BDT ${service.invoice.total || "0"}.00`) +
    //                 10);
    //         const splitWords = doc.splitTextToSize(
    //             amountInWordsText,
    //             maxWordsWidth
    //         );

    //         let wordsY = yOffset;
    //         if (splitWords.length > 1) {
    //             wordsY -= (splitWords.length - 1) * 3;
    //         }

    //         doc.text(
    //             splitWords,
    //             pageWidth - margin - doc.getTextWidth(splitWords[0]),
    //             wordsY
    //         );

    //         // --- Signatures ---
    //         yOffset = Math.max(
    //             yOffset + 30,
    //             doc.internal.pageSize.getHeight() - margin - 10
    //         );
    //         const signatureLineHeight = 10;
    //         const labelOffset = 7;

    //         const signatureCount = 4;
    //         const totalSignatureAreaWidth = pageWidth - 2 * margin;
    //         const spaceBetweenSignatures = 10;
    //         const effectiveSignatureWidth =
    //             (totalSignatureAreaWidth -
    //                 (signatureCount - 1) * spaceBetweenSignatures) /
    //             signatureCount;

    //         const signatureLabels = [
    //             "Received by",
    //             "Accounts",
    //             "Manager",
    //             "Approved by",
    //         ];

    //         doc.setFontSize(10);
    //         doc.setTextColor(...darkGreyTextColor);
    //         doc.setDrawColor(0, 0, 0);
    //         doc.setLineWidth(0.2);

    //         signatureLabels.forEach((label, idx) => {
    //             const currentX =
    //                 margin +
    //                 idx * (effectiveSignatureWidth + spaceBetweenSignatures);
    //             const labelWidth = doc.getTextWidth(label);
    //             const labelX =
    //                 currentX + (effectiveSignatureWidth - labelWidth) / 2;

    //             // Draw line
    //             doc.line(
    //                 currentX,
    //                 yOffset,
    //                 currentX + effectiveSignatureWidth,
    //                 yOffset
    //             );

    //             // Draw label
    //             doc.text(label, labelX, yOffset + labelOffset);
    //         });
    //     };

    //     // Function to generate the Money Receipt PDF
    //     const generateMoneyReceipt = async (doc) => {
    //         const pageWidth = doc.internal.pageSize.getWidth();
    //         const pageHeight = doc.internal.pageSize.getHeight();
    //         const margin = 20;
    //         let yOffset = margin;
    //         const defaultTextColor = [55, 65, 81];
    //         const blue800 = [0, 0, 0];
    //         const gray600 = [75, 85, 99];
    //         const gray300 = [209, 213, 219];
    //         const gray400 = [156, 163, 175];
    //         const black = [0, 0, 0];

    //         // --- Header Section ---
    //         const logoBase64 =
    //             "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";
    //         try {
    //             doc.addImage(logoBase64, "PNG", margin, yOffset - 10, 40, 0);
    //             yOffset += 10;
    //         } catch (error) {
    //             console.error("Error adding logo image:", error);
    //             doc.setFont("Helvetica", "bold");
    //             doc.setFontSize(14);
    //             doc.setTextColor(...blue800);
    //             doc.text("NAVIGATOR TOURISM", margin, yOffset);
    //             yOffset += 5;
    //         }

    //         const titleText = "MONEY RECEIPT";
    //         const titleWidth = doc.getTextWidth(titleText);
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(12);
    //         doc.setTextColor(...black);
    //         doc.text(titleText, (pageWidth - titleWidth) / 2, margin);

    //         doc.setFont("Helvetica", "normal");
    //         doc.setFontSize(8);
    //         doc.setTextColor(...gray600);
    //         const contactLines = [
    //             "Phone: +88 01933989333, +88 02 226600275",
    //             "Website: www.navigatortourism.com",
    //             "Email: accounts@navigatortourism.com",
    //             "Email: info@navigatortourism.com",
    //             "1/3 Eskaton Garden, Ramna, Dhaka-1000",
    //         ];
    //         const contactX = pageWidth - margin;
    //         let tempContactY = margin - 5;
    //         contactLines.forEach((line) => {
    //             const lineWidth = doc.getTextWidth(line);
    //             doc.text(line, contactX - lineWidth, tempContactY);
    //             tempContactY += 3;
    //         });

    //         yOffset = Math.max(yOffset + 5, tempContactY + 0);
    //         doc.setDrawColor(...gray300);
    //         doc.setLineWidth(0.5);
    //         doc.line(margin, yOffset, pageWidth - margin, yOffset);

    //         // --- Receipt Details Section ---
    //         let leftColYOffset = yOffset + 12;
    //         doc.setFontSize(10);
    //         doc.setTextColor(...defaultTextColor);

    //         doc.setFont("Helvetica", "bold");
    //         doc.text("Invoice No.:", margin, leftColYOffset);
    //         doc.setFont("Helvetica", "normal");
    //         doc.setFontSize(12);
    //         doc.setTextColor(...black);
    //         const slNoText = `${service.invoice?.invoice_no || "N/A"}`;
    //         doc.text(
    //             slNoText,
    //             margin + doc.getTextWidth("Invoice No.:") + 5,
    //             leftColYOffset
    //         );
    //         doc.setDrawColor(...gray400);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             margin + doc.getTextWidth("Invoice No.:") + 5,
    //             leftColYOffset + 2,
    //             margin +
    //                 doc.getTextWidth("Invoice No.:") +
    //                 5 +
    //                 doc.getTextWidth(slNoText),
    //             leftColYOffset + 2
    //         );
    //         doc.setLineDash();

    //         leftColYOffset += 8;
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(10);
    //         doc.text("Received From:", margin, leftColYOffset);
    //         doc.setFont("Helvetica", "normal");
    //         const receivedFromText = service.invoice?.name || "N/A";
    //         const maxTextWidth =
    //             pageWidth / 2 -
    //             margin -
    //             doc.getTextWidth("Received From:") -
    //             10;
    //         const splitReceivedFrom = doc.splitTextToSize(
    //             receivedFromText,
    //             maxTextWidth
    //         );
    //         doc.text(
    //             splitReceivedFrom,
    //             margin + doc.getTextWidth("Received From:") + 5,
    //             leftColYOffset
    //         );
    //         doc.setDrawColor(...gray400);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             margin + doc.getTextWidth("Received From:") + 5,
    //             leftColYOffset + 2,
    //             margin +
    //                 doc.getTextWidth("Received From:") +
    //                 5 +
    //                 doc.getTextWidth(splitReceivedFrom[0]),
    //             leftColYOffset + 2
    //         );
    //         doc.setLineDash();
    //         leftColYOffset += 4 * splitReceivedFrom.length;

    //         leftColYOffset += 4;
    //         doc.setFont("Helvetica", "bold");
    //         doc.text("Purpose:", margin, leftColYOffset);
    //         doc.setFont("Helvetica", "normal");
    //         const purposeText = `${service.invoice?.details || "N/A"}`;
    //         const splitPurpose = doc.splitTextToSize(purposeText, maxTextWidth);
    //         doc.text(
    //             splitPurpose,
    //             margin + doc.getTextWidth("Purpose:") + 5,
    //             leftColYOffset
    //         );
    //         doc.setDrawColor(...gray400);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             margin + doc.getTextWidth("Purpose:") + 5,
    //             leftColYOffset + 2,
    //             margin +
    //                 doc.getTextWidth("Purpose:") +
    //                 5 +
    //                 doc.getTextWidth(splitPurpose[0]),
    //             leftColYOffset + 2
    //         );
    //         doc.setLineDash();
    //         leftColYOffset += 4 * splitPurpose.length;

    //         let rightColYOffset = yOffset + 12;
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(10);
    //         const dateTextRight = prettifyDate(service.issueDate) || "N/A";
    //         const dateValueX =
    //             pageWidth - margin - doc.getTextWidth(dateTextRight);
    //         const dateLabelX = dateValueX - doc.getTextWidth("Date:") - 10;
    //         doc.text("Date:", dateLabelX, rightColYOffset);
    //         doc.setFont("Helvetica", "normal");
    //         doc.text(dateTextRight, dateValueX, rightColYOffset);
    //         doc.setDrawColor(...gray400);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             dateValueX,
    //             rightColYOffset + 2,
    //             pageWidth - margin,
    //             rightColYOffset + 2
    //         );
    //         doc.setLineDash();

    //         rightColYOffset += 8;
    //         const serviceTypeText = `${service.invoice?.service_type || "N/A"}`;
    //         const serviceTypeValueX =
    //             pageWidth - margin - doc.getTextWidth(serviceTypeText);
    //         const serviceTypeLabelX =
    //             serviceTypeValueX - doc.getTextWidth("Type:") - 10;
    //         doc.setFont("Helvetica", "bold");
    //         doc.text("Type:", serviceTypeLabelX, rightColYOffset);
    //         doc.setFont("Helvetica", "normal");
    //         doc.text(serviceTypeText, serviceTypeValueX, rightColYOffset);
    //         doc.setDrawColor(...gray400);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             serviceTypeValueX,
    //             rightColYOffset + 2,
    //             pageWidth - margin,
    //             rightColYOffset + 2
    //         );
    //         doc.setLineDash();

    //         yOffset = Math.max(leftColYOffset + 12, rightColYOffset + 12);
    //         doc.setFontSize(10);
    //         doc.setTextColor(...defaultTextColor);

    //         doc.setFont("Helvetica", "bold");
    //         doc.text("Method:", margin, yOffset);
    //         doc.setFont("Helvetica", "normal");
    //         const paymentMethodText = service.invoice?.payment_method || "N/A";
    //         doc.text(
    //             paymentMethodText,
    //             margin + doc.getTextWidth("Method:") + 5,
    //             yOffset
    //         );
    //         doc.setDrawColor(...gray400);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             margin + doc.getTextWidth("Method:") + 5,
    //             yOffset + 2,
    //             margin +
    //                 doc.getTextWidth("Method:") +
    //                 5 +
    //                 doc.getTextWidth(paymentMethodText),
    //             yOffset + 2
    //         );
    //         doc.setLineDash();

    //         const refX = margin + 70;
    //         doc.setFont("Helvetica", "bold");
    //         doc.text("Reference:", refX, yOffset);
    //         doc.setFont("Helvetica", "normal");
    //         const refText = service.invoice?.transaction_id || "N/A";
    //         doc.text(
    //             refText,
    //             refX + doc.getTextWidth("Reference:") + 5,
    //             yOffset
    //         );
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             refX + doc.getTextWidth("Reference:") + 5,
    //             yOffset + 2,
    //             refX +
    //                 doc.getTextWidth("Reference:") +
    //                 5 +
    //                 doc.getTextWidth(refText),
    //             yOffset + 2
    //         );
    //         doc.setLineDash();

    //         const bankX = refX + 60;
    //         doc.setFont("Helvetica", "bold");
    //         doc.text("Bank:", bankX, yOffset);
    //         doc.setFont("Helvetica", "normal");
    //         const bankText = service.invoice?.method_name || "N/A";
    //         doc.text(bankText, bankX + doc.getTextWidth("Bank:") + 5, yOffset);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             bankX + doc.getTextWidth("Bank:") + 5,
    //             yOffset + 2,
    //             bankX +
    //                 doc.getTextWidth("Bank:") +
    //                 5 +
    //                 doc.getTextWidth(bankText),
    //             yOffset + 2
    //         );
    //         doc.setLineDash();

    //         yOffset += 6;
    //         doc.setDrawColor(...gray300);
    //         doc.setLineWidth(0.2);
    //         doc.line(margin, yOffset, pageWidth - margin, yOffset);

    //         yOffset += 10;
    //         const colWidth = (pageWidth - 2 * margin - 10) / 2;

    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(10);
    //         doc.setTextColor(...defaultTextColor);
    //         doc.text("Amount", margin, yOffset);

    //         let currentAmountY = yOffset + 8;
    //         const totalText = `Total: BDT ${service.invoice?.total || "0"}`;
    //         const paidText = `Paid: BDT ${service.invoice?.paid || "0"}`;
    //         const dueText = `Due: BDT ${service.invoice?.due || "0"}`;
    //         const amountWidth = Math.max(
    //             doc.getTextWidth(totalText),
    //             doc.getTextWidth(paidText),
    //             doc.getTextWidth(dueText)
    //         );
    //         const amountX = margin + (colWidth - amountWidth) / 2;
    //         doc.setDrawColor(...black);
    //         doc.setLineWidth(0.5);
    //         doc.roundedRect(margin, currentAmountY - 5, colWidth, 24, 3, 3);
    //         doc.setFontSize(10);
    //         doc.text(totalText, amountX, currentAmountY);
    //         doc.text(paidText, amountX, currentAmountY + 6);
    //         doc.text(dueText, amountX, currentAmountY + 12);

    //         let currentWordsY = yOffset + 8;
    //         doc.setFontSize(10);
    //         doc.text("Amount (In Words)", margin + colWidth + 10, yOffset);

    //         const isZero =
    //             parseFloat(service.invoice?.total || 0) === 0 &&
    //             parseFloat(service.invoice?.paid || 0) === 0 &&
    //             parseFloat(service.invoice?.due || 0) === 0;
    //         const maxWordsWidth = colWidth - 10;
    //         let wordsLines = [];
    //         let lineHeight = 4;
    //         if (isZero) {
    //             wordsLines = doc.splitTextToSize(
    //                 "Zero Taka Only",
    //                 maxWordsWidth
    //             );
    //         } else {
    //             const totalWords =
    //                 parseFloat(service.invoice?.total || 0) === 0
    //                     ? "Zero Taka Only"
    //                     : numberToWords.toWords(service.invoice?.total || 0);
    //             const paidWords =
    //                 parseFloat(service.invoice?.paid || 0) === 0
    //                     ? "Zero Taka Only"
    //                     : numberToWords.toWords(service.invoice?.paid || 0);
    //             const dueWords =
    //                 parseFloat(service.invoice?.due || 0) === 0
    //                     ? "Zero Taka Only"
    //                     : numberToWords.toWords(service.invoice?.due || 0);
    //             const totalLine = `Total: ${totalWords} Taka`;
    //             const paidLine = `Paid: ${paidWords} Taka`;
    //             const dueLine = `Due: ${dueWords} Taka`;
    //             wordsLines = [
    //                 ...doc.splitTextToSize(totalLine, maxWordsWidth),
    //                 ...doc.splitTextToSize(paidLine, maxWordsWidth),
    //                 ...doc.splitTextToSize(dueLine, maxWordsWidth),
    //             ];
    //         }
    //         const wordsBoxHeight = wordsLines.length * lineHeight + 10;
    //         const wordsX = margin + colWidth + 15;
    //         doc.setDrawColor(...black);
    //         doc.setLineWidth(0.5);
    //         doc.roundedRect(
    //             margin + colWidth + 10,
    //             currentWordsY - 5,
    //             colWidth,
    //             wordsBoxHeight,
    //             3,
    //             3
    //         );
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(7);
    //         wordsLines.forEach((line, index) => {
    //             doc.text(line, wordsX, currentWordsY + 3 + index * lineHeight);
    //         });

    //         yOffset = Math.max(
    //             currentAmountY + 20,
    //             currentWordsY + wordsBoxHeight + 8,
    //             pageHeight - margin - 15
    //         );
    //         doc.setDrawColor(...gray300);
    //         doc.setLineWidth(0.5);
    //         doc.line(margin, yOffset, pageWidth - margin, yOffset);

    //         doc.setFontSize(8);
    //         doc.setTextColor(...defaultTextColor);
    //         const receivedText = "RECEIVED BY";
    //         const receivedWidth = doc.getTextWidth(receivedText);
    //         doc.text(
    //             receivedText,
    //             pageWidth - margin - receivedWidth,
    //             yOffset + 5
    //         );

    //         // --- QR Code Section ---
    //         console.log("Page Height:", pageHeight);
    //         console.log("yOffset before QR code:", yOffset);
    //         const qrLink =
    //             service.invoice?.qrLink ||
    //             "https://www.npmjs.com/package/qrcode.react";
    //         console.log("QR Code Link:", qrLink);
    //         try {
    //             const qrBase64 = await QRCode.toDataURL(qrLink, {
    //                 width: 100,
    //                 margin: 1,
    //             });
    //             console.log(
    //                 "QR Code generated successfully:",
    //                 qrBase64.substring(0, 50)
    //             );
    //             const qrX = margin;
    //             const qrY = pageHeight - margin - 25;
    //             console.log("QR Code Position:", { qrX, qrY });
    //             doc.addImage(qrBase64, "PNG", qrX, qrY, 25, 25);
    //         } catch (error) {
    //             console.error("QR Code generation failed:", error);
    //             doc.setFont("Helvetica", "normal");
    //             doc.setFontSize(8);
    //             doc.setTextColor(...defaultTextColor);
    //             doc.text(
    //                 "QR Code Unavailable",
    //                 margin,
    //                 pageHeight - margin - 10
    //             );
    //         }
    //     };

    //     if (used_for === "AGENT") {
    //         createAndDownloadPDF(
    //             "Money Receipt",
    //             `money_receipt_${service.invoice.invoice_no || "N/A"}.pdf`,
    //             generateMoneyReceipt
    //         );
    //     } else if (used_for === "USER") {
    //         createAndDownloadPDF(
    //             "Debit Voucher",
    //             `debit_voucher_${service.invoice.invoice_no || "N/A"}.pdf`,
    //             generateDebitVoucher
    //         );
    //     }
    // };

    // const generate_invoice = async (event, service, used_for) => {
    //     event.preventDefault();
    //     if (!service?.invoice) {
    //         console.warn(
    //             "service.invoice is null or undefined, using default values",
    //             service
    //         );
    //         service.invoice = {}; // Provide a default empty invoice
    //     }
    //     console.log("invoice", service.invoice);
    //     console.log("invoice", service.invoice?.invoice_no || "N/A");

    //     // Helper function to create and download a PDF
    //     const createAndDownloadPDF = async (
    //         title,
    //         filename,
    //         contentGenerator
    //     ) => {
    //         const doc = new jsPDF();
    //         await contentGenerator(doc);
    //         doc.save(filename);
    //     };

    //     // Function to generate the Debit Voucher PDF
    //     const generateDebitVoucher = (doc) => {
    //         const pageWidth = doc.internal.pageSize.getWidth();
    //         const margin = 20; // ~p-6 (24px ~ 6mm)
    //         let yOffset = margin; // Starting point for top alignment
    //         const defaultTextColor = [31, 41, 55]; // text-gray-800 for main text
    //         const greyTextColor = [75, 85, 99]; // text-gray-600 for contact info
    //         const darkGreyTextColor = [55, 65, 81]; // text-gray-700 for labels

    //         // --- Header Section ---
    //         // Company Logo (Left)
    //         const logoBase64 =
    //             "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"; // Placeholder for base64 logo
    //         try {
    //             doc.addImage(logoBase64, "PNG", margin, yOffset - 10, 40, 0); // 40mm wide (smaller), auto height
    //             yOffset += 10; // Adjust yOffset based on smaller logo height
    //         } catch (error) {
    //             console.error("Error adding logo image:", error);
    //             // Fallback text if logo fails
    //             doc.setFont("Helvetica", "bold");
    //             doc.setFontSize(12);
    //             doc.setTextColor(...defaultTextColor);
    //             doc.text("Company Logo", margin, yOffset);
    //             yOffset += 5;
    //         }

    //         // Title (Center, aligned with logo top)
    //         const titleText = "Debit Voucher";
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(10);
    //         const titleWidth = doc.getTextWidth(titleText);
    //         const titlePadding = 5;
    //         const titleHeight = 8;
    //         const titleX = (pageWidth - titleWidth) / 2;
    //         doc.setFillColor(0, 0, 0); // bg-black
    //         doc.roundedRect(
    //             titleX - titlePadding,
    //             margin - titleHeight / 2 - 1, // Align with logo top
    //             titleWidth + 2 * titlePadding,
    //             titleHeight,
    //             4,
    //             4,
    //             "F"
    //         );
    //         doc.setTextColor(255, 255, 255); // text-white
    //         doc.text(titleText, titleX, margin + 0.4); // Align with logo top

    //         // Contact Info (Right, aligned with logo top)
    //         doc.setFont("Helvetica", "normal");
    //         doc.setFontSize(9);
    //         doc.setTextColor(...greyTextColor);
    //         const contactLines = [
    //             "Phone: +8801950-011102, +8802226600279",
    //             "Website: navigatortourism.com",
    //             "Email: info@navigatortourism.com",
    //             "Bashati Avenue, Plot: 10, Flat: C3 Road:53,",
    //             "Gulshan North Ave, Dhaka-1212"
    //         ];
    //         const contactX = pageWidth - margin;
    //         let tempContactY = margin - 5; // Start at top, aligned with logo
    //         contactLines.forEach((line) => {
    //             const line_width = doc.getTextWidth(line);
    //             doc.text(line, contactX - line_width, tempContactY);
    //             tempContactY += 4.5;
    //         });

    //         // --- Invoice No, Paid To, and Date Section ---
    //         yOffset = Math.max(yOffset, tempContactY + 5);

    //         doc.setFontSize(11);
    //         doc.setFont("Helvetica", "bold");
    //         doc.setTextColor(...darkGreyTextColor);

    //         // Invoice No.
    //         const invoiceNoLabel = "Invoice No:";
    //         doc.text(invoiceNoLabel, margin, yOffset - 1);
    //         const invoiceNoText = service.invoice?.invoice_no || "N/A";
    //         const invoiceNoBoxX = margin + doc.getTextWidth(invoiceNoLabel) + 5;
    //         const invoiceNoBoxWidth = 50;
    //         const invoiceNoBoxHeight = 8;
    //         doc.setDrawColor(156, 163, 175);
    //         doc.rect(
    //             invoiceNoBoxX,
    //             yOffset - 6,
    //             invoiceNoBoxWidth,
    //             invoiceNoBoxHeight
    //         );
    //         doc.setFont("Helvetica", "normal");
    //         doc.setTextColor(...defaultTextColor);
    //         doc.text(invoiceNoText, invoiceNoBoxX + 2, yOffset - 1, {
    //             maxWidth: invoiceNoBoxWidth - 4,
    //             align: "left",
    //         });

    //         yOffset += 10;

    //         // Paid To
    //         const paidToLabel = "Paid To:";
    //         doc.setFont("Helvetica", "bold");
    //         doc.text(paidToLabel, margin, yOffset - 1);
    //         const paidToText = "Accounts Team";
    //         const paidToBoxX = margin + doc.getTextWidth(paidToLabel) + 5;
    //         const paidToBoxWidth = 50;
    //         const paidToBoxHeight = 8;
    //         doc.setDrawColor(156, 163, 175);
    //         doc.rect(paidToBoxX, yOffset - 6, paidToBoxWidth, paidToBoxHeight);
    //         doc.setFont("Helvetica", "normal");
    //         doc.setFontSize(11);
    //         doc.setTextColor(...defaultTextColor);
    //         doc.text(paidToText, paidToBoxX + 2, yOffset - 1, {
    //             maxWidth: paidToBoxWidth - 4,
    //             align: "left",
    //         });
    //         doc.setFont("Helvetica", "normal");

    //         // Date
    //         const dateLabel = "Date:";
    //         const dateBoxX = pageWidth - margin - 60;
    //         const dateBoxWidth = 50;
    //         doc.setFont("Helvetica", "bold");
    //         doc.setTextColor(...darkGreyTextColor);
    //         doc.text(
    //             dateLabel,
    //             dateBoxX - doc.getTextWidth(dateLabel) - 1.5,
    //             yOffset - 1
    //         );
    //         doc.setFont("Helvetica", "normal");
    //         const dateText = prettifyDate(service.issueDate) || "N/A";
    //         doc.setDrawColor(156, 163, 175);
    //         doc.rect(dateBoxX, yOffset - 6, dateBoxWidth, paidToBoxHeight);
    //         doc.setTextColor(...defaultTextColor);
    //         doc.text(dateText, dateBoxX + 2, yOffset - 1, {
    //             maxWidth: dateBoxWidth - 4,
    //             align: "left",
    //         });

    //         // --- Table of Particulars ---
    //         yOffset += 15;
    //         doc.autoTable({
    //             startY: yOffset,
    //             head: [["Particulars", "Taka", "P/s"]],
    //             body: [
    //                 [
    //                     service.invoice.details || "N/A",
    //                     `BDT ${service.invoice.total || "0"}`,
    //                     "",
    //                 ],
    //                 ...[...Array(5)].map(() => ["", "", ""]),
    //             ],
    //             theme: "grid",
    //             styles: {
    //                 font: "Helvetica",
    //                 fontSize: 10,
    //                 cellPadding: 2,
    //                 textColor: darkGreyTextColor,
    //                 lineColor: [107, 114, 128],
    //                 lineWidth: 0.1,
    //                 minCellHeight: 8,
    //                 valign: "middle",
    //                 halign: "left",
    //             },
    //             headStyles: {
    //                 fillColor: [229, 231, 235],
    //                 textColor: darkGreyTextColor,
    //                 fontStyle: "bold",
    //                 minCellHeight: 8,
    //             },
    //             columnStyles: {
    //                 0: { halign: "left", cellWidth: 100 },
    //                 1: { halign: "right", cellWidth: 40 },
    //                 2: { halign: "right", cellWidth: 40 },
    //             },
    //         });
    //         yOffset = doc.autoTable.previous?.finalY || yOffset + 60;

    //         // --- Total and Total Amount in Words ---
    //         yOffset += 5;
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(11);
    //         doc.setTextColor(...darkGreyTextColor);

    //         // Total Label and Amount
    //         doc.text("Total:", margin, yOffset);
    //         doc.text(
    //             `BDT ${service.invoice.total || "0"}.00`,
    //             margin + 23,
    //             yOffset
    //         );

    //         // Total Amount in Words
    //         const amountInWordsLabel = "Total amount in words:";
    //         const amountInWords = service.invoice.total
    //             ? numberToWords.toWords(service.invoice.total)
    //             : "Zero";
    //         const amountInWordsText = `${amountInWordsLabel} ${amountInWords} Taka only`;

    //         doc.setFont("Helvetica", "normal");
    //         doc.setFontSize(11);
    //         doc.setTextColor(...defaultTextColor);

    //         const maxWordsWidth =
    //             pageWidth -
    //             margin -
    //             (margin +
    //                 40 +
    //                 doc.getTextWidth(`BDT ${service.invoice.total || "0"}.00`) +
    //                 10);
    //         const splitWords = doc.splitTextToSize(
    //             amountInWordsText,
    //             maxWordsWidth
    //         );

    //         let wordsY = yOffset;
    //         if (splitWords.length > 1) {
    //             wordsY -= (splitWords.length - 1) * 3;
    //         }

    //         doc.text(
    //             splitWords,
    //             pageWidth - margin - doc.getTextWidth(splitWords[0]),
    //             wordsY
    //         );

    //         // --- Signatures ---
    //         yOffset = Math.max(
    //             yOffset + 30,
    //             doc.internal.pageSize.getHeight() - margin - 10
    //         );
    //         const signatureLineHeight = 10;
    //         const labelOffset = 7;

    //         const signatureCount = 4;
    //         const totalSignatureAreaWidth = pageWidth - 2 * margin;
    //         const spaceBetweenSignatures = 10;
    //         const effectiveSignatureWidth =
    //             (totalSignatureAreaWidth -
    //                 (signatureCount - 1) * spaceBetweenSignatures) /
    //             signatureCount;

    //         const signatureLabels = [
    //             "Received by",
    //             "Accounts",
    //             "Manager",
    //             "Approved by",
    //         ];

    //         doc.setFontSize(10);
    //         doc.setTextColor(...darkGreyTextColor);
    //         doc.setDrawColor(0, 0, 0);
    //         doc.setLineWidth(0.2);

    //         signatureLabels.forEach((label, idx) => {
    //             const currentX =
    //                 margin +
    //                 idx * (effectiveSignatureWidth + spaceBetweenSignatures);
    //             const labelWidth = doc.getTextWidth(label);
    //             const labelX =
    //                 currentX + (effectiveSignatureWidth - labelWidth) / 2;

    //             // Draw line
    //             doc.line(
    //                 currentX,
    //                 yOffset,
    //                 currentX + effectiveSignatureWidth,
    //                 yOffset
    //             );

    //             // Draw label
    //             doc.text(label, labelX, yOffset + labelOffset);
    //         });
    //     };

    //     // Function to generate the Money Receipt PDF
    //     // const generateMoneyReceipt = async (doc) => {
    //     //     const pageWidth = doc.internal.pageSize.getWidth();
    //     //     const pageHeight = doc.internal.pageSize.getHeight();
    //     //     const margin = 20;
    //     //     let yOffset = margin;
    //     //     const defaultTextColor = [55, 65, 81];
    //     //     const blue800 = [0, 0, 0];
    //     //     const gray600 = [75, 85, 99];
    //     //     const gray300 = [209, 213, 219];
    //     //     const gray400 = [156, 163, 175];
    //     //     const black = [0, 0, 0];

    //     //     // --- Header Section ---
    //     //     const logoBase64 =
    //     //         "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"; // Placeholder for base64 logo
    //     //     try {
    //     //         doc.addImage(logoBase64, "PNG", margin, yOffset - 10, 40, 0);
    //     //         yOffset += 10;
    //     //     } catch (error) {
    //     //         console.error("Error adding logo image:", error);
    //     //         doc.setFont("Helvetica", "bold");
    //     //         doc.setFontSize(14);
    //     //         doc.setTextColor(...blue800);
    //     //         doc.text("NAVIGATOR TOURISM", margin, yOffset);
    //     //         yOffset += 5;
    //     //     }

    //     //     const titleText = "MONEY RECEIPT";
    //     //     const titleWidth = doc.getTextWidth(titleText);
    //     //     doc.setFont("Helvetica", "bold");
    //     //     doc.setFontSize(12);
    //     //     doc.setTextColor(...black);
    //     //     doc.text(titleText, (pageWidth - titleWidth) / 2, margin);

    //     //     doc.setFont("Helvetica", "normal");
    //     //     doc.setFontSize(8);
    //     //     doc.setTextColor(...gray600);
    //     //     const contactLines = [
    //     //         "Phone: +88 01933989333, +88 02 226600275",
    //     //         "Website: www.navigatortourism.com",
    //     //         "Email: accounts@navigatortourism.com",
    //     //         "Email: info@navigatortourism.com",
    //     //         "1/3 Eskaton Garden, Ramna, Dhaka-1000",
    //     //     ];
    //     //     const contactX = pageWidth - margin;
    //     //     let tempContactY = margin - 5;
    //     //     contactLines.forEach((line) => {
    //     //         const lineWidth = doc.getTextWidth(line);
    //     //         doc.text(line, contactX - lineWidth, tempContactY);
    //     //         tempContactY += 3;
    //     //     });

    //     //     yOffset = Math.max(yOffset + 5, tempContactY + 0);
    //     //     doc.setDrawColor(...gray300);
    //     //     doc.setLineWidth(0.5);
    //     //     doc.line(margin, yOffset, pageWidth - margin, yOffset);

    //     //     // --- Receipt Details Section ---
    //     //     let leftColYOffset = yOffset + 12;
    //     //     doc.setFontSize(10);
    //     //     doc.setTextColor(...defaultTextColor);

    //     //     doc.setFont("Helvetica", "bold");
    //     //     doc.text("Invoice No.:", margin, leftColYOffset);
    //     //     doc.setFont("Helvetica", "normal");
    //     //     doc.setFontSize(12);
    //     //     doc.setTextColor(...black);
    //     //     const slNoText = `${service.invoice?.invoice_no || "N/A"}`;
    //     //     doc.text(
    //     //         slNoText,
    //     //         margin + doc.getTextWidth("Invoice No.:") + 5,
    //     //         leftColYOffset
    //     //     );
    //     //     doc.setDrawColor(...gray400);
    //     //     doc.setLineDash([1, 1]);
    //     //     doc.line(
    //     //         margin + doc.getTextWidth("Invoice No.:") + 5,
    //     //         leftColYOffset + 2,
    //     //         margin +
    //     //             doc.getTextWidth("Invoice No.:") +
    //     //             5 +
    //     //             doc.getTextWidth(slNoText),
    //     //         leftColYOffset + 2
    //     //     );
    //     //     doc.setLineDash();

    //     //     leftColYOffset += 8;
    //     //     doc.setFont("Helvetica", "bold");
    //     //     doc.setFontSize(10);
    //     //     doc.text("Received From:", margin, leftColYOffset);
    //     //     doc.setFont("Helvetica", "normal");
    //     //     const receivedFromText = service.invoice?.name || "N/A";
    //     //     const maxTextWidth =
    //     //         pageWidth / 2 -
    //     //         margin -
    //     //         doc.getTextWidth("Received From:") -
    //     //         10;
    //     //     const splitReceivedFrom = doc.splitTextToSize(
    //     //         receivedFromText,
    //     //         maxTextWidth
    //     //     );
    //     //     doc.text(
    //     //         splitReceivedFrom,
    //     //         margin + doc.getTextWidth("Received From:") + 5,
    //     //         leftColYOffset
    //     //     );
    //     //     doc.setDrawColor(...gray400);
    //     //     doc.setLineDash([1, 1]);
    //     //     doc.line(
    //     //         margin + doc.getTextWidth("Received From:") + 5,
    //     //         leftColYOffset + 2,
    //     //         margin +
    //     //             doc.getTextWidth("Received From:") +
    //     //             5 +
    //     //             doc.getTextWidth(splitReceivedFrom[0]),
    //     //         leftColYOffset + 2
    //     //     );
    //     //     doc.setLineDash();
    //     //     leftColYOffset += 4 * splitReceivedFrom.length;

    //     //     leftColYOffset += 4;
    //     //     doc.setFont("Helvetica", "bold");
    //     //     doc.text("Purpose:", margin, leftColYOffset);
    //     //     doc.setFont("Helvetica", "normal");
    //     //     const purposeText = `${service.invoice?.details || "N/A"}`;
    //     //     const splitPurpose = doc.splitTextToSize(purposeText, maxTextWidth);
    //     //     doc.text(
    //     //         splitPurpose,
    //     //         margin + doc.getTextWidth("Purpose:") + 5,
    //     //         leftColYOffset
    //     //     );
    //     //     doc.setDrawColor(...gray400);
    //     //     doc.setLineDash([1, 1]);
    //     //     doc.line(
    //     //         margin + doc.getTextWidth("Purpose:") + 5,
    //     //         leftColYOffset + 2,
    //     //         margin +
    //     //             doc.getTextWidth("Purpose:") +
    //     //             5 +
    //     //             doc.getTextWidth(splitPurpose[0]),
    //     //         leftColYOffset + 2
    //     //     );
    //     //     doc.setLineDash();
    //     //     leftColYOffset += 4 * splitPurpose.length;

    //     //     let rightColYOffset = yOffset + 12;
    //     //     doc.setFont("Helvetica", "bold");
    //     //     doc.setFontSize(10);
    //     //     const dateTextRight = prettifyDate(service.issueDate) || "N/A";
    //     //     const dateValueX =
    //     //         pageWidth - margin - doc.getTextWidth(dateTextRight);
    //     //     const dateLabelX = dateValueX - doc.getTextWidth("Date:") - 10;
    //     //     doc.text("Date:", dateLabelX, rightColYOffset);
    //     //     doc.setFont("Helvetica", "normal");
    //     //     doc.text(dateTextRight, dateValueX, rightColYOffset);
    //     //     doc.setDrawColor(...gray400);
    //     //     doc.setLineDash([1, 1]);
    //     //     doc.line(
    //     //         dateValueX,
    //     //         rightColYOffset + 2,
    //     //         pageWidth - margin,
    //     //         rightColYOffset + 2
    //     //     );
    //     //     doc.setLineDash();

    //     //     rightColYOffset += 8;
    //     //     const serviceTypeText = `${service.invoice?.service_type || "N/A"}`;
    //     //     const serviceTypeValueX =
    //     //         pageWidth - margin - doc.getTextWidth(serviceTypeText);
    //     //     const serviceTypeLabelX =
    //     //         serviceTypeValueX - doc.getTextWidth("Type:") - 10;
    //     //     doc.setFont("Helvetica", "bold");
    //     //     doc.text("Type:", serviceTypeLabelX, rightColYOffset);
    //     //     doc.setFont("Helvetica", "normal");
    //     //     doc.text(serviceTypeText, serviceTypeValueX, rightColYOffset);
    //     //     doc.setDrawColor(...gray400);
    //     //     doc.setLineDash([1, 1]);
    //     //     doc.line(
    //     //         dateValueX,
    //     //         rightColYOffset + 2,
    //     //         pageWidth - margin,
    //     //         rightColYOffset + 2
    //     //     );
    //     //     doc.setLineDash();

    //     //     yOffset = Math.max(leftColYOffset + 12, rightColYOffset + 12);
    //     //     doc.setFontSize(10);
    //     //     doc.setTextColor(...defaultTextColor);

    //     //     doc.setFont("Helvetica", "bold");
    //     //     doc.text("Method:", margin, yOffset);
    //     //     doc.setFont("Helvetica", "normal");
    //     //     const paymentMethodText = service.invoice?.payment_method || "N/A";
    //     //     doc.text(
    //     //         paymentMethodText,
    //     //         margin + doc.getTextWidth("Method:") + 5,
    //     //         yOffset
    //     //     );
    //     //     doc.setDrawColor(...gray400);
    //     //     doc.setLineDash([1, 1]);
    //     //     doc.line(
    //     //         margin + doc.getTextWidth("Method:") + 5,
    //     //         yOffset + 2,
    //     //         margin +
    //     //             doc.getTextWidth("Method:") +
    //     //             5 +
    //     //             doc.getTextWidth(paymentMethodText),
    //     //         yOffset + 2
    //     //     );
    //     //     doc.setLineDash();

    //     //     const refX = margin + 70;
    //     //     doc.setFont("Helvetica", "bold");
    //     //     doc.text("Reference:", refX, yOffset);
    //     //     doc.setFont("Helvetica", "normal");
    //     //     const refText = service.invoice?.transaction_id || "N/A";
    //     //     doc.text(
    //     //         refText,
    //     //         refX + doc.getTextWidth("Reference:") + 5,
    //     //         yOffset
    //     //     );
    //     //     doc.setLineDash([1, 1]);
    //     //     doc.line(
    //     //         refX + doc.getTextWidth("Reference:") + 5,
    //     //         yOffset + 2,
    //     //         refX +
    //     //             doc.getTextWidth("Reference:") +
    //     //             5 +
    //     //             doc.getTextWidth(refText),
    //     //         yOffset + 2
    //     //     );
    //     //     doc.setLineDash();

    //     //     const bankX = refX + 60;
    //     //     doc.setFont("Helvetica", "bold");
    //     //     doc.text("Bank:", bankX, yOffset);
    //     //     doc.setFont("Helvetica", "normal");
    //     //     const bankText = service.invoice?.method_name || "N/A";
    //     //     doc.text(bankText, bankX + doc.getTextWidth("Bank:") + 5, yOffset);
    //     //     doc.setLineDash([1, 1]);
    //     //     doc.line(
    //     //         bankX + doc.getTextWidth("Bank:") + 5,
    //     //         yOffset + 2,
    //     //         bankX +
    //     //             doc.getTextWidth("Bank:") +
    //     //             5 +
    //     //             doc.getTextWidth(bankText),
    //     //         yOffset + 2
    //     //     );
    //     //     doc.setLineDash();

    //     //     yOffset += 6;
    //     //     doc.setDrawColor(...gray300);
    //     //     doc.setLineWidth(0.2);
    //     //     doc.line(margin, yOffset, pageWidth - margin, yOffset);

    //     //     yOffset += 10;
    //     //     const colWidth = (pageWidth - 2 * margin - 10) / 2;

    //     //     doc.setFont("Helvetica", "bold");
    //     //     doc.setFontSize(10);
    //     //     doc.setTextColor(...defaultTextColor);
    //     //     doc.text("Amount", margin, yOffset);

    //     //     let currentAmountY = yOffset + 8;
    //     //     const totalText = `Total: BDT ${service.invoice?.total || "0"}`;
    //     //     const paidText = `Paid: BDT ${service.invoice?.paid || "0"}`;
    //     //     const dueText = `Due: BDT ${service.invoice?.due || "0"}`;
    //     //     const amountWidth = Math.max(
    //     //         doc.getTextWidth(totalText),
    //     //         doc.getTextWidth(paidText),
    //     //         doc.getTextWidth(dueText)
    //     //     );
    //     //     const amountX = margin + (colWidth - amountWidth) / 2;
    //     //     doc.setDrawColor(...black);
    //     //     doc.setLineWidth(0.5);
    //     //     doc.roundedRect(margin, currentAmountY - 5, colWidth, 24, 3, 3);
    //     //     doc.setFontSize(10);
    //     //     doc.text(totalText, amountX, currentAmountY);
    //     //     doc.text(paidText, amountX, currentAmountY + 6);
    //     //     doc.text(dueText, amountX, currentAmountY + 12);

    //     //     let currentWordsY = yOffset + 8;
    //     //     doc.setFontSize(10);
    //     //     doc.text("Amount (In Words)", margin + colWidth + 10, yOffset);

    //     //     const isZero =
    //     //         parseFloat(service.invoice?.total || 0) === 0 &&
    //     //         parseFloat(service.invoice?.paid || 0) === 0 &&
    //     //         parseFloat(service.invoice?.due || 0) === 0;
    //     //     const maxWordsWidth = colWidth - 10;
    //     //     let wordsLines = [];
    //     //     let lineHeight = 4;
    //     //     if (isZero) {
    //     //         wordsLines = doc.splitTextToSize(
    //     //             "Zero Taka Only",
    //     //             maxWordsWidth
    //     //         );
    //     //     } else {
    //     //         const totalWords =
    //     //             parseFloat(service.invoice?.total || 0) === 0
    //     //                 ? "Zero Taka Only"
    //     //                 : numberToWords.toWords(service.invoice?.total || 0);
    //     //         const paidWords =
    //     //             parseFloat(service.invoice?.paid || 0) === 0
    //     //                 ? "Zero Taka Only"
    //     //                 : numberToWords.toWords(service.invoice?.paid || 0);
    //     //         const dueWords =
    //     //             parseFloat(service.invoice?.due || 0) === 0
    //     //                 ? "Zero Taka Only"
    //     //                 : numberToWords.toWords(service.invoice?.due || 0);
    //     //         const totalLine = `Total: ${totalWords} Taka`;
    //     //         const paidLine = `Paid: ${paidWords} Taka`;
    //     //         const dueLine = `Due: ${dueWords} Taka`;
    //     //         wordsLines = [
    //     //             ...doc.splitTextToSize(totalLine, maxWordsWidth),
    //     //             ...doc.splitTextToSize(paidLine, maxWordsWidth),
    //     //             ...doc.splitTextToSize(dueLine, maxWordsWidth),
    //     //         ];
    //     //     }
    //     //     const wordsBoxHeight = wordsLines.length * lineHeight + 10;
    //     //     const wordsX = margin + colWidth + 15;
    //     //     doc.setDrawColor(...black);
    //     //     doc.setLineWidth(0.5);
    //     //     doc.roundedRect(
    //     //         margin + colWidth + 10,
    //     //         currentWordsY - 5,
    //     //         colWidth,
    //     //         wordsBoxHeight,
    //     //         3,
    //     //         3
    //     //     );
    //     //     doc.setFont("Helvetica", "bold");
    //     //     doc.setFontSize(7);
    //     //     wordsLines.forEach((line, index) => {
    //     //         doc.text(line, wordsX, currentWordsY + 3 + index * lineHeight);
    //     //     });

    //     //     yOffset = Math.max(
    //     //         currentAmountY + 20,
    //     //         currentWordsY + wordsBoxHeight + 8,
    //     //         pageHeight - margin - 45 // Space for QR code and Received By
    //     //     );

    //     //     // --- QR Code and RECEIVED BY Section ---
    //     //     const qrSize = 25; // 25mm x 25mm
    //     //     const qrX = margin; // Left-aligned
    //     //     const qrY = yOffset - qrSize - 2; // Above the border
    //     //     const receivedText = "RECEIVED BY";
    //     //     const receivedWidth = doc.getTextWidth(receivedText);
    //     //     const receivedX = pageWidth - margin - receivedWidth; // Right-aligned
    //     //     const receivedY = yOffset + 5; // Below the border

    //     //     // Draw full-width line above RECEIVED BY
    //     //     doc.setDrawColor(...gray300);
    //     //     doc.setLineWidth(0.5);
    //     //     doc.line(margin, yOffset, pageWidth - margin, yOffset);

    //     //     // Draw RECEIVED BY text
    //     //     doc.setFontSize(8);
    //     //     doc.setTextColor(...defaultTextColor);
    //     //     doc.text(receivedText, receivedX, receivedY);

    //     //     // Add QR code above the border
    //     //     const qrLink =
    //     //         service.invoice?.qrLink ||
    //     //         window.location.origin +
    //     //             "/service/status/" +
    //     //             service.invoice?.invoice_no;
    //     //     try {
    //     //         console.log("Generating QR code for link:", qrLink);
    //     //         const qrBase64 = await QRCode.toDataURL(qrLink, {
    //     //             width: 100,
    //     //             margin: 1,
    //     //         });
    //     //         console.log("QR base64 length:", qrBase64.length);
    //     //         doc.addImage(qrBase64, "PNG", qrX, qrY, qrSize, qrSize);
    //     //         console.log(
    //     //             `QR code added at (${qrX}, ${qrY}), size ${qrSize}x${qrSize}`
    //     //         );
    //     //     } catch (error) {
    //     //         console.error("QR Code generation/rendering failed:", error);
    //     //         doc.setFont("Helvetica", "normal");
    //     //         doc.setFontSize(8);
    //     //         doc.setTextColor(...defaultTextColor);
    //     //         doc.text("QR Code Unavailable", qrX, qrY + qrSize / 2);
    //     //     }
    //     // };

    //     const generateMoneyReceipt = async (doc) => {
    //         const pageWidth = doc.internal.pageSize.getWidth();
    //         const pageHeight = doc.internal.pageSize.getHeight();
    //         const margin = 20;
    //         let yOffset = margin;
    //         const defaultTextColor = [55, 65, 81];
    //         const blue800 = [0, 0, 0];
    //         const gray600 = [75, 85, 99];
    //         const gray300 = [209, 213, 219];
    //         const gray400 = [156, 163, 175];
    //         const black = [0, 0, 0];

    //         // --- Header Section ---
    //         const logoBase64 = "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"; // Replace with your base64 logo
    //         try {
    //             doc.addImage(logoBase64, "PNG", margin, yOffset - 10, 40, 0);
    //             yOffset += 10;
    //         } catch (error) {
    //             console.error("Error adding logo image:", error);
    //             doc.setFont("Helvetica", "bold");
    //             doc.setFontSize(14);
    //             doc.setTextColor(...blue800);
    //             doc.text("NAVIGATOR TOURISM", margin, yOffset);
    //             yOffset += 5;
    //         }

    //         const titleText = "MONEY RECEIPT";
    //         const titleWidth = doc.getTextWidth(titleText);
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(12);
    //         doc.setTextColor(...black);
    //         doc.text(titleText, (pageWidth - titleWidth) / 2, margin);

    //         doc.setFont("Helvetica", "normal");
    //         doc.setFontSize(8);
    //         doc.setTextColor(...gray600);
    //         const contactLines = [
    //             "Phone: +8801950-011102, +8802226600279",
    //             "Website: navigatortourism.com",
    //             "Email: info@navigatortourism.com",
    //             "Bashati Avenue, Plot: 10, Flat: C3 Road:53,",
    //             "Gulshan North Ave, Dhaka-1212"
    //         ];
    //         const contactX = pageWidth - margin;
    //         let tempContactY = margin - 5;
    //         contactLines.forEach((line) => {
    //             const lineWidth = doc.getTextWidth(line);
    //             doc.text(line, contactX - lineWidth, tempContactY);
    //             tempContactY += 3;
    //         });

    //         yOffset = Math.max(yOffset + 5, tempContactY + 0);
    //         doc.setDrawColor(...gray300);
    //         doc.setLineWidth(0.5);
    //         doc.line(margin, yOffset, pageWidth - margin, yOffset);

    //         // --- Receipt Details Section ---
    //         let leftColYOffset = yOffset + 12;
    //         doc.setFontSize(10);
    //         doc.setTextColor(...defaultTextColor);

    //         doc.setFont("Helvetica", "bold");
    //         doc.text("Invoice No:", margin, leftColYOffset);
    //         doc.setFont("Helvetica", "normal");
    //         doc.setFontSize(12);
    //         doc.setTextColor(...black);
    //         const slNoText = `${service.invoice?.invoice_no || "N/A"}`;
    //         doc.text(
    //             slNoText,
    //             margin + doc.getTextWidth("Invoice No:") + 2,
    //             leftColYOffset
    //         );
    //         doc.setDrawColor(...gray400);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             margin + doc.getTextWidth("Invoice No:") + 2,
    //             leftColYOffset + 2,
    //             margin +
    //                 doc.getTextWidth("Invoice No:") +
    //                 5 +
    //                 doc.getTextWidth(slNoText),
    //             leftColYOffset + 2
    //         );
    //         doc.setLineDash();

    //         leftColYOffset += 8;
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(10);
    //         doc.text("Received From:", margin, leftColYOffset);
    //         doc.setFont("Helvetica", "normal");
    //         const receivedFromText = service.invoice?.name || "N/A";
    //         const maxTextWidth =
    //             pageWidth / 2 -
    //             margin -
    //             doc.getTextWidth("Received From:") -
    //             10;
    //         const splitReceivedFrom = doc.splitTextToSize(
    //             receivedFromText,
    //             maxTextWidth
    //         );
    //         doc.text(
    //             splitReceivedFrom,
    //             margin + doc.getTextWidth("Received From:") + 5,
    //             leftColYOffset
    //         );
    //         doc.setDrawColor(...gray400);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             margin + doc.getTextWidth("Received From:") + 5,
    //             leftColYOffset + 2,
    //             margin +
    //                 doc.getTextWidth("Received From:") +
    //                 5 +
    //                 doc.getTextWidth(splitReceivedFrom[0]),
    //             leftColYOffset + 2
    //         );
    //         doc.setLineDash();
    //         leftColYOffset += 4 * splitReceivedFrom.length;

    //         leftColYOffset += 4;
    //         doc.setFont("Helvetica", "bold");
    //         doc.text("Purpose:", margin, leftColYOffset);
    //         doc.setFont("Helvetica", "normal");
    //         const purposeText = `${service.invoice?.details || "N/A"}`;
    //         const splitPurpose = doc.splitTextToSize(purposeText, maxTextWidth);
    //         doc.text(
    //             splitPurpose,
    //             margin + doc.getTextWidth("Purpose:") + 5,
    //             leftColYOffset
    //         );
    //         doc.setDrawColor(...gray400);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             margin + doc.getTextWidth("Purpose:") + 5,
    //             leftColYOffset + 2,
    //             margin +
    //                 doc.getTextWidth("Purpose:") +
    //                 5 +
    //                 doc.getTextWidth(splitPurpose[0]),
    //             leftColYOffset + 2
    //         );
    //         doc.setLineDash();
    //         leftColYOffset += 4 * splitPurpose.length;

    //         let rightColYOffset = yOffset + 12;
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(10);
    //         const dateTextRight = prettifyDate(service.issueDate) || "N/A";
    //         const dateValueX = pageWidth - margin - doc.getTextWidth(dateTextRight);
    //         const dateLabelX = dateValueX - doc.getTextWidth("Date:") - 3;
    //         doc.text("Date:", dateLabelX, rightColYOffset);
    //         doc.setFont("Helvetica", "normal");
    //         doc.text(dateTextRight, dateValueX, rightColYOffset);
    //         doc.setDrawColor(...gray400);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             dateValueX,
    //             rightColYOffset + 2,
    //             pageWidth - margin,
    //             rightColYOffset + 2
    //         );
    //         doc.setLineDash();

    //         rightColYOffset += 8;
    //         const serviceTypeText = `${service.invoice?.service_type || "N/A"}`;
    //         const serviceTypeValueX =
    //             pageWidth - margin - doc.getTextWidth(serviceTypeText);
    //         const serviceTypeLabelX =
    //             serviceTypeValueX - doc.getTextWidth("Type:") - 15;
    //         doc.setFont("Helvetica", "bold");
    //         doc.text("Type:", serviceTypeLabelX, rightColYOffset);
    //         doc.setFont("Helvetica", "normal");
    //         doc.text(serviceTypeText, serviceTypeValueX-10, rightColYOffset);
    //         doc.setDrawColor(...gray400);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             dateValueX,
    //             rightColYOffset + 2,
    //             pageWidth - margin,
    //             rightColYOffset + 2
    //         );
    //         doc.setLineDash();

    //         yOffset = Math.max(leftColYOffset + 12, rightColYOffset + 12);
    //         doc.setFontSize(10);
    //         doc.setTextColor(...defaultTextColor);

    //         doc.setFont("Helvetica", "bold");
    //         doc.text("Payment Method:", margin, yOffset);
    //         doc.setFont("Helvetica", "normal");
    //         const paymentMethodText = service.invoice?.payment_method || "N/A";
    //         doc.text(
    //             paymentMethodText,
    //             margin + doc.getTextWidth("Payment Method:") + 5,
    //             yOffset
    //         );
    //         doc.setDrawColor(...gray400);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             margin + doc.getTextWidth("Payment Method:") + 5,
    //             yOffset + 2,
    //             margin +
    //                 doc.getTextWidth("Payment Method:") +
    //                 5 +
    //                 doc.getTextWidth(paymentMethodText),
    //             yOffset + 2
    //         );
    //         doc.setLineDash();

    //         const refX = margin + 70;
    //         doc.setFont("Helvetica", "bold");
    //         doc.text("Reference:", refX, yOffset);
    //         doc.setFont("Helvetica", "normal");
    //         const refText = service.invoice?.transaction_id || "N/A";
    //         doc.text(
    //             refText,
    //             refX + doc.getTextWidth("Reference:") + 5,
    //             yOffset
    //         );
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             refX + doc.getTextWidth("Reference:") + 5,
    //             yOffset + 2,
    //             refX +
    //                 doc.getTextWidth("Reference:") +
    //                 5 +
    //                 doc.getTextWidth(refText),
    //             yOffset + 2
    //         );
    //         doc.setLineDash();

    //         const bankX = refX + 60;
    //         doc.setFont("Helvetica", "bold");
    //         doc.text("Bank:", bankX, yOffset);
    //         doc.setFont("Helvetica", "normal");
    //         const bankText = service.invoice?.method_name || "N/A";
    //         doc.text(bankText, bankX + doc.getTextWidth("Bank:") + 5, yOffset);
    //         doc.setLineDash([1, 1]);
    //         doc.line(
    //             bankX + doc.getTextWidth("Bank:") + 5,
    //             yOffset + 2,
    //             bankX +
    //                 doc.getTextWidth("Bank:") +
    //                 5 +
    //                 doc.getTextWidth(bankText),
    //             yOffset + 2
    //         );
    //         doc.setLineDash();

    //         yOffset += 6;
    //         doc.setDrawColor(...gray300);
    //         doc.setLineWidth(0.2);
    //         doc.line(margin, yOffset, pageWidth - margin, yOffset);

    //         yOffset += 10;
    //         const colWidth = (pageWidth - 2 * margin - 10) / 2;

    //         doc.setFont("Helvetica", "normal");
    //         doc.setFontSize(10);
    //         doc.setTextColor(...defaultTextColor);
    //         doc.text("Amount", margin, yOffset);

    //         let currentAmountY = yOffset + 8;
    //         const totalText = `Total: ${service.invoice?.total || "0"} BDT`;
    //         const paidText = `Paid: ${service.invoice?.paid || "0"} BDT`;
    //         const dueText = `Due: ${service.invoice?.due || "0"} BDT`;
    //         const amountWidth = Math.max(
    //             doc.getTextWidth(totalText),
    //             doc.getTextWidth(paidText),
    //             doc.getTextWidth(dueText)
    //         );
    //         const amountX = margin + (colWidth - amountWidth) / 2;
    //         doc.setDrawColor(...black);
    //         doc.setLineWidth(0.5);
    //         doc.roundedRect(margin, currentAmountY - 5, colWidth, 24, 3, 3);
    //         doc.setFontSize(10);
    //         doc.text(totalText, amountX, currentAmountY);
    //         doc.text(paidText, amountX, currentAmountY + 6);
    //         doc.text(dueText, amountX, currentAmountY + 12);

    //         let currentWordsY = yOffset + 8;
    //         doc.setFontSize(10);
    //         doc.text("Amount (In Words)", margin + colWidth + 10, yOffset);

    //         const isZero =
    //             parseFloat(service.invoice?.total || 0) === 0 &&
    //             parseFloat(service.invoice?.paid || 0) === 0 &&
    //             parseFloat(service.invoice?.due || 0) === 0;
    //         const maxWordsWidth = colWidth - 10;
    //         let wordsLines = [];
    //         let lineHeight = 4;
    //         if (isZero) {
    //             wordsLines = doc.splitTextToSize(
    //                 "Zero Taka Only",
    //                 maxWordsWidth
    //             );
    //         } else {
    //             const totalWords =
    //                 parseFloat(service.invoice?.total || 0) === 0
    //                     ? "Zero Taka Only"
    //                     : numberToWords.toWords(service.invoice?.total || 0);
    //             const paidWords =
    //                 parseFloat(service.invoice?.paid || 0) === 0
    //                     ? "Zero Taka Only"
    //                     : numberToWords.toWords(service.invoice?.paid || 0);
    //             const dueWords =
    //                 parseFloat(service.invoice?.due || 0) === 0
    //                     ? "Zero Taka Only"
    //                     : numberToWords.toWords(service.invoice?.due || 0);
    //             const totalLine = `Total: ${totalWords} Taka`;
    //             const paidLine = `Paid: ${paidWords} Taka`;
    //             const dueLine = `Due: ${dueWords} Taka`;
    //             wordsLines = [
    //                 ...doc.splitTextToSize(totalLine, maxWordsWidth),
    //                 ...doc.splitTextToSize(paidLine, maxWordsWidth),
    //                 ...doc.splitTextToSize(dueLine, maxWordsWidth),
    //             ];
    //         }
    //         const wordsBoxHeight = wordsLines.length * lineHeight + 10;
    //         const wordsX = margin + colWidth + 15;
    //         doc.setDrawColor(...black);
    //         doc.setLineWidth(0.5);
    //         doc.roundedRect(
    //             margin + colWidth + 10,
    //             currentWordsY - 5,
    //             colWidth,
    //             wordsBoxHeight,
    //             3,
    //             3
    //         );
    //         doc.setFont("Helvetica", "bold");
    //         doc.setFontSize(7);
    //         wordsLines.forEach((line, index) => {
    //             doc.text(line, wordsX, currentWordsY + 3 + index * lineHeight);
    //         });

    //         // --- QR Code and RECEIVED BY Section ---
    //         // Move RECEIVED BY section 100px (26.46mm) below current position
    //         yOffset =
    //             Math.max(
    //                 currentAmountY + 20,
    //                 currentWordsY + wordsBoxHeight + 8,
    //                 pageHeight - margin - 45
    //             ) + 46.46; // Add 100px (26.46mm) to the original yOffset

    //         const qrSize = 25; // 25mm x 25mm
    //         const qrX = margin; // Left-aligned
    //         const qrY = yOffset - qrSize - 2; // Above the border
    //         const receivedText = "RECEIVED BY";
    //         const receivedWidth = doc.getTextWidth(receivedText);
    //         const receivedX = pageWidth - margin - receivedWidth; // Right-aligned
    //         const receivedY = yOffset + 5; // Below the border

    //         // Draw full-width line above RECEIVED BY
    //         doc.setDrawColor(...gray300);
    //         doc.setLineWidth(0.5);
    //         doc.line(margin, yOffset, pageWidth - margin, yOffset);

    //         // Draw RECEIVED BY text
    //         doc.setFontSize(8);
    //         doc.setTextColor(...defaultTextColor);
    //         doc.text(receivedText, receivedX, receivedY);

    //         // Add QR code above the border
    //         const qrLink =
    //             service.invoice?.qrLink ||
    //             window.location.origin +
    //                 "/service/status/" +
    //                 service.invoice?.invoice_no;
    //         try {
    //             console.log("Generating QR code for link:", qrLink);
    //             const qrBase64 = await QRCode.toDataURL(qrLink, {
    //                 width: 100,
    //                 margin: 1,
    //             });
    //             console.log("QR base64 length:", qrBase64.length);
    //             doc.addImage(qrBase64, "PNG", qrX, qrY, qrSize, qrSize);
    //             console.log(
    //                 `QR code added at (${qrX}, ${qrY}), size ${qrSize}x${qrSize}`
    //             );
    //         } catch (error) {
    //             console.error("QR Code generation/rendering failed:", error);
    //             doc.setFont("Helvetica", "normal");
    //             doc.setFontSize(8);
    //             doc.setTextColor(...defaultTextColor);
    //             doc.text("QR Code Unavailable", qrX, qrY + qrSize / 2);
    //         }
    //     };

    //     if (used_for === "USER") {
    //         // Generate and download Debit Voucher
    //         await createAndDownloadPDF(
    //             "Debit Voucher",
    //             `debit_voucher_${service.invoice.invoice_no || "N/A"}.pdf`,
    //             generateDebitVoucher
    //         );
    //     } else if (used_for === "AGENT") {
    //         // Generate and download Money Receipt
    //         await createAndDownloadPDF(
    //             "Money Receipt",
    //             `money_receipt_${service.invoice.invoice_no || "N/A"}.pdf`,
    //             generateMoneyReceipt
    //         );
    //     }
    // };

    //     event.preventDefault();
    //     console.log(service);
    //     const doc = new jsPDF();

    //     doc.setFontSize(18);
    //     doc.text("Service Invoice", 14, 18);

    //     doc.setFontSize(12);
    //     doc.text(`Service ID: ${service.id || "N/A"}`, 14, 30);
    //     doc.text(
    //         `Issue Date: ${
    //             service.issueDate ? prettifyDate(service.issueDate) : "N/A"
    //         }`,
    //         14,
    //         38
    //     );
    //     doc.text(`Client: ${service.client?.name || "N/A"}`, 14, 46);
    //     doc.text(`Vendor: ${service.vendor?.name || "N/A"}`, 14, 54);
    //     doc.text(`Pax Name: ${service.customerName || "N/A"}`, 14, 62);
    //     doc.text(`Service Type: ${service.service || "N/A"}`, 14, 70);

    //     // Add more fields as needed
    //     let y = 78;
    //     if (service.passportNo) {
    //         doc.text(`Passport No: ${service.passportNo}`, 14, y);
    //         y += 8;
    //     }
    //     if (service.mobileNo) {
    //         doc.text(`Mobile No: ${service.mobileNo}`, 14, y);
    //         y += 8;
    //     }
    //     if (service.cost !== undefined) {
    //         doc.text(`Cost: ${service.cost}`, 14, y);
    //         y += 8;
    //     }
    //     if (service.sale !== undefined) {
    //         doc.text(`Sale: ${service.sale}`, 14, y);
    //         y += 8;
    //     }
    //     if (service.profit !== undefined) {
    //         doc.text(`Profit: ${service.profit}`, 14, y);
    //         y += 8;
    //     }
    //     if (service.payment_status) {
    //         doc.text(`Client Payment Status: ${service.payment_status}`, 14, y);
    //         y += 8;
    //     }
    //     if (service.status) {
    //         doc.text(`Status: ${service.status}`, 14, y);
    //         y += 8;
    //     }
    //     if (service.remarks) {
    //         doc.text(`Remarks: ${service.remarks}`, 14, y);
    //         y += 8;
    //     }

    //     doc.save(`service_invoice_${service.id || "N/A"}.pdf`);
    // };

    const generate_invoice = async (event, service, used_for) => {
        event.preventDefault();
        if (!service?.invoice) {
            console.warn(
                "service.invoice is null or undefined, using default values",
                service
            );
            service.invoice = {}; // Provide a default empty invoice
        }
        console.log("invoice", service.invoice);
        console.log("invoice", service.invoice?.invoice_no || "N/A");

        // Helper function to create and download a PDF
        const createAndDownloadPDF = async (
            title,
            filename,
            contentGenerator
        ) => {
            const doc = new jsPDF();
            await contentGenerator(doc);
            doc.save(filename);
        };

        // Function to generate the Debit Voucher PDF
        const generateDebitVoucher = (doc) => {
            const pageWidth = doc.internal.pageSize.getWidth();
            const margin = 20; // ~p-6 (24px ~ 6mm)
            let yOffset = margin; // Starting point for top alignment
            const defaultTextColor = [31, 41, 55]; // text-gray-800 for main text
            const greyTextColor = [75, 85, 99]; // text-gray-600 for contact info
            const darkGreyTextColor = [55, 65, 81]; // text-gray-700 for labels

            // --- Header Section ---
            // Company Logo (Left)
            const logoBase64 = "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";
            try {
                doc.addImage(logoBase64, "PNG", margin, yOffset - 10, 40, 0); // 40mm wide (smaller), auto height
                yOffset += 10; // Adjust yOffset based on smaller logo height
            } catch (error) {
                console.error("Error adding logo image:", error);
                // Fallback text if logo fails
                doc.setFont("Helvetica", "bold");
                doc.setFontSize(12);
                doc.setTextColor(...defaultTextColor);
                doc.text("Company Logo", margin, yOffset);
                yOffset += 5;
            }

            // Title (Center, aligned with logo top)
            const titleText = "Debit Voucher";
            doc.setFont("Helvetica", "bold");
            doc.setFontSize(10);
            const titleWidth = doc.getTextWidth(titleText);
            const titlePadding = 5;
            const titleHeight = 8;
            const titleX = (pageWidth - titleWidth) / 2;
            doc.setFillColor(0, 0, 0); // bg-black
            doc.roundedRect(
                titleX - titlePadding,
                margin - titleHeight / 2 - 1, // Align with logo top
                titleWidth + 2 * titlePadding,
                titleHeight,
                4,
                4,
                "F"
            );
            doc.setTextColor(255, 255, 255); // text-white
            doc.text(titleText, titleX, margin + 0.4); // Align with logo top

            // Contact Info (Right, aligned with logo top)
            doc.setFont("Helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(...greyTextColor);
            const contactLines = [
                "Phone: +8801950-011102, +8802226600279",
                "Website: navigatortourism.com",
                "Email: hello@navigatortourism.com",
                "Bashati Avenue, Plot: 10, Flat: C3 Road:53,",
                "Gulshan North Ave, Dhaka-1212",
            ];
            const contactX = pageWidth - margin;
            let tempContactY = margin - 5; // Start at top, aligned with logo
            contactLines.forEach((line) => {
                const line_width = doc.getTextWidth(line);
                doc.text(line, contactX - line_width, tempContactY);
                tempContactY += 4.5;
            });

            // --- Invoice No, Paid To, and Date Section ---
            yOffset = Math.max(yOffset, tempContactY + 5);

            doc.setFontSize(11);
            doc.setFont("Helvetica", "bold");
            doc.setTextColor(...darkGreyTextColor);

            // Invoice No.
            const invoiceNoLabel = "Invoice No:";
            doc.text(invoiceNoLabel, margin, yOffset - 1);
            const invoiceNoText = service.invoice?.invoice_no || "N/A";
            const invoiceNoBoxX = margin + doc.getTextWidth(invoiceNoLabel) + 5;
            const invoiceNoBoxWidth = 50;
            const invoiceNoBoxHeight = 8;
            doc.setDrawColor(156, 163, 175);
            doc.rect(
                invoiceNoBoxX,
                yOffset - 6,
                invoiceNoBoxWidth,
                invoiceNoBoxHeight
            );
            doc.setFont("Helvetica", "normal");
            doc.setTextColor(...defaultTextColor);
            doc.text(invoiceNoText, invoiceNoBoxX + 2, yOffset - 1, {
                maxWidth: invoiceNoBoxWidth - 4,
                align: "left",
            });

            yOffset += 10;

            // Paid To
            const paidToLabel = "Paid To:";
            doc.setFont("Helvetica", "bold");
            doc.text(paidToLabel, margin, yOffset - 1);
            const paidToText = "Accounts Team";
            const paidToBoxX = margin + doc.getTextWidth(paidToLabel) + 5;
            const paidToBoxWidth = 50;
            const paidToBoxHeight = 8;
            doc.setDrawColor(156, 163, 175);
            doc.rect(paidToBoxX, yOffset - 6, paidToBoxWidth, paidToBoxHeight);
            doc.setFont("Helvetica", "normal");
            doc.setFontSize(11);
            doc.setTextColor(...defaultTextColor);
            doc.text(paidToText, paidToBoxX + 2, yOffset - 1, {
                maxWidth: paidToBoxWidth - 4,
                align: "left",
            });
            doc.setFont("Helvetica", "normal");

            // Date
            const dateLabel = "Date:";
            const dateBoxX = pageWidth - margin - 60;
            const dateBoxWidth = 50;
            doc.setFont("Helvetica", "bold");
            doc.setTextColor(...darkGreyTextColor);
            doc.text(
                dateLabel,
                dateBoxX - doc.getTextWidth(dateLabel) - 1.5,
                yOffset - 1
            );
            doc.setFont("Helvetica", "normal");
            const dateText = prettifyDate(service.issueDate) || "N/A";
            doc.setDrawColor(156, 163, 175);
            doc.rect(dateBoxX, yOffset - 6, dateBoxWidth, paidToBoxHeight);
            doc.setTextColor(...defaultTextColor);
            doc.text(dateText, dateBoxX + 2, yOffset - 1, {
                maxWidth: dateBoxWidth - 4,
                align: "left",
            });

            // --- Customer Name ---
            yOffset += 10;
            const customerNameLabel = "Customer Name:";
            doc.setFont("Helvetica", "bold");
            doc.setFontSize(11);
            doc.setTextColor(...darkGreyTextColor);
            doc.text(customerNameLabel, margin, yOffset - 1);
            const customerNameText = service.invoice?.name || "N/A";
            const customerNameBoxX = margin + doc.getTextWidth(customerNameLabel) + 5;
            const customerNameBoxWidth = 80; // Wider to accommodate longer names
            const customerNameBoxHeight = 8;
            doc.setDrawColor(156, 163, 175);
            doc.rect(
                customerNameBoxX,
                yOffset - 6,
                customerNameBoxWidth,
                customerNameBoxHeight
            );
            doc.setFont("Helvetica", "normal");
            doc.setTextColor(...defaultTextColor);
            doc.text(customerNameText, customerNameBoxX + 2, yOffset - 1, {
                maxWidth: customerNameBoxWidth - 4,
                align: "left",
            });

            // --- Table of Particulars ---
            yOffset += 15;
            const tableWidth = 70 + 33 + 33 + 33; // Total table width: 169mm
            const contentWidth = pageWidth - 2 * margin; // 170mm
            const leftMargin = margin + (contentWidth - tableWidth) / 2; // Center the table

            doc.autoTable({
                startY: yOffset,
                head: [["Particulars", "Cost", "Sale", "Profit"]],
                body: [
                    [
                        service.invoice.details || "N/A",
                        `BDT ${service.invoice.total || "0"}`,
                        `BDT ${service.invoice.sale || "0"}`, // Dynamic Sale value
                        `BDT ${service.invoice.profit || "0"}`, // Dynamic Profit value
                    ],
                    ...[...Array(5)].map(() => ["", "", "", ""]),
                ],
                theme: "grid",
                margin: { left: leftMargin, right: margin },
                styles: {
                    font: "Helvetica",
                    fontSize: 10,
                    cellPadding: 2,
                    textColor: darkGreyTextColor,
                    lineColor: [107, 114, 128],
                    lineWidth: 0.1,
                    minCellHeight: 8,
                    valign: "middle",
                    halign: "left",
                },
                headStyles: {
                    fillColor: [229, 231, 235],
                    textColor: darkGreyTextColor,
                    fontStyle: "bold",
                    minCellHeight: 8,
                },
                columnStyles: {
                    0: { halign: "left", cellWidth: 70 },
                    1: { halign: "left", cellWidth: 33 },
                    2: { halign: "left", cellWidth: 33 },
                    3: { halign: "left", cellWidth: 33 },
                },
            });
            yOffset = doc.autoTable.previous?.finalY || yOffset + 60;

            // --- Total and Total Amount in Words ---
            yOffset += 5;
            doc.setFont("Helvetica", "bold");
            doc.setFontSize(11);
            doc.setTextColor(...darkGreyTextColor);

            // Total Label and Amount
            doc.text("Total:", margin, yOffset);
            doc.text(
                `BDT ${service.invoice.total || "0"}`,
                margin + 23,
                yOffset
            );

            // Total Amount in Words
            const amountInWordsLabel = "Total amount in words:";
            let amountInWords = service.invoice.total
                ? numberToWords.toWords(service.invoice.total)
                : "zero";
            // Capitalize the first letter of amountInWords
            amountInWords = amountInWords.charAt(0).toUpperCase() + amountInWords.slice(1);
            const amountInWordsText = `${amountInWordsLabel} ${amountInWords} Taka only`;

            doc.setFont("Helvetica", "normal");
            doc.setFontSize(11);
            doc.setTextColor(...defaultTextColor);

            const maxWordsWidth =
                pageWidth -
                margin -
                (margin +
                    40 +
                    doc.getTextWidth(`BDT ${service.invoice.total || "0"}.00`) +
                    10);
            const splitWords = doc.splitTextToSize(
                amountInWordsText,
                maxWordsWidth
            );

            let wordsY = yOffset;
            if (splitWords.length > 1) {
                wordsY -= (splitWords.length - 1) * 3;
            }

            doc.text(
                splitWords,
                pageWidth - margin - doc.getTextWidth(splitWords[0]),
                wordsY
            );

            // --- Signatures ---
            yOffset = Math.max(
                yOffset + 30,
                doc.internal.pageSize.getHeight() - margin - 10
            );
            const signatureLineHeight = 10;
            const labelOffset = 7;

            const signatureCount = 4;
            const totalSignatureAreaWidth = pageWidth - 2 * margin;
            const spaceBetweenSignatures = 10;
            const effectiveSignatureWidth =
                (totalSignatureAreaWidth -
                    (signatureCount - 1) * spaceBetweenSignatures) /
                signatureCount;

            const signatureLabels = [
                "Received by",
                "Accounts",
                "Manager",
                "Approved by",
            ];

            doc.setFontSize(10);
            doc.setTextColor(...darkGreyTextColor);
            doc.setDrawColor(0, 0, 0);
            doc.setLineWidth(0.2);

            signatureLabels.forEach((label, idx) => {
                const currentX =
                    margin +
                    idx * (effectiveSignatureWidth + spaceBetweenSignatures);
                const labelWidth = doc.getTextWidth(label);
                const labelX =
                    currentX + (effectiveSignatureWidth - labelWidth) / 2;

                // Draw line
                doc.line(
                    currentX,
                    yOffset,
                    currentX + effectiveSignatureWidth,
                    yOffset
                );

                // Draw label
                doc.text(label, labelX, yOffset + labelOffset);
            });
        };
        // Function to generate the Money Receipt PDF
        // const generateMoneyReceipt = async (doc) => {
        //     const pageWidth = doc.internal.pageSize.getWidth();
        //     const pageHeight = doc.internal.pageSize.getHeight();
        //     const margin = 20;
        //     let yOffset = margin;
        //     const defaultTextColor = [55, 65, 81];
        //     const blue800 = [0, 0, 0];
        //     const gray600 = [75, 85, 99];
        //     const gray300 = [209, 213, 219];
        //     const gray400 = [156, 163, 175];
        //     const black = [0, 0, 0];

        //     // --- Header Section ---
        //     const logoBase64 =
        //         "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"; // Placeholder for base64 logo
        //     try {
        //         doc.addImage(logoBase64, "PNG", margin, yOffset - 10, 40, 0);
        //         yOffset += 10;
        //     } catch (error) {
        //         console.error("Error adding logo image:", error);
        //         doc.setFont("Helvetica", "bold");
        //         doc.setFontSize(14);
        //         doc.setTextColor(...blue800);
        //         doc.text("NAVIGATOR TOURISM", margin, yOffset);
        //         yOffset += 5;
        //     }

        //     const titleText = "MONEY RECEIPT";
        //     const titleWidth = doc.getTextWidth(titleText);
        //     doc.setFont("Helvetica", "bold");
        //     doc.setFontSize(12);
        //     doc.setTextColor(...black);
        //     doc.text(titleText, (pageWidth - titleWidth) / 2, margin);

        //     doc.setFont("Helvetica", "normal");
        //     doc.setFontSize(8);
        //     doc.setTextColor(...gray600);
        //     const contactLines = [
        //         "Phone: +88 01933989333, +88 02 226600275",
        //         "Website: www.navigatortourism.com",
        //         "Email: accounts@navigatortourism.com",
        //         "Email: info@navigatortourism.com",
        //         "1/3 Eskaton Garden, Ramna, Dhaka-1000",
        //     ];
        //     const contactX = pageWidth - margin;
        //     let tempContactY = margin - 5;
        //     contactLines.forEach((line) => {
        //         const lineWidth = doc.getTextWidth(line);
        //         doc.text(line, contactX - lineWidth, tempContactY);
        //         tempContactY += 3;
        //     });

        //     yOffset = Math.max(yOffset + 5, tempContactY + 0);
        //     doc.setDrawColor(...gray300);
        //     doc.setLineWidth(0.5);
        //     doc.line(margin, yOffset, pageWidth - margin, yOffset);

        //     // --- Receipt Details Section ---
        //     let leftColYOffset = yOffset + 12;
        //     doc.setFontSize(10);
        //     doc.setTextColor(...defaultTextColor);

        //     doc.setFont("Helvetica", "bold");
        //     doc.text("Invoice No.:", margin, leftColYOffset);
        //     doc.setFont("Helvetica", "normal");
        //     doc.setFontSize(12);
        //     doc.setTextColor(...black);
        //     const slNoText = `${service.invoice?.invoice_no || "N/A"}`;
        //     doc.text(
        //         slNoText,
        //         margin + doc.getTextWidth("Invoice No.:") + 5,
        //         leftColYOffset
        //     );
        //     doc.setDrawColor(...gray400);
        //     doc.setLineDash([1, 1]);
        //     doc.line(
        //         margin + doc.getTextWidth("Invoice No.:") + 5,
        //         leftColYOffset + 2,
        //         margin +
        //             doc.getTextWidth("Invoice No.:") +
        //             5 +
        //             doc.getTextWidth(slNoText),
        //         leftColYOffset + 2
        //     );
        //     doc.setLineDash();

        //     leftColYOffset += 8;
        //     doc.setFont("Helvetica", "bold");
        //     doc.setFontSize(10);
        //     doc.text("Received From:", margin, leftColYOffset);
        //     doc.setFont("Helvetica", "normal");
        //     const receivedFromText = service.invoice?.name || "N/A";
        //     const maxTextWidth =
        //         pageWidth / 2 -
        //         margin -
        //         doc.getTextWidth("Received From:") -
        //         10;
        //     const splitReceivedFrom = doc.splitTextToSize(
        //         receivedFromText,
        //         maxTextWidth
        //     );
        //     doc.text(
        //         splitReceivedFrom,
        //         margin + doc.getTextWidth("Received From:") + 5,
        //         leftColYOffset
        //     );
        //     doc.setDrawColor(...gray400);
        //     doc.setLineDash([1, 1]);
        //     doc.line(
        //         margin + doc.getTextWidth("Received From:") + 5,
        //         leftColYOffset + 2,
        //         margin +
        //             doc.getTextWidth("Received From:") +
        //             5 +
        //             doc.getTextWidth(splitReceivedFrom[0]),
        //         leftColYOffset + 2
        //     );
        //     doc.setLineDash();
        //     leftColYOffset += 4 * splitReceivedFrom.length;

        //     leftColYOffset += 4;
        //     doc.setFont("Helvetica", "bold");
        //     doc.text("Purpose:", margin, leftColYOffset);
        //     doc.setFont("Helvetica", "normal");
        //     const purposeText = `${service.invoice?.details || "N/A"}`;
        //     const splitPurpose = doc.splitTextToSize(purposeText, maxTextWidth);
        //     doc.text(
        //         splitPurpose,
        //         margin + doc.getTextWidth("Purpose:") + 5,
        //         leftColYOffset
        //     );
        //     doc.setDrawColor(...gray400);
        //     doc.setLineDash([1, 1]);
        //     doc.line(
        //         margin + doc.getTextWidth("Purpose:") + 5,
        //         leftColYOffset + 2,
        //         margin +
        //             doc.getTextWidth("Purpose:") +
        //             5 +
        //             doc.getTextWidth(splitPurpose[0]),
        //         leftColYOffset + 2
        //     );
        //     doc.setLineDash();
        //     leftColYOffset += 4 * splitPurpose.length;

        //     let rightColYOffset = yOffset + 12;
        //     doc.setFont("Helvetica", "bold");
        //     doc.setFontSize(10);
        //     const dateTextRight = prettifyDate(service.issueDate) || "N/A";
        //     const dateValueX =
        //         pageWidth - margin - doc.getTextWidth(dateTextRight);
        //     const dateLabelX = dateValueX - doc.getTextWidth("Date:") - 10;
        //     doc.text("Date:", dateLabelX, rightColYOffset);
        //     doc.setFont("Helvetica", "normal");
        //     doc.text(dateTextRight, dateValueX, rightColYOffset);
        //     doc.setDrawColor(...gray400);
        //     doc.setLineDash([1, 1]);
        //     doc.line(
        //         dateValueX,
        //         rightColYOffset + 2,
        //         pageWidth - margin,
        //         rightColYOffset + 2
        //     );
        //     doc.setLineDash();

        //     rightColYOffset += 8;
        //     const serviceTypeText = `${service.invoice?.service_type || "N/A"}`;
        //     const serviceTypeValueX =
        //         pageWidth - margin - doc.getTextWidth(serviceTypeText);
        //     const serviceTypeLabelX =
        //         serviceTypeValueX - doc.getTextWidth("Type:") - 10;
        //     doc.setFont("Helvetica", "bold");
        //     doc.text("Type:", serviceTypeLabelX, rightColYOffset);
        //     doc.setFont("Helvetica", "normal");
        //     doc.text(serviceTypeText, serviceTypeValueX, rightColYOffset);
        //     doc.setDrawColor(...gray400);
        //     doc.setLineDash([1, 1]);
        //     doc.line(
        //         dateValueX,
        //         rightColYOffset + 2,
        //         pageWidth - margin,
        //         rightColYOffset + 2
        //     );
        //     doc.setLineDash();

        //     yOffset = Math.max(leftColYOffset + 12, rightColYOffset + 12);
        //     doc.setFontSize(10);
        //     doc.setTextColor(...defaultTextColor);

        //     doc.setFont("Helvetica", "bold");
        //     doc.text("Method:", margin, yOffset);
        //     doc.setFont("Helvetica", "normal");
        //     const paymentMethodText = service.invoice?.payment_method || "N/A";
        //     doc.text(
        //         paymentMethodText,
        //         margin + doc.getTextWidth("Method:") + 5,
        //         yOffset
        //     );
        //     doc.setDrawColor(...gray400);
        //     doc.setLineDash([1, 1]);
        //     doc.line(
        //         margin + doc.getTextWidth("Method:") + 5,
        //         yOffset + 2,
        //         margin +
        //             doc.getTextWidth("Method:") +
        //             5 +
        //             doc.getTextWidth(paymentMethodText),
        //         yOffset + 2
        //     );
        //     doc.setLineDash();

        //     const refX = margin + 70;
        //     doc.setFont("Helvetica", "bold");
        //     doc.text("Reference:", refX, yOffset);
        //     doc.setFont("Helvetica", "normal");
        //     const refText = service.invoice?.transaction_id || "N/A";
        //     doc.text(
        //         refText,
        //         refX + doc.getTextWidth("Reference:") + 5,
        //         yOffset
        //     );
        //     doc.setLineDash([1, 1]);
        //     doc.line(
        //         refX + doc.getTextWidth("Reference:") + 5,
        //         yOffset + 2,
        //         refX +
        //             doc.getTextWidth("Reference:") +
        //             5 +
        //             doc.getTextWidth(refText),
        //         yOffset + 2
        //     );
        //     doc.setLineDash();

        //     const bankX = refX + 60;
        //     doc.setFont("Helvetica", "bold");
        //     doc.text("Bank:", bankX, yOffset);
        //     doc.setFont("Helvetica", "normal");
        //     const bankText = service.invoice?.method_name || "N/A";
        //     doc.text(bankText, bankX + doc.getTextWidth("Bank:") + 5, yOffset);
        //     doc.setLineDash([1, 1]);
        //     doc.line(
        //         bankX + doc.getTextWidth("Bank:") + 5,
        //         yOffset + 2,
        //         bankX +
        //             doc.getTextWidth("Bank:") +
        //             5 +
        //             doc.getTextWidth(bankText),
        //         yOffset + 2
        //     );
        //     doc.setLineDash();

        //     yOffset += 6;
        //     doc.setDrawColor(...gray300);
        //     doc.setLineWidth(0.2);
        //     doc.line(margin, yOffset, pageWidth - margin, yOffset);

        //     yOffset += 10;
        //     const colWidth = (pageWidth - 2 * margin - 10) / 2;

        //     doc.setFont("Helvetica", "bold");
        //     doc.setFontSize(10);
        //     doc.setTextColor(...defaultTextColor);
        //     doc.text("Amount", margin, yOffset);

        //     let currentAmountY = yOffset + 8;
        //     const totalText = `Total: BDT ${service.invoice?.total || "0"}`;
        //     const paidText = `Paid: BDT ${service.invoice?.paid || "0"}`;
        //     const dueText = `Due: BDT ${service.invoice?.due || "0"}`;
        //     const amountWidth = Math.max(
        //         doc.getTextWidth(totalText),
        //         doc.getTextWidth(paidText),
        //         doc.getTextWidth(dueText)
        //     );
        //     const amountX = margin + (colWidth - amountWidth) / 2;
        //     doc.setDrawColor(...black);
        //     doc.setLineWidth(0.5);
        //     doc.roundedRect(margin, currentAmountY - 5, colWidth, 24, 3, 3);
        //     doc.setFontSize(10);
        //     doc.text(totalText, amountX, currentAmountY);
        //     doc.text(paidText, amountX, currentAmountY + 6);
        //     doc.text(dueText, amountX, currentAmountY + 12);

        //     let currentWordsY = yOffset + 8;
        //     doc.setFontSize(10);
        //     doc.text("Amount (In Words)", margin + colWidth + 10, yOffset);

        //     const isZero =
        //         parseFloat(service.invoice?.total || 0) === 0 &&
        //         parseFloat(service.invoice?.paid || 0) === 0 &&
        //         parseFloat(service.invoice?.due || 0) === 0;
        //     const maxWordsWidth = colWidth - 10;
        //     let wordsLines = [];
        //     let lineHeight = 4;
        //     if (isZero) {
        //         wordsLines = doc.splitTextToSize(
        //             "Zero Taka Only",
        //             maxWordsWidth
        //         );
        //     } else {
        //         const totalWords =
        //             parseFloat(service.invoice?.total || 0) === 0
        //                 ? "Zero Taka Only"
        //                 : numberToWords.toWords(service.invoice?.total || 0);
        //         const paidWords =
        //             parseFloat(service.invoice?.paid || 0) === 0
        //                 ? "Zero Taka Only"
        //                 : numberToWords.toWords(service.invoice?.paid || 0);
        //         const dueWords =
        //             parseFloat(service.invoice?.due || 0) === 0
        //                 ? "Zero Taka Only"
        //                 : numberToWords.toWords(service.invoice?.due || 0);
        //         const totalLine = `Total: ${totalWords} Taka`;
        //         const paidLine = `Paid: ${paidWords} Taka`;
        //         const dueLine = `Due: ${dueWords} Taka`;
        //         wordsLines = [
        //             ...doc.splitTextToSize(totalLine, maxWordsWidth),
        //             ...doc.splitTextToSize(paidLine, maxWordsWidth),
        //             ...doc.splitTextToSize(dueLine, maxWordsWidth),
        //         ];
        //     }
        //     const wordsBoxHeight = wordsLines.length * lineHeight + 10;
        //     const wordsX = margin + colWidth + 15;
        //     doc.setDrawColor(...black);
        //     doc.setLineWidth(0.5);
        //     doc.roundedRect(
        //         margin + colWidth + 10,
        //         currentWordsY - 5,
        //         colWidth,
        //         wordsBoxHeight,
        //         3,
        //         3
        //     );
        //     doc.setFont("Helvetica", "bold");
        //     doc.setFontSize(7);
        //     wordsLines.forEach((line, index) => {
        //         doc.text(line, wordsX, currentWordsY + 3 + index * lineHeight);
        //     });

        //     yOffset = Math.max(
        //         currentAmountY + 20,
        //         currentWordsY + wordsBoxHeight + 8,
        //         pageHeight - margin - 45 // Space for QR code and Received By
        //     );

        //     // --- QR Code and RECEIVED BY Section ---
        //     const qrSize = 25; // 25mm x 25mm
        //     const qrX = margin; // Left-aligned
        //     const qrY = yOffset - qrSize - 2; // Above the border
        //     const receivedText = "RECEIVED BY";
        //     const receivedWidth = doc.getTextWidth(receivedText);
        //     const receivedX = pageWidth - margin - receivedWidth; // Right-aligned
        //     const receivedY = yOffset + 5; // Below the border

        //     // Draw full-width line above RECEIVED BY
        //     doc.setDrawColor(...gray300);
        //     doc.setLineWidth(0.5);
        //     doc.line(margin, yOffset, pageWidth - margin, yOffset);

        //     // Draw RECEIVED BY text
        //     doc.setFontSize(8);
        //     doc.setTextColor(...defaultTextColor);
        //     doc.text(receivedText, receivedX, receivedY);

        //     // Add QR code above the border
        //     const qrLink =
        //         service.invoice?.qrLink ||
        //         window.location.origin +
        //             "/service/status/" +
        //             service.invoice?.invoice_no;
        //     try {
        //         console.log("Generating QR code for link:", qrLink);
        //         const qrBase64 = await QRCode.toDataURL(qrLink, {
        //             width: 100,
        //             margin: 1,
        //         });
        //         console.log("QR base64 length:", qrBase64.length);
        //         doc.addImage(qrBase64, "PNG", qrX, qrY, qrSize, qrSize);
        //         console.log(
        //             `QR code added at (${qrX}, ${qrY}), size ${qrSize}x${qrSize}`
        //         );
        //     } catch (error) {
        //         console.error("QR Code generation/rendering failed:", error);
        //         doc.setFont("Helvetica", "normal");
        //         doc.setFontSize(8);
        //         doc.setTextColor(...defaultTextColor);
        //         doc.text("QR Code Unavailable", qrX, qrY + qrSize / 2);
        //     }
        // };

        const generateMoneyReceipt = async (doc) => {
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            const margin = 20;
            let yOffset = margin;
            const defaultTextColor = [55, 65, 81];
            const blue800 = [0, 0, 0];
            const gray600 = [75, 85, 99];
            const gray300 = [209, 213, 219];
            const gray400 = [156, 163, 175];
            const black = [0, 0, 0];

            // --- Header Section ---
            const logoBase64 = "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";
            try {
                doc.addImage(logoBase64, "PNG", margin, yOffset - 10, 40, 0);
                yOffset += 10;
            } catch (error) {
                console.error("Error adding logo image:", error);
                doc.setFont("Helvetica", "bold");
                doc.setFontSize(14);
                doc.setTextColor(...blue800);
                doc.text("NAVIGATOR TOURISM", margin, yOffset);
                yOffset += 5;
            }

            const titleText = "MONEY RECEIPT";
            const titleWidth = doc.getTextWidth(titleText);
            doc.setFont("Helvetica", "bold");
            doc.setFontSize(12);
            doc.setTextColor(...black);
            doc.text(titleText, (pageWidth - titleWidth) / 2, margin);

            doc.setFont("Helvetica", "normal");
            doc.setFontSize(8);
            doc.setTextColor(...gray600);
            const contactLines = [
                "Phone: +8801950-011102, +8802226600279",
                "Website: navigatortourism.com",
                "Email: hello@navigatortourism.com",
                "Bashati Avenue, Plot: 10, Flat: C3 Road:53,",
                "Gulshan North Ave, Dhaka-1212",
            ];
            const contactX = pageWidth - margin;
            let tempContactY = margin - 5;
            contactLines.forEach((line) => {
                const lineWidth = doc.getTextWidth(line);
                doc.text(line, contactX - lineWidth, tempContactY);
                tempContactY += 3;
            });

            yOffset = Math.max(yOffset + 5, tempContactY + 0);
            doc.setDrawColor(...gray300);
            doc.setLineWidth(0.5);
            doc.line(margin, yOffset, pageWidth - margin, yOffset);

            // --- Receipt Details Section ---
            let leftColYOffset = yOffset + 12;
            doc.setFontSize(10);
            doc.setTextColor(...defaultTextColor);

            doc.setFont("Helvetica", "bold");
            doc.text("Invoice No:", margin, leftColYOffset);
            doc.setFont("Helvetica", "normal");
            doc.setFontSize(12);
            doc.setTextColor(...black);
            const slNoText = `${service.invoice?.invoice_no || "N/A"}`;
            doc.text(
                slNoText,
                margin + doc.getTextWidth("Invoice No:") + 2,
                leftColYOffset
            );
            doc.setDrawColor(...gray400);
            doc.setLineDash([1, 1]);
            doc.line(
                margin + doc.getTextWidth("Invoice No:") + 2,
                leftColYOffset + 2,
                margin +
                doc.getTextWidth("Invoice No:") +
                5 +
                doc.getTextWidth(slNoText),
                leftColYOffset + 2
            );
            doc.setLineDash();

            leftColYOffset += 8;
            doc.setFont("Helvetica", "bold");
            doc.setFontSize(10);
            doc.text("Received From:", margin, leftColYOffset);
            doc.setFont("Helvetica", "normal");
            const receivedFromText = service.invoice?.name || "N/A";
            const maxTextWidth =
                pageWidth / 2 -
                margin -
                doc.getTextWidth("Received From:") -
                10;
            const splitReceivedFrom = doc.splitTextToSize(
                receivedFromText,
                maxTextWidth
            );
            doc.text(
                splitReceivedFrom,
                margin + doc.getTextWidth("Received From:") + 5,
                leftColYOffset
            );
            doc.setDrawColor(...gray400);
            doc.setLineDash([1, 1]);
            doc.line(
                margin + doc.getTextWidth("Received From:") + 5,
                leftColYOffset + 2,
                margin +
                doc.getTextWidth("Received From:") +
                5 +
                doc.getTextWidth(splitReceivedFrom[0]),
                leftColYOffset + 2
            );
            doc.setLineDash();
            leftColYOffset += 4 * splitReceivedFrom.length;

            leftColYOffset += 4;
            doc.setFont("Helvetica", "bold");
            doc.text("Purpose:", margin, leftColYOffset);
            doc.setFont("Helvetica", "normal");
            const purposeText = `${service.invoice?.details || "N/A"}`;
            const splitPurpose = doc.splitTextToSize(purposeText, maxTextWidth);
            doc.text(
                splitPurpose,
                margin + doc.getTextWidth("Purpose:") + 5,
                leftColYOffset
            );
            doc.setDrawColor(...gray400);
            doc.setLineDash([1, 1]);
            doc.line(
                margin + doc.getTextWidth("Purpose:") + 5,
                leftColYOffset + 2,
                margin +
                doc.getTextWidth("Purpose:") +
                5 +
                doc.getTextWidth(splitPurpose[0]),
                leftColYOffset + 2
            );
            doc.setLineDash();
            leftColYOffset += 4 * splitPurpose.length;

            let rightColYOffset = yOffset + 12;
            doc.setFont("Helvetica", "bold");
            doc.setFontSize(10);
            const dateTextRight = prettifyDate(service.issueDate) || "N/A";
            const dateValueX =
                pageWidth - margin - doc.getTextWidth(dateTextRight);
            const dateLabelX = dateValueX - doc.getTextWidth("Date:") - 3;
            doc.text("Date:", dateLabelX, rightColYOffset);
            doc.setFont("Helvetica", "normal");
            doc.text(dateTextRight, dateValueX, rightColYOffset);
            doc.setDrawColor(...gray400);
            doc.setLineDash([1, 1]);
            doc.line(
                dateValueX,
                rightColYOffset + 2,
                pageWidth - margin,
                rightColYOffset + 2
            );
            doc.setLineDash();

            rightColYOffset += 8;
            const serviceTypeText = `${service.invoice?.service_type || "N/A"}`;
            const serviceTypeValueX =
                pageWidth - margin - doc.getTextWidth(serviceTypeText);
            const serviceTypeLabelX =
                serviceTypeValueX - doc.getTextWidth("Type:") - 15;
            doc.setFont("Helvetica", "bold");
            doc.text("Type:", serviceTypeLabelX, rightColYOffset);
            doc.setFont("Helvetica", "normal");
            doc.text(serviceTypeText, serviceTypeValueX - 10, rightColYOffset);
            doc.setDrawColor(...gray400);
            doc.setLineDash([1, 1]);
            doc.line(
                dateValueX,
                rightColYOffset + 2,
                pageWidth - margin,
                rightColYOffset + 2
            );
            doc.setLineDash();

            yOffset = Math.max(leftColYOffset + 12, rightColYOffset + 12);
            doc.setFontSize(10);
            doc.setTextColor(...defaultTextColor);

            doc.setFont("Helvetica", "bold");
            doc.text("Payment Method:", margin, yOffset);
            doc.setFont("Helvetica", "normal");
            const paymentMethodText = service.invoice?.payment_method || "N/A";
            doc.text(
                paymentMethodText,
                margin + doc.getTextWidth("Payment Method:") + 5,
                yOffset
            );
            doc.setDrawColor(...gray400);
            doc.setLineDash([1, 1]);
            doc.line(
                margin + doc.getTextWidth("Payment Method:") + 5,
                yOffset + 2,
                margin +
                doc.getTextWidth("Payment Method:") +
                5 +
                doc.getTextWidth(paymentMethodText),
                yOffset + 2
            );
            doc.setLineDash();

            const refX = margin + 70;
            doc.setFont("Helvetica", "bold");
            doc.text("Reference:", refX, yOffset);
            doc.setFont("Helvetica", "normal");
            const refText = service.invoice?.transaction_id || "N/A";
            doc.text(
                refText,
                refX + doc.getTextWidth("Reference:") + 5,
                yOffset
            );
            doc.setLineDash([1, 1]);
            doc.line(
                refX + doc.getTextWidth("Reference:") + 5,
                yOffset + 2,
                refX +
                doc.getTextWidth("Reference:") +
                5 +
                doc.getTextWidth(refText),
                yOffset + 2
            );
            doc.setLineDash();

            const bankX = refX + 60;
            doc.setFont("Helvetica", "bold");
            doc.text("Bank:", bankX, yOffset);
            doc.setFont("Helvetica", "normal");
            const bankText = service.invoice?.method_name || "N/A";
            doc.text(bankText, bankX + doc.getTextWidth("Bank:") + 5, yOffset);
            doc.setLineDash([1, 1]);
            doc.line(
                bankX + doc.getTextWidth("Bank:") + 5,
                yOffset + 2,
                bankX +
                doc.getTextWidth("Bank:") +
                5 +
                doc.getTextWidth(bankText),
                yOffset + 2
            );
            doc.setLineDash();

            yOffset += 6;
            doc.setDrawColor(...gray300);
            doc.setLineWidth(0.2);
            doc.line(margin, yOffset, pageWidth - margin, yOffset);

            yOffset += 10;
            const colWidth = (pageWidth - 2 * margin - 10) / 2;

            doc.setFont("Helvetica", "normal");
            doc.setFontSize(10);
            doc.setTextColor(...defaultTextColor);
            doc.text("Amount", margin, yOffset);

            let currentAmountY = yOffset + 8;
            const totalText = `Total: ${service.invoice?.total || "0"} BDT`;
            const paidText = `Paid: ${service.invoice?.paid || "0"} BDT`;
            const dueText = `Due: ${service.invoice?.due || "0"} BDT`;
            const amountWidth = Math.max(
                doc.getTextWidth(totalText),
                doc.getTextWidth(paidText),
                doc.getTextWidth(dueText)
            );
            const amountX = margin + (colWidth - amountWidth) / 2;
            doc.setDrawColor(...black);
            doc.setLineWidth(0.5);
            doc.roundedRect(margin, currentAmountY - 5, colWidth, 24, 3, 3);
            doc.setFontSize(10);
            doc.text(totalText, amountX, currentAmountY);
            doc.text(paidText, amountX, currentAmountY + 6);
            doc.text(dueText, amountX, currentAmountY + 12);

            let currentWordsY = yOffset + 8;
            doc.setFontSize(10);
            doc.text("Amount (In Words)", margin + colWidth + 10, yOffset);

            const isZero =
                parseFloat(service.invoice?.total || 0) === 0 &&
                parseFloat(service.invoice?.paid || 0) === 0 &&
                parseFloat(service.invoice?.due || 0) === 0;
            const maxWordsWidth = colWidth - 10;
            let wordsLines = [];
            let lineHeight = 4;
            if (isZero) {
                wordsLines = doc.splitTextToSize(
                    "Zero Taka Only",
                    maxWordsWidth
                );
            } else {
                const totalWords =
                    parseFloat(service.invoice?.total || 0) === 0
                        ? "zero"
                        : numberToWords.toWords(service.invoice?.total || 0);
                const paidWords =
                    parseFloat(service.invoice?.paid || 0) === 0
                        ? "zero"
                        : numberToWords.toWords(service.invoice?.paid || 0);
                const dueWords =
                    parseFloat(service.invoice?.due || 0) === 0
                        ? "zero"
                        : numberToWords.toWords(service.invoice?.due || 0);
                // Capitalize first letter of each dynamic value
                const capitalizedTotalWords = totalWords.charAt(0).toUpperCase() + totalWords.slice(1);
                const capitalizedPaidWords = paidWords.charAt(0).toUpperCase() + paidWords.slice(1);
                const capitalizedDueWords = dueWords.charAt(0).toUpperCase() + dueWords.slice(1);
                const totalLine = `Total: ${capitalizedTotalWords} Taka`;
                const paidLine = `Paid: ${capitalizedPaidWords} Taka`;
                const dueLine = `Due: ${capitalizedDueWords} Taka`;
                wordsLines = [
                    ...doc.splitTextToSize(totalLine, maxWordsWidth),
                    ...doc.splitTextToSize(paidLine, maxWordsWidth),
                    ...doc.splitTextToSize(dueLine, maxWordsWidth),
                ];
            }
            const wordsBoxHeight = wordsLines.length * lineHeight + 10;
            const wordsX = margin + colWidth + 15;
            doc.setDrawColor(...black);
            doc.setLineWidth(0.5);
            doc.roundedRect(
                margin + colWidth + 10,
                currentWordsY - 5,
                colWidth,
                wordsBoxHeight,
                3,
                3
            );
            doc.setFont("Helvetica", "bold");
            doc.setFontSize(7);
            wordsLines.forEach((line, index) => {
                doc.text(line, wordsX, currentWordsY + 3 + index * lineHeight);
            });

            // --- QR Code and RECEIVED BY Section ---
            // Move RECEIVED BY section 100px (26.46mm) below current position
            yOffset =
                Math.max(
                    currentAmountY + 20,
                    currentWordsY + wordsBoxHeight + 8,
                    pageHeight - margin - 45
                ) + 46.46; // Add 100px (26.46mm) to the original yOffset

            const qrSize = 25; // 25mm x 25mm
            const qrX = margin; // Left-aligned
            const qrY = yOffset - qrSize - 2; // Above the border
            const receivedText = "RECEIVED BY";
            const receivedWidth = doc.getTextWidth(receivedText);
            const receivedX = pageWidth - margin - receivedWidth; // Right-aligned
            const receivedY = yOffset + 5; // Below the border

            // Draw full-width line above RECEIVED BY
            doc.setDrawColor(...gray300);
            doc.setLineWidth(0.5);
            doc.line(margin, yOffset, pageWidth - margin, yOffset);

            // Draw RECEIVED BY text
            doc.setFontSize(8);
            doc.setTextColor(...defaultTextColor);
            doc.text(receivedText, receivedX, receivedY);

            // Add QR code above the border
            const qrLink =
                service.invoice?.qrLink ||
                window.location.origin +
                "/service/status/" +
                service.invoice?.invoice_no;
            try {
                console.log("Generating QR code for link:", qrLink);
                const qrBase64 = await QRCode.toDataURL(qrLink, {
                    width: 100,
                    margin: 1,
                });
                console.log("QR base64 length:", qrBase64.length);
                doc.addImage(qrBase64, "PNG", qrX, qrY, qrSize, qrSize);
                console.log(
                    `QR code added at (${qrX}, ${qrY}), size ${qrSize}x${qrSize}`
                );
            } catch (error) {
                console.error("QR Code generation/rendering failed:", error);
                doc.setFont("Helvetica", "normal");
                doc.setFontSize(8);
                doc.setTextColor(...defaultTextColor);
                doc.text("QR Code Unavailable", qrX, qrY + qrSize / 2);
            }
        };

        if (used_for === "USER") {
            // Generate and download Debit Voucher
            await createAndDownloadPDF(
                "Debit Voucher",
                `debit_voucher_${service.invoice.invoice_no || "N/A"}.pdf`,
                generateDebitVoucher
            );
        } else if (used_for === "AGENT") {
            // Generate and download Money Receipt
            await createAndDownloadPDF(
                "Money Receipt",
                `money_receipt_${service.invoice.invoice_no || "N/A"}.pdf`,
                generateMoneyReceipt
            );
        }
    };

    const downloadExcel = async () => {
        // if (isDownloading) return; // Prevent multiple clicks
        setIsDownloading(true);

        try {
            const filters = {
                searchKeyword,
                filteredService,
                filteredType,
                filteredStatus,
                filteredType1,
                filteredType2,
            };

            const response = await axios.get(route("service.export"), {
                params: filters,
            });
            const services = response.data.services || [];

            if (!services.length) {
                alert("No services data available to export.");
                return;
            }

            const prettifyDate1 = (dateString) => {
                const date = new Date(dateString);
                const months = [
                    "Jan",
                    "Feb",
                    "Mar",
                    "Apr",
                    "May",
                    "Jun",
                    "Jul",
                    "Aug",
                    "Sep",
                    "Oct",
                    "Nov",
                    "Dec",
                ];
                const day = date.getDate().toString().padStart(2, "0");
                const month = months[date.getMonth()];
                const year = date.getFullYear().toString().slice(-2);
                return `${day}-${month}-${year}`;
            };

            const ws = XLSX.utils.json_to_sheet(
                services.map((service) => {
                    const serviceType = service.service;
                    const commonFields = {
                        ID: service.id || "N/A",
                        "Issue Date": service.issueDate
                            ? prettifyDate1(service.issueDate)
                            : "N/A",
                        "Client / Company Name": service.client?.name || "N/A",
                        "Vendor / Company Name": service.vendor?.name || "N/A",
                        "Pax Name": service.customerName || "N/A",
                        "Service Type": serviceType || "N/A",
                        Notes: service.remarks || "N/A",
                        "Reviewed By": service.reviewer?.name || "N/A",
                        Status: service.status || "N/A",
                    };

                    if (filteredService === "All") {
                        return {
                            ...commonFields,
                            "Mobile No":
                                serviceType === "Visa"
                                    ? service.mobileNo || "N/A"
                                    : "N/A",
                            "Passport No":
                                serviceType === "Visa"
                                    ? service.passportNo || "N/A"
                                    : "N/A",
                            "Passport Type":
                                serviceType === "Visa"
                                    ? service.passportType || "N/A"
                                    : "N/A",
                            "Visa Country":
                                serviceType === "Visa"
                                    ? service.visaCountry || "N/A"
                                    : "N/A",
                            "Country":
                                serviceType === "Visa"
                                    ? service.visaCountry || "N/A"
                                    : "N/A",
                            "Visa Type":
                                serviceType === "Visa"
                                    ? service.visaType || "N/A"
                                    : "N/A",
                            Cost:
                                serviceType === "Visa" ||
                                    serviceType === "Flight"
                                    ? service.cost || 0
                                    : 0,
                            Sale:
                                serviceType === "Visa" ? service.sale || 0 : 0,
                            Profit:
                                serviceType === "Visa"
                                    ? service.profit || 0
                                    : 0,
                            "Client Payment Amount":
                                serviceType === "Visa"
                                    ? service.payment_amount || 0
                                    : 0,
                            "Client Payment Status":
                                serviceType === "Visa"
                                    ? service.payment_status || "N/A"
                                    : "N/A",
                            "Vendor Payment Amount":
                                serviceType === "Visa"
                                    ? service.payment_amount_vendor || 0
                                    : 0,
                            "Vendor Payment Status":
                                serviceType === "Visa"
                                    ? service.payment_status_vendor || "N/A"
                                    : "N/A",
                            PaxType:
                                serviceType === "Visa"
                                    ? service.paxType || "N/A"
                                    : "N/A",
                            PaxTypeName:
                                serviceType === "Visa"
                                    ? service.paxTypeName || "N/A"
                                    : "N/A",
                            "Ticket No":
                                serviceType === "Flight"
                                    ? service.ticket_no || "N/A"
                                    : "N/A",
                            PNR:
                                serviceType === "Flight"
                                    ? service.pnr || "N/A"
                                    : "N/A",
                            "Travel Date":
                                serviceType === "Flight"
                                    ? service.travel_date
                                        ? prettifyDate1(service.travel_date)
                                        : "N/A"
                                    : "N/A",
                            Airlines:
                                serviceType === "Flight"
                                    ? service.airlines || "N/A"
                                    : "N/A",
                            Cabin:
                                serviceType === "Flight"
                                    ? service.cabin || "N/A"
                                    : "N/A",
                            "Travel Section":
                                serviceType === "Flight"
                                    ? service.sector || "N/A"
                                    : "N/A",
                            "Base Fare":
                                serviceType === "Flight"
                                    ? service.baseFare || 0
                                    : 0,
                            "Gross Fare":
                                serviceType === "Flight"
                                    ? service.grossFare || 0
                                    : 0,
                            "Cost Price":
                                serviceType === "Flight"
                                    ? service.cost || 0
                                    : 0,
                            "Sell Price":
                                serviceType === "Flight"
                                    ? service.sale || 0
                                    : 0,
                            "All Profit":
                                serviceType === "Flight"
                                    ? service.profit || 0
                                    : 0,
                            "Taxes & Sub Charges":
                                serviceType === "Flight"
                                    ? service.penalty || 0
                                    : 0,
                            Discount:
                                serviceType === "Flight"
                                    ? service.gross_profit || 0
                                    : 0,
                            Commission:
                                serviceType === "Flight" ? service.com || 0 : 0,
                            "Total Amount":
                                serviceType === "Flight"
                                    ? service.final_cost || 0
                                    : 0,
                            "Invoice/Bill Status":
                                serviceType === "Flight"
                                    ? service.billStatus || "N/A"
                                    : "N/A",
                        };
                    }

                    if (filteredService === "Visa" || filteredService === "Flight") {
                        return {
                            ...commonFields,
                            "Mobile No": service.mobileNo || "N/A",
                            "Passport No": service.passportNo || "N/A",
                            "Passport Type": service.passportType || "N/A",
                            "Visa Country": service.visaCountry || "N/A",
                            "Visa Type": service.visaType || "N/A",
                            "Country": service.visaCountry || "N/A",
                            Cost: service.cost || 0,
                            Sale: service.sale || 0,
                            Profit: service.profit || 0,
                            "Client Payment Amount":
                                service.payment_amount || 0,
                            "Client Payment Status":
                                service.payment_status || "N/A",
                            "Vendor Payment Amount":
                                service.payment_amount_vendor || 0,
                            "Vendor Payment Status":
                                service.payment_status_vendor || "N/A",
                            PaxType: service.paxType || "N/A",
                            PaxTypeName: service.paxTypeName || "N/A",
                        };
                    }

                    if (filteredService === "Flight") {
                        return {
                            ...commonFields,
                            "Ticket No": service.ticket_no || "N/A",
                            PNR: service.pnr || "N/A",
                            "Travel Date": service.travel_date
                                ? prettifyDate1(service.travel_date)
                                : "N/A",
                            Airlines: service.airlines || "N/A",
                            Cabin: service.cabin || "N/A",
                            "Visa Country": service.visaCountry || "N/A",
                            "Country": service.visaCountry || "N/A",
                            "Travel Section": service.sector || "N/A",
                            "Base Fare": service.baseFare || 0,
                            "Gross Fare": service.grossFare || 0,
                            "Cost Price": service.cost || 0,
                            "Sell Price": service.sale || 0,
                            "All Profit": service.profit || 0,

                            "Taxes & Sub Charges": service.penalty || 0,
                            Discount: service.gross_profit || 0,
                            Commission: service.com || 0,
                            "Total Amount": service.final_cost || 0,
                            "Invoice/Bill Status": service.billStatus || "N/A",
                        };
                    }

                    return commonFields;
                })
            );

            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Services");

            const excelBuffer = XLSX.write(wb, {
                bookType: "xlsx",
                type: "array",
            });
            const blob = new Blob([excelBuffer], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", "service_report.xlsx");

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Error downloading Excel:", error);
            // alert("Failed to download Excel file. Please try again.");
        } finally {
            setIsDownloading(false);
        }
    };

    const paymentCounts = services.data.reduce(
        (acc, service) => {
            if (service.payment_status === "Paid") acc.paid++;
            else if (service.payment_status === "Not Paid") acc.notPaid++;
            else if (service.payment_status === "Partial Paid")
                acc.partialPaid++;
            return acc;
        },
        { paid: 0, notPaid: 0, partialPaid: 0 }
    );

function calculateDaysFromNow(dateString) {
  const givenDate = new Date(dateString);
  const today = new Date();
  givenDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const diffInMs = today - givenDate;
  return Math.floor(diffInMs / (1000 * 60 * 60 * 24));
}

function formatDuration(days) {
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30);
  const remainingDays = days % 30;

  let result = '';
  if (years > 0) result += `${years}Y`;
  if (months > 0) result += `${months}M`;
  if (remainingDays > 0 || result === '') result += `${remainingDays}D`;

  return result;
}


    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Service
                </h2>
            }
        >
            <Head title="Service" />

            <div className="py-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex flex-col space-y-4">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                applyFilters();
                            }}
                        >
                            <div className="flex space-x-3 items-center mb-1">
                                <input
                                    id="searchKeyword"
                                    type="text"
                                    name="searchKeyword"
                                    value={searchKeyword}
                                    className="block w-full h-9 border-gray-300 rounded-md shadow-sm px-2"
                                    placeholder="Search with ID, Client / Company Name, Vendor / Company Name, Pax Name, Passport No, Mobile No "
                                    onChange={handleSearchChange}
                                />
                                <Link
                                    type="button"
                                    href={route("service.create")}
                                    className="bg-blue-500 text-xs font-bold text-white uppercase px-4 h-9 rounded-md flex items-center justify-center"
                                >
                                    Issue
                                </Link>

                                {auth.user && auth.user.role === "ADMIN" && (
                                    <button
                                        type="button"
                                        className="rounded-full bg-red-500 p-2 flex items-center justify-center"
                                        onClick={async () => {
                                            try {
                                                const response =
                                                    await axios.post(
                                                        "/api/fetch-bookings"
                                                    );
                                                if (response.status === 200) {
                                                    alert(
                                                        "Data uploaded successfully!"
                                                    );
                                                }
                                            } catch (error) {
                                                console.error(
                                                    "Error uploading data:",
                                                    error.response ||
                                                    error.message
                                                );
                                                alert(
                                                    "Failed to upload data. Please try again."
                                                );
                                            }
                                        }}
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="h-5 w-5 text-white"
                                            viewBox="0 0 640 512"
                                        >
                                            <path
                                                fill="#ffffff"
                                                d="M0 336c0 79.5 64.5 144 144 144h368c70.7 0 128-57.3 128-128 0-61.9-44-113.6-102.4-125.4 4.1-10.7 6.4-22.4 6.4-34.6 0-53-43-96-96-96-19.7 0-38.1 6-53.3 16.2C367 64.2 315.3 32 256 32 167.6 32 96 103.6 96 192c0 2.7 .1 5.4 .2 8.1C40.2 219.8 0 273.2 0 336z"
                                            />
                                        </svg>
                                    </button>
                                )}

                                <button
                                    type="button"
                                    className="rounded-full bg-green-500 p-2 flex items-center justify-center"
                                    onClick={() => downloadExcel()}
                                    disabled={isDownloading}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        className="h-5 w-5 text-white"
                                    >
                                        <path
                                            strokeWidth="2"
                                            d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2"
                                        />
                                        <path
                                            strokeWidth="2"
                                            d="M7 11l5 5l5 -5"
                                        />
                                        <path strokeWidth="2" d="M12 4l0 15" />
                                    </svg>
                                </button>
                            </div>

                            {auth.user.role !== "AGENT" && (
                                <div className="grid grid-cols-6 gap-4 items-end">
                                    <div className="col-span-1">
                                        <label
                                            htmlFor="serviceType"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Service Type
                                        </label>
                                        <select
                                            id="serviceType"
                                            name="serviceType"
                                            className="block w-full h-9 border-gray-300 rounded-md shadow-sm"
                                            value={filteredService}
                                            onChange={handleServiceChange}
                                        >
                                            <option value="" disabled>
                                                Select Service
                                            </option>
                                            <option value="All">All</option>
                                            <option value="Visa">Visa</option>
                                            <option value="Flight">
                                                Ticketing
                                            </option>
                                        </select>
                                    </div>

                                    <div className="col-span-1">
                                        <label
                                            htmlFor="visaType"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Visa/Flight Type
                                        </label>
                                        <select
                                            id="visaType"
                                            name="visaType"
                                            className="block w-full h-9 border-gray-300 rounded-md shadow-sm"
                                            value={filteredType}
                                            onChange={handleTypeChange}
                                        >
                                            <option value="" disabled>
                                                Select Type
                                            </option>
                                            <option value="All">All</option>
                                            <option value="Group">Group</option>
                                            <option value="Family">
                                                Family
                                            </option>
                                        </select>
                                    </div>

                                    <div className="col-span-1">
                                        <label
                                            htmlFor="visaStatus"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Visa/Flight Status
                                        </label>
                                        <select
                                            id="visaStatus"
                                            name="visaStatus"
                                            className="block w-full h-9 border-gray-300 rounded-md shadow-sm"
                                            value={filteredStatus}
                                            onChange={handleStatusChange}
                                        >
                                            <option value="" disabled>
                                                Status
                                            </option>
                                            <option value="All">All</option>
                                            <option value="PENDING">
                                                PENDING
                                            </option>
                                            <option value="APPROVED">
                                                APPROVED
                                            </option>
                                            <option value="REJECTED">
                                                REJECTED
                                            </option>
                                        </select>
                                    </div>

                                    <div className="col-span-1">
                                        <label
                                            htmlFor="clientStatus"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Client Status
                                        </label>
                                        <select
                                            id="clientStatus"
                                            name="clientStatus"
                                            className="block w-full h-9 border-gray-300 rounded-md shadow-sm"
                                            value={filteredType1}
                                            onChange={handleTypeChange1}
                                        >
                                            <option value="" disabled>
                                                Select Type
                                            </option>
                                            <option value="All">All</option>
                                            <option value="Paid">Paid</option>
                                            <option value="Partial Paid">
                                                Partial Paid
                                            </option>
                                            <option value="Not Paid">
                                                Not Paid
                                            </option>
                                        </select>
                                    </div>

                                    <div className="col-span-1">
                                        <label
                                            htmlFor="vendorStatus"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Vendor Status
                                        </label>
                                        <select
                                            id="vendorStatus"
                                            name="vendorStatus"
                                            className="block w-full h-9 border-gray-300 rounded-md shadow-sm"
                                            value={filteredType2}
                                            onChange={handleTypeChange2}
                                        >
                                            <option value="" disabled>
                                                Select Type
                                            </option>
                                            <option value="All">All</option>
                                            <option value="Paid">Paid</option>
                                            <option value="Partial Paid">
                                                Partial Paid
                                            </option>
                                            <option value="Not Paid">
                                                Not Paid
                                            </option>
                                        </select>
                                    </div>

                                    <div className="col-span-1 flex items-end">
                                        <button
                                            className="bg-green-500 text-xs font-bold text-white uppercase w-full h-9 rounded-md"
                                            type="submit"
                                        >
                                            Apply
                                        </button>
                                    </div>
                                </div>
                            )}
                        </form>
                    </div>

                    {auth.user.role !== "AGENT" && (
                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-5">
                            <div className="flex flex-row">
                                {services.data.length > 0 ? (
                                    <>
                                        <div className="p-6 text-gray-900 w-1/2">
                                            <p className="font-bold">
                                                Client Status Count
                                            </p>
                                            <p className="text-1xl">
                                                Paid: {paymentCounts.paid}
                                            </p>
                                            <p className="text-1xl">
                                                Not Paid:{" "}
                                                {paymentCounts.notPaid}
                                            </p>
                                            <p className="text-1xl">
                                                Partial Paid:{" "}
                                                {paymentCounts.partialPaid}
                                            </p>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex items-center justify-center w-full h-full">
                                        <h3 className="text-center">No data</h3>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-5">
                        <div className="p-6 text-gray-900">
                            {services.data.length > 0 ? (
                                <div className="overflow-x-auto overflow-y-auto h-70vh">
                                    <table className="w-full bg-white border border-gray-300 table-auto">
                                        <thead className="bg-white sticky top-[-1px] z-[1]">
                                            <tr>
                                                <th className="py-2 px-4 border-b text-center">
                                                    ID
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Issue Date
                                                </th>
                                                 <th className="py-2 px-4 border-b text-center">
                                                    Duration
                                                </th>
                                                {filteredService ===
                                                    "Flight" && (
                                                        <>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Travel Date
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Travel Sector
                                                            </th>
                                                        </>
                                                    )}
                                                <th className="py-2 px-4 border-b text-center">
                                                    Client / Company Name
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Vendor / Company Name
                                                </th>

                                                <th className="py-2 px-4 border-b text-center">
                                                    Pax Name
                                                </th>
                                                <th className="py-2 px-4 border-b text-center">
                                                    Invoice No
                                                </th>

                                                {(filteredService === "Visa" ||
                                                    filteredService ===
                                                    "All") && (
                                                        <>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Country
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Passport No
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Mobile No
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Service Type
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
                                                                Client Payment
                                                                Amount
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Client Payment
                                                                Status
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Vendor Payment
                                                                Amount
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Vendor Payment
                                                                Status
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Pax Type
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Family/Group Name
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Note
                                                            </th>
                                                            {auth.user.role ===
                                                                "ACCOUNTANT" && (
                                                                    <th className="py-2 px-4 border-b text-center">
                                                                        Added By
                                                                    </th>
                                                                )}
                                                            {auth.user.role ===
                                                                "USER" && (
                                                                    <th className="py-2 px-4 border-b text-center">
                                                                        Reviewed By
                                                                    </th>
                                                                )}
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Ledger Status
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Visa Status
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Customer Paid
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Customer Due
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-right">
                                                                Action
                                                            </th>
                                                        </>
                                                    )}
                                                {filteredService ===
                                                    "Flight" && (
                                                        <>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Country
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Ticket No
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
                                                                Base Fare
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Gross Fare
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Cost
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Sell Price
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Profit
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Taxes & Sub Charges
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Discount
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Commission
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Total Amount
                                                            </th>
                                                            <th className="py-2 px-4 border-b text-center">
                                                                Invoice/Bill Status
                                                            </th>
                                                        </>
                                                    )}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {services.data.map(
                                                (service, index) => (
                                                    <tr key={index}>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {service.id}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {prettifyDate(
                                                                service.issueDate ||
                                                                "N/A"
                                                            )}
                                                        </td>
                                                        <td
                                                        className={`px-2 py-1 text-center sm:px-4 sm:py-2 lg:px-8 lg:py-4 text-xs sm:text-sm ${
                                                            !service.issueDate
                                                            ? 'text-[#444A6D]'
                                                            : calculateDaysFromNow(service.issueDate) <= 5
                                                            ? 'text-green-500'
                                                            : calculateDaysFromNow(service.issueDate) <= 30
                                                            ? 'text-yellow-500'
                                                            : 'text-red-500'
                                                        }`}
                                                        >
                                                        {!service.issueDate ? (
                                                            'N/A'
                                                        ) : (
                                                            <span
                                                            className={`px-2 py-1 rounded border inline-block ${
                                                                calculateDaysFromNow(service.issueDate) <= 5
                                                                ? 'border-green-500 bg-green-50'
                                                                : calculateDaysFromNow(service.issueDate) <= 30
                                                                ? 'border-yellow-500 bg-yellow-50'
                                                                : 'border-red-500 bg-red-50'
                                                            }`}
                                                            >
                                                            {formatDuration(calculateDaysFromNow(service.issueDate))}
                                                            </span>
                                                        )}
                                                        </td>



                                                        {filteredService ===
                                                            "Flight" && (
                                                                <>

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
                                                                </>
                                                            )}
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {service.client
                                                                ?.name || "N/A"}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {service.vendor
                                                                ?.name || "N/A"}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {service.customerName ||
                                                                "N/A"}
                                                        </td>
                                                        <td className="py-2 px-4 border-b text-center">
                                                            {service.invoice?service.invoice.invoice_no:'N/A' ||
                                                                "N/A"}
                                                        </td>
                                                        {(filteredService ===
                                                            "Visa" ||
                                                            filteredService ===
                                                            "All") && (
                                                                <>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {service.visaCountry || "N/A"}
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
                                                                        {service.cost
                                                                            .toString()
                                                                            .replace(
                                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                                ","
                                                                            )}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {service.sale
                                                                            .toString()
                                                                            .replace(
                                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                                ","
                                                                            )}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {service.profit
                                                                            .toString()
                                                                            .replace(
                                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                                ","
                                                                            )}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {service.payment_amount
                                                                            .toString()
                                                                            .replace(
                                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                                ","
                                                                            )}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        <div
                                                                            className={`inline-block ${service.payment_status ===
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
                                                                        {service.payment_amount_vendor
                                                                            .toString()
                                                                            .replace(
                                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                                ","
                                                                            )}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        <div
                                                                            className={`inline-block ${service.payment_status_vendor ===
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
                                                                    {auth.user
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
                                                                            className={`inline-block ${service.status ===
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
                                                                            className={`inline-block ${service.visa_status ===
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
                                                                    <td className="py-2 px-4 border-b text-right">
                                                                        <div className="ms-3 relative">
                                                                            <Dropdown>
                                                                                <Dropdown.Trigger>
                                                                                    <span className="inline-flex rounded-md z-[-1]">
                                                                                        <button
                                                                                            type="button"
                                                                                            className="text-gray-500 bg-white hover:text-gray-700 focus:outline-none transition ease-in-out duration-150"
                                                                                        >
                                                                                            <span className="mr-1 text-lg font-bold">
                                                                                                ⋮
                                                                                            </span>
                                                                                        </button>
                                                                                    </span>
                                                                                </Dropdown.Trigger>

                                                                                <Dropdown.Content>
                                                                                    <Dropdown.Link
                                                                                        href={`${route(
                                                                                            "service.edit",
                                                                                            {
                                                                                                id: service.id,
                                                                                            }
                                                                                        )}?type=show`}
                                                                                        className="text-blue-500"
                                                                                    >
                                                                                        View
                                                                                        Details
                                                                                    </Dropdown.Link>
                                                                                    {service.status ===
                                                                                        "PENDING" &&
                                                                                        (auth
                                                                                            .user
                                                                                            .role ===
                                                                                            "USER" ||
                                                                                            auth
                                                                                                .user
                                                                                                .role ===
                                                                                            "ADMIN" ||
                                                                                            auth
                                                                                                .user
                                                                                                .role ===
                                                                                            "AGENT") && (
                                                                                            <Dropdown.Link
                                                                                                href={`${route(
                                                                                                    "service.edit",
                                                                                                    {
                                                                                                        id: service.id,
                                                                                                    }
                                                                                                )}?type=edit`}
                                                                                                as="button"
                                                                                                className="text-yellow-500"
                                                                                            >
                                                                                                Edit
                                                                                            </Dropdown.Link>
                                                                                        )}
                                                                                    {service.status ===
                                                                                        "PENDING" &&
                                                                                        (auth
                                                                                            .user
                                                                                            .role ===
                                                                                            "ACCOUNTANT" ||
                                                                                            auth
                                                                                                .user
                                                                                                .role ===
                                                                                            "ADMIN") && (
                                                                                            <Dropdown.Link
                                                                                                onClick={(
                                                                                                    event
                                                                                                ) =>
                                                                                                    confirmServiceApproval(
                                                                                                        event,
                                                                                                        service.id
                                                                                                    )
                                                                                                }
                                                                                                className="text-green-500"
                                                                                            >
                                                                                                Approve
                                                                                            </Dropdown.Link>
                                                                                        )}
                                                                                    {auth
                                                                                        .user
                                                                                        .role ===
                                                                                        "AGENT" && (
                                                                                            <Dropdown.Link
                                                                                                onClick={(
                                                                                                    event
                                                                                                ) =>
                                                                                                    generate_invoice(
                                                                                                        event,
                                                                                                        service,
                                                                                                        "AGENT"
                                                                                                    )
                                                                                                }
                                                                                                className="text-black-500"
                                                                                            >
                                                                                                Download
                                                                                                Receipt
                                                                                            </Dropdown.Link>
                                                                                        )}
                                                                                    {(auth
                                                                                        .user
                                                                                        .role ===
                                                                                        "USER" && service.client.name === 'B2C') && (
                                                                                            <Dropdown.Link
                                                                                                onClick={(
                                                                                                    event
                                                                                                ) =>
                                                                                                    generate_invoice(
                                                                                                        event,
                                                                                                        service,
                                                                                                        "USER"
                                                                                                    )
                                                                                                }
                                                                                                className="text-black-500"
                                                                                            >
                                                                                                Download
                                                                                                Voucher
                                                                                            </Dropdown.Link>
                                                                                        )}
                                                                                    {auth
                                                                                        .user
                                                                                        .role ===
                                                                                        "USER" && service.client.name === 'B2C' &&
                                                                                        service.visa_status ===
                                                                                        "PENDING" && (
                                                                                            <Dropdown.Link
                                                                                                onClick={(
                                                                                                    event
                                                                                                ) =>
                                                                                                    confirm_service_status_change(
                                                                                                        event,
                                                                                                        service.id,
                                                                                                        "SUBMITTED"
                                                                                                    )
                                                                                                }
                                                                                                className="text-green-500"
                                                                                            >
                                                                                                Submit
                                                                                            </Dropdown.Link>
                                                                                        )}
                                                                                    {auth
                                                                                        .user
                                                                                        .role ===
                                                                                        "USER" && service.client.name === 'B2C' &&
                                                                                        service.visa_status ===
                                                                                        "SUBMITTED" && (
                                                                                            <Dropdown.Link
                                                                                                onClick={(
                                                                                                    event
                                                                                                ) =>
                                                                                                    confirm_service_status_change(
                                                                                                        event,
                                                                                                        service.id,
                                                                                                        "APPROVED"
                                                                                                    )
                                                                                                }
                                                                                                className="text-green-500"
                                                                                            >
                                                                                                Approve
                                                                                            </Dropdown.Link>
                                                                                        )}
                                                                                    {auth
                                                                                        .user
                                                                                        .role ===
                                                                                        "USER" && service.client.name === 'B2C' &&
                                                                                        service.visa_status ===
                                                                                        "SUBMITTED" && (
                                                                                            <Dropdown.Link
                                                                                                onClick={(
                                                                                                    event
                                                                                                ) =>
                                                                                                    confirm_service_status_change(
                                                                                                        event,
                                                                                                        service.id,
                                                                                                        "REJECTED"
                                                                                                    )
                                                                                                }
                                                                                                className="text-red-500"
                                                                                            >
                                                                                                Reject
                                                                                            </Dropdown.Link>
                                                                                        )}
                                                                                    {auth
                                                                                        .user
                                                                                        .role ===
                                                                                        "AGENT" && (
                                                                                            <Dropdown.Link
                                                                                                onClick={() =>
                                                                                                    window.open(
                                                                                                        route(
                                                                                                            "service.status",
                                                                                                            service
                                                                                                                .invoice
                                                                                                                .invoice_no
                                                                                                        ),
                                                                                                        "_blank",
                                                                                                        "noopener,noreferrer"
                                                                                                    )
                                                                                                }
                                                                                                className="text-green-500"
                                                                                            >
                                                                                                Open
                                                                                                Status
                                                                                                Page
                                                                                            </Dropdown.Link>
                                                                                        )}
                                                                                    {service.status ===
                                                                                        "PENDING" &&
                                                                                        auth
                                                                                            .user
                                                                                            .role ===
                                                                                        "ADMIN" && (
                                                                                            <Dropdown.Link
                                                                                                onClick={(
                                                                                                    event
                                                                                                ) =>
                                                                                                    confirmServiceRejection(
                                                                                                        event,
                                                                                                        service.id
                                                                                                    )
                                                                                                }
                                                                                                className="text-red-400"
                                                                                            >
                                                                                                Reject
                                                                                            </Dropdown.Link>
                                                                                        )}
                                                                                    {service.status ===
                                                                                        "PENDING" &&
                                                                                        (auth
                                                                                            .user
                                                                                            .role ===
                                                                                            "USER" ||
                                                                                            auth
                                                                                                .user
                                                                                                .role ===
                                                                                            "ADMIN") && (
                                                                                            <Dropdown.Link
                                                                                                onClick={(
                                                                                                    event
                                                                                                ) =>
                                                                                                    confirmServiceDeletion(
                                                                                                        event,
                                                                                                        service.id
                                                                                                    )
                                                                                                }
                                                                                                className="text-red-500"
                                                                                            >
                                                                                                Delete
                                                                                            </Dropdown.Link>
                                                                                        )}
                                                                                </Dropdown.Content>
                                                                            </Dropdown>
                                                                        </div>
                                                                    </td>
                                                                </>
                                                            )}
                                                        {filteredService ===
                                                            "Flight" && (
                                                                <>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {service.visaCountry || "N/A"}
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
                                                                        {service.baseFare
                                                                            ?.toString()
                                                                            .replace(
                                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                                ","
                                                                            ) ||
                                                                            "N/A"}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {service.grossFare
                                                                            ?.toString()
                                                                            .replace(
                                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                                ","
                                                                            ) ||
                                                                            "N/A"}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {service.cost
                                                                            .toString()
                                                                            .replace(
                                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                                ","
                                                                            )}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {service.sale
                                                                            .toString()
                                                                            .replace(
                                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                                ","
                                                                            )}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {service.profit
                                                                            .toString()
                                                                            .replace(
                                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                                ","
                                                                            )}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {service.penalty
                                                                            ?.toString()
                                                                            .replace(
                                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                                ","
                                                                            ) ||
                                                                            "N/A"}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {service.gross_profit
                                                                            .toString()
                                                                            .replace(
                                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                                ","
                                                                            )}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {service.com
                                                                            ?.toString()
                                                                            .replace(
                                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                                ","
                                                                            ) ||
                                                                            "N/A"}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {service.final_cost
                                                                            .toString()
                                                                            .replace(
                                                                                /\B(?=(\d{3})+(?!\d))/g,
                                                                                ","
                                                                            )}
                                                                    </td>
                                                                    <td className="py-2 px-4 border-b text-center">
                                                                        {service.billStatus ||
                                                                            "N/A"}
                                                                    </td>
                                                                </>
                                                            )}
                                                    </tr>
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <h3 className="text-center">No data</h3>
                            )}
                            {services.data.length > 0 && (
                                <div className="flex justify-between items-center mt-4">
                                    <button
                                        className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${!services.prev_page_url
                                            ? "opacity-50 cursor-not-allowed"
                                            : ""
                                            }`}
                                        onClick={() => {
                                            if (services.prev_page_url) {
                                                const url = new URL(
                                                    services.prev_page_url
                                                );
                                                const params =
                                                    new URLSearchParams(
                                                        url.search
                                                    );
                                                router.get(
                                                    route("service.index"),
                                                    Object.fromEntries(params),
                                                    {
                                                        preserveState: true,
                                                        replace: true,
                                                    }
                                                );
                                            }
                                        }}
                                        disabled={!services.prev_page_url}
                                    >
                                        Previous
                                    </button>
                                    <div className="flex space-x-2">
                                        {Array.from(
                                            { length: services.last_page },
                                            (_, i) => i + 1
                                        ).map((page) => {
                                            if (
                                                page === 1 ||
                                                page === 2 ||
                                                page === 3 ||
                                                page === 4 ||
                                                page === 5 ||
                                                page === 6 ||
                                                page === 7 ||
                                                page === 8 ||
                                                page === 9 ||
                                                page === services.last_page ||
                                                page === services.current_page
                                            ) {
                                                return (
                                                    <button
                                                        key={page}
                                                        className={`px-3 py-1 rounded ${page ===
                                                            services.current_page
                                                            ? "bg-blue-500 text-white"
                                                            : "bg-gray-200 hover:bg-gray-300"
                                                            }`}
                                                        onClick={() => {
                                                            const url = new URL(
                                                                services.path
                                                            );
                                                            url.searchParams.set(
                                                                "page",
                                                                page
                                                            );
                                                            url.searchParams.set(
                                                                "searchKeyword",
                                                                searchKeyword
                                                            );
                                                            url.searchParams.set(
                                                                "filteredService",
                                                                filteredService
                                                            );
                                                            url.searchParams.set(
                                                                "filteredType",
                                                                filteredType
                                                            );
                                                            url.searchParams.set(
                                                                "filteredStatus",
                                                                filteredStatus
                                                            );
                                                            url.searchParams.set(
                                                                "filteredType1",
                                                                filteredType1
                                                            );
                                                            url.searchParams.set(
                                                                "filteredType2",
                                                                filteredType2
                                                            );

                                                            router.get(
                                                                route(
                                                                    "service.index"
                                                                ),
                                                                Object.fromEntries(
                                                                    url.searchParams
                                                                ),
                                                                {
                                                                    preserveState: true,
                                                                    replace: true,
                                                                }
                                                            );
                                                        }}
                                                    >
                                                        {page}
                                                    </button>
                                                );
                                            }
                                            if (page === 10) {
                                                return (
                                                    <span
                                                        key="ellipsis"
                                                        className="px-3 py-1 text-gray-500"
                                                    >
                                                        ...
                                                    </span>
                                                );
                                            }
                                            return null;
                                        })}
                                    </div>
                                    <button
                                        className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${!services.next_page_url
                                            ? "opacity-50 cursor-not-allowed"
                                            : ""
                                            }`}
                                        onClick={() => {
                                            if (services.next_page_url) {
                                                const url = new URL(
                                                    services.next_page_url
                                                );
                                                const params =
                                                    new URLSearchParams(
                                                        url.search
                                                    );
                                                router.get(
                                                    route("service.index"),
                                                    Object.fromEntries(params),
                                                    {
                                                        preserveState: true,
                                                        replace: true,
                                                    }
                                                );
                                            }
                                        }}
                                        disabled={!services.next_page_url}
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <Modal show={confirmingServiceDeletion} onClose={closeModal}>
                <form onSubmit={deleteService} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Are you sure you want to delete the service?
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Once the service is deleted, all of its resources and
                        data will be permanently deleted. Please confirm you
                        would like to permanently delete the service.
                    </p>
                    <div className="mt-6">
                        <TextInput
                            id="serviceId"
                            type="text"
                            name="serviceId"
                            value={data.serviceId}
                            className="mt-1 block w-3/4 hidden"
                            placeholder="Service Id"
                            disabled
                        />
                    </div>
                    <div className="mt-6 flex justify-end">
                        <SecondaryButton onClick={closeModal}>
                            Cancel
                        </SecondaryButton>
                        <DangerButton className="ms-3" disabled={processing}>
                            Delete Service
                        </DangerButton>
                    </div>
                </form>
            </Modal>
            <Modal show={confirmingServiceApproval} onClose={closeApproveModal}>
                <form onSubmit={approveService} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Are you sure you want to approve the service?
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Once the service is approved, it can't be undone. Please
                        confirm you would like to approve the service.
                    </p>
                    <div className="mt-6">
                        <TextInput
                            id="serviceId"
                            type="text"
                            name="serviceId"
                            value={data.serviceId}
                            className="mt-1 block w-3/4 hidden"
                            placeholder="Service Id"
                            disabled
                        />
                    </div>
                    <div className="mt-6 flex justify-end">
                        <SecondaryButton onClick={closeApproveModal}>
                            Cancel
                        </SecondaryButton>
                        <PrimaryButton
                            className="ms-3 bg-green-500"
                            disabled={processing}
                        >
                            Approve
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
            <Modal show={confirmingServiceRejection} onClose={closeRejectModal}>
                <form onSubmit={rejectService} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Are you sure you want to reject the service?
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Once the service is rejected, it can't be undone. Please
                        confirm you would like to reject the service.
                    </p>
                    <div className="mt-6">
                        <TextInput
                            id="serviceId"
                            type="text"
                            name="serviceId"
                            value={data.serviceId}
                            className="mt-1 block w-3/4 hidden"
                            placeholder="Service Id"
                            disabled
                        />
                    </div>
                    <div className="mt-6 flex justify-end">
                        <SecondaryButton onClick={closeRejectModal}>
                            Cancel
                        </SecondaryButton>
                        <DangerButton
                            className="ms-3 bg-green-500"
                            disabled={processing}
                        >
                            Reject
                        </DangerButton>
                    </div>
                </form>
            </Modal>

            <Modal
                show={confirmingServiceStatusChange}
                onClose={closeServiceStatusChangeModal}
            >
                <form onSubmit={changeServiceStatus} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Are you sure you want to change the service status?
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Once the service is changed, it can't be undone. Please
                        confirm you would like to change the service status.
                    </p>
                    <div className="mt-6">
                        <TextInput
                            id="serviceId"
                            type="text"
                            name="serviceId"
                            value={data.serviceId}
                            className="mt-1 block w-3/4 hidden"
                            placeholder="Service Id"
                            disabled
                        />
                    </div>
                    <div className="mt-6 flex justify-end">
                        <SecondaryButton
                            onClick={closeServiceStatusChangeModal}
                        >
                            Cancel
                        </SecondaryButton>
                        <DangerButton
                            className="ms-3 bg-green-500"
                            disabled={processing}
                        >
                            Yes
                        </DangerButton>
                    </div>
                </form>
            </Modal>
            {/* download modal */}
            <Modal show={isDownloading} onClose={() => setIsDownloading(false)}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Preparing Download
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Please wait while we prepare your Excel file for
                        download...
                    </p>
                    <div className="mt-6 flex justify-center">
                        <div
                            className="rounded-full h-10 w-10 border-b-2 border-gray-900"
                            style={{
                                animation: "spin 1s linear infinite",
                                WebkitAnimation: "spin 1s linear infinite",
                            }}
                        ></div>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
