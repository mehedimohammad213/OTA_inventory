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

    const prettifyDate = (date) => {
        return new Date(date).toLocaleString("en-US", {
            day: "2-digit",
            month: "2-digit",
            year: "2-digit",
        });
    };

    // const generate_invoice = (event, service) => {

    const generate_invoice = (event, service) => {
        event.preventDefault();

        // Helper function to create and download a PDF
        const createAndDownloadPDF = (title, filename, contentGenerator) => {
            const doc = new jsPDF();
            contentGenerator(doc);
            doc.save(filename);
        };

        // Function to generate the Debit Voucher PDF
        const generateDebitVoucher = (doc) => {
            const pageWidth = doc.internal.pageSize.getWidth();
            const margin = 20; // ~p-6 (24px ~ 6mm)
            let yOffset = margin;
            const defaultTextColor = [31, 41, 55]; // text-gray-800 for main text
            const greyTextColor = [75, 85, 99]; // text-gray-600 for contact info
            const darkGreyTextColor = [55, 65, 81]; // text-gray-700 for labels

            // --- Header Section ---
            // Company Name (Left)
            doc.setFont("Helvetica", "bold");
            doc.setFontSize(12);
            doc.setTextColor(
                defaultTextColor[0],
                defaultTextColor[1],
                defaultTextColor[2]
            );
            doc.text("NAVIGATOR TOURISM", margin, yOffset); // Adjusted Y for better alignment

            // Title (Center with black background)
            const titleText = "Debit Voucher";

            doc.setFont("Helvetica", "bold"); // Ensure bold for title
            doc.setFontSize(10); // Slightly smaller for better fit in background
            const titleWidth = doc.getTextWidth(titleText);
            const titlePadding = 5; // Reduced padding
            const titleHeight = 8; // Estimated height of text + padding
            const titleX = (pageWidth - titleWidth) / 2.1;

            doc.setFillColor(0, 0, 0); // bg-black
            doc.roundedRect(
                titleX - titlePadding,
                yOffset - titleHeight / 2 - 1,
                titleWidth + 2 * titlePadding,
                titleHeight,
                4,
                4,
                "F"
            ); // Adjust y for vertical centering
            doc.setTextColor(255, 255, 255); // text-white
            doc.text(titleText, titleX, yOffset + 0.4); // Adjust y to center text in rect

            // Contact Info (Right)
            doc.setFont("Helvetica", "normal");
            doc.setFontSize(9); // text-xs, slightly smaller for more lines
            doc.setTextColor(
                greyTextColor[0],
                greyTextColor[1],
                greyTextColor[2]
            );
            const contactLines = [
                "Phone: 01319866334, 01726460277",
                "Website: www.navigatortourism.com",
                "Email: info@navigatortourism.com",
                "Email: accounts@navigatortourism.com",
                "1/3 Eskaton Garden, Ramna, Dhaka-1000",
            ];
            const contactX = pageWidth - margin; // Start from right margin
            let tempContactY = yOffset - 12; // Start above company name

            contactLines.forEach((line) => {
                const line_width = doc.getTextWidth(line);
                doc.text(line, contactX - line_width, tempContactY); // Align right
                tempContactY += 4.5; // Line height
            });

            // --- Paid To and Date Section ---
            yOffset = Math.max(yOffset + 22, tempContactY + 5); // Ensure enough space after header

            doc.setFontSize(11); // text-base
            doc.setFont("Helvetica", "bold");
            doc.setTextColor(
                darkGreyTextColor[0],
                darkGreyTextColor[1],
                darkGreyTextColor[2]
            );

            // Paid To
            const paidToLabel = "Paid To:";
            doc.text(paidToLabel, 18, yOffset - 1);
            const paidToText = service.vendor?.name || "N/A";
            const paidToBoxX = 16 + doc.getTextWidth(paidToLabel) + 5; // Space after label
            const paidToBoxWidth = 50; // Fixed width for consistency
            const paidToBoxHeight = 8; // Consistent height
            doc.setDrawColor(156, 163, 175); // border-gray-400
            doc.rect(paidToBoxX, yOffset - 6, paidToBoxWidth, paidToBoxHeight); // Adjust y for vertical centering
            doc.setFont("Helvetica", "normal");
            doc.setTextColor(
                defaultTextColor[0],
                defaultTextColor[1],
                defaultTextColor[2]
            ); // Back to default text color
            doc.text(paidToText, paidToBoxX + 2, yOffset - 1, {
                maxWidth: paidToBoxWidth - 4,
                align: "left",
            });

            // Date
            const dateLabel = "Date:";
            const dateBoxX = pageWidth - 10 - 60;
            const dateBoxWidth = 50;
            doc.setFont("Helvetica", "bold");
            doc.setTextColor(
                darkGreyTextColor[0],
                darkGreyTextColor[1],
                darkGreyTextColor[2]
            );
            doc.text(
                dateLabel,
                dateBoxX - doc.getTextWidth(dateLabel) - 1.5,
                yOffset - 1
            ); // Position label to the left of box
            doc.setFont("Helvetica", "normal");
            const dateText = prettifyDate(service.issueDate) || "N/A";
            doc.setDrawColor(156, 163, 175);
            doc.rect(dateBoxX, yOffset - 6, dateBoxWidth, paidToBoxHeight); // Adjust y for vertical centering
            doc.setTextColor(
                defaultTextColor[0],
                defaultTextColor[1],
                defaultTextColor[2]
            );
            doc.text(dateText, dateBoxX + 2, yOffset - 1, {
                maxWidth: dateBoxWidth - 4,
                align: "left",
            });

            // --- Table of Particulars ---
            yOffset += 15; // mt-4 for table start
            doc.autoTable({
                startY: yOffset,
                head: [["Particulars", "Taka", "P/s"]],
                body: [
                    [
                        service.service || "N/A",
                        `BDT ${service.cost || "0"}`,
                        "",
                    ],
                    ...[...Array(5)].map(() => ["", "", ""]), // Additional empty rows for structure
                ],
                theme: "grid",
                styles: {
                    font: "Helvetica",
                    fontSize: 10,
                    cellPadding: 2,
                    textColor: darkGreyTextColor, // Text color for table body
                    lineColor: [107, 114, 128], // border-gray-500 for table lines
                    lineWidth: 0.1,
                    minCellHeight: 8, // Slightly reduced min cell height
                    valign: "middle", // Vertically align text in middle
                    halign: "left",
                },
                headStyles: {
                    fillColor: [229, 231, 235], // bg-gray-200
                    textColor: darkGreyTextColor,
                    fontStyle: "bold",
                    minCellHeight: 8,
                },
                columnStyles: {
                    0: { halign: "left", cellWidth: 100 }, // Ensure Particulars has enough width
                    1: { halign: "right", cellWidth: 40 }, // Taka column width
                    2: { halign: "right", cellWidth: 40 }, // P/s column width
                },
                // Hook to potentially adjust column widths after table creation (if needed)
                didDrawPage: (data) => {
                    // If you need to make dynamic adjustments after the page is drawn
                },
            });
            yOffset = doc.autoTable.previous?.finalY || yOffset + 60; // Get exact Y after table

            // --- Total and Total Amount in Words ---
            yOffset += 5; // Small margin after table
            doc.setFont("Helvetica", "bold");
            doc.setFontSize(11);
            doc.setTextColor(
                darkGreyTextColor[0],
                darkGreyTextColor[1],
                darkGreyTextColor[2]
            );

            // Total Label and Amount
            doc.text("Total:", 13, yOffset);
            doc.text(`BDT ${service.cost || "0"}.00`, 2 + 23, yOffset); // Align with Taka column

            // Total Amount in Words
            const amountInWordsLabel = "Total amount in words:";
            const amountInWords = service.cost
                ? numberToWords.toWords(service.cost)
                : "Zero";
            const amountInWordsText = `${amountInWordsLabel} ${amountInWords} Taka only`;

            doc.setFont("Helvetica", "normal"); // Normal font for actual words
            doc.setFontSize(11); // Smaller font for words if long
            doc.setTextColor(
                defaultTextColor[0],
                defaultTextColor[1],
                defaultTextColor[2]
            );

            const maxWordsWidth =
                pageWidth -
                margin -
                (margin +
                    40 +
                    doc.getTextWidth(`BDT ${service.cost || "0"}.00`) +
                    10); // Space available for words
            const splitWords = doc.splitTextToSize(
                amountInWordsText,
                maxWordsWidth
            ); // Split if too long

            let wordsY = yOffset;
            if (splitWords.length > 1) {
                // If text wraps, adjust position
                wordsY -= (splitWords.length - 1) * 3; // Move up for multi-line
            }

            doc.text(
                splitWords,
                pageWidth - margin - doc.getTextWidth(splitWords[0]),
                wordsY
            ); // Align right, adjust for potential multi-line

            // --- Signatures ---
            yOffset = Math.max(
                yOffset + 30,
                doc.internal.pageSize.getHeight() - margin - 10
            ); // Push to bottom, ensure enough space
            // Ensure signature labels don't get cut off by pushing yOffset further up if needed
            const signatureLineHeight = 10; // Space for the line
            const labelOffset = 7; // Offset for label below the line

            const signatureCount = 4;
            const totalSignatureAreaWidth = pageWidth - 2 * margin;
            const spaceBetweenSignatures = 10; // Adjustable space between each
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
            doc.setTextColor(
                darkGreyTextColor[0],
                darkGreyTextColor[1],
                darkGreyTextColor[2]
            );
            doc.setDrawColor(0, 0, 0); // Black for signature lines
            doc.setLineWidth(0.2); // Thin line

            signatureLabels.forEach((label, idx) => {
                const currentX =
                    margin +
                    idx * (effectiveSignatureWidth + spaceBetweenSignatures);
                const labelWidth = doc.getTextWidth(label);
                const labelX =
                    currentX + (effectiveSignatureWidth - labelWidth) / 2; // Center label under line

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
        const generateMoneyReceipt = (doc) => {
            const pageWidth = doc.internal.pageSize.getWidth();
            const margin = 20; // p-8 (32px ~ 8mm)
            let yOffset = margin - 5; // Reduced top margin
            const defaultTextColor = [55, 65, 81]; // text-gray-700
            const blue800 = [0, 0, 0]; // text-blue-800
            const gray600 = [75, 85, 99]; // text-gray-600
            const gray300 = [209, 213, 219]; // border-gray-300
            const gray400 = [156, 163, 175]; // border-gray-400
            const black = [0, 0, 0]; // text-black

            // --- Header Section ---
            // Company Name (Top-Left)
            doc.setFont("Helvetica", "bold");
            doc.setFontSize(14); // Reduced font size
            doc.setTextColor(blue800[0], blue800[1], blue800[2]); // text-blue-800
            doc.text("NAVIGATOR TOURISM", margin, yOffset);

            // Title (Centered)
            const titleText = "MONEY RECEIPT";
            const titleWidth = doc.getTextWidth(titleText);
            doc.setFontSize(12); // Reduced font size
            doc.text(titleText, (pageWidth - titleWidth) / 2, yOffset);

            // Contact Info (Top-Right, separate lines)
            yOffset += 0; // No additional space
            doc.setFont("Helvetica", "normal");
            doc.setFontSize(8); // Reduced font size
            doc.setTextColor(gray600[0], gray600[1], gray600[2]);
            const contactLines = [
                "Phone: +88 01933989333, +88 02 226600275",
                "Website: www.navigatortourism.com",
                "Email: accounts@navigatortourism.com",
                "Y.S. Sakanari Garden, Romina, Dhaka-1200, Bangladesh",
                "Email: info@navigatortourism.com",
            ];
            let tempContactY = yOffset; // Start at updated yOffset
            contactLines.forEach((line) => {
                const lineWidth = doc.getTextWidth(line);
                doc.text(line, pageWidth - margin - lineWidth, tempContactY);
                tempContactY += 3; // Reduced line spacing
            });

            // Border Below Header
            yOffset = Math.max(yOffset + 5, tempContactY + 0); // Minimal spacing
            doc.setDrawColor(gray300[0], gray300[1], gray300[2]); // border-gray-300
            doc.setLineWidth(0.5); // border-b-2
            doc.line(margin, yOffset, pageWidth - margin, yOffset);

            // --- Receipt Details Section ---
            let leftColYOffset = yOffset + 12; // Increased space below divider to ~30px
            doc.setFontSize(10); // Reduced font size for details
            doc.setTextColor(
                defaultTextColor[0],
                defaultTextColor[1],
                defaultTextColor[2]
            );

            // Left Column (SL No., Received From, Purpose)
            doc.setFont("Helvetica", "bold");
            doc.text("SL No.:", margin, leftColYOffset);
            doc.setFont("Helvetica", "normal");
            doc.setFontSize(12); // Reduced from 14
            doc.setTextColor(black[0], black[1], black[2]);
            const slNoText = `${service.id || "N/A"}`;
            doc.text(
                slNoText,
                margin + doc.getTextWidth("SL No.:") + 5,
                leftColYOffset
            );
            doc.setDrawColor(gray400[0], gray400[1], gray400[2]);
            doc.setLineDash([1, 1]);
            doc.line(
                margin + doc.getTextWidth("SL No.:") + 5,
                leftColYOffset + 2,
                margin +
                    doc.getTextWidth("SL No.:") +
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
            const receivedFromText = service.customerName || "N/A";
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
            doc.setDrawColor(gray400[0], gray400[1], gray400[2]);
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
            const purposeText = `${service.service || "N/A"}`;
            const splitPurpose = doc.splitTextToSize(purposeText, maxTextWidth);
            doc.text(
                splitPurpose,
                margin + doc.getTextWidth("Purpose:") + 5,
                leftColYOffset
            );
            doc.setDrawColor(gray400[0], gray400[1], gray400[2]);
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

            // Right Column (Date, Invoice No.) immediately below divider, aligned right
            let rightColYOffset = yOffset + 12; // Align with divider, including 30px space
            doc.setFont("Helvetica", "bold");
            doc.setFontSize(10);
            const dateTextRight = prettifyDate(service.issueDate) || "N/A";
            const dateValueX =
                pageWidth - margin - doc.getTextWidth(dateTextRight); // Right-aligned value
            const dateLabelX = dateValueX - doc.getTextWidth("Date:") - 10; // Increased gap to 10 units
            doc.text("Date:", dateLabelX, rightColYOffset);
            doc.setFont("Helvetica", "normal");
            doc.text(dateTextRight, dateValueX, rightColYOffset);
            doc.setDrawColor(gray400[0], gray400[1], gray400[2]);
            doc.setLineDash([1, 1]);
            doc.line(
                dateValueX,
                rightColYOffset + 2,
                pageWidth - margin,
                rightColYOffset + 2
            ); // Underline to right margin
            doc.setLineDash();

            rightColYOffset += 8;
            const invoiceText = `${service.id || "N/A"}`;
            const invoiceValueX =
                pageWidth - margin - doc.getTextWidth(invoiceText); // Right-aligned value
            const invoiceLabelX =
                invoiceValueX - doc.getTextWidth("Invoice No.:") - 10; // Increased gap to 10 units
            doc.setFont("Helvetica", "bold");
            doc.text("Invoice No.:", invoiceLabelX, rightColYOffset);
            doc.setFont("Helvetica", "normal");
            doc.text(invoiceText, invoiceValueX, rightColYOffset);
            doc.setDrawColor(gray400[0], gray400[1], gray400[2]);
            doc.setLineDash([1, 1]);
            doc.line(
                invoiceValueX,
                rightColYOffset + 2,
                pageWidth - margin,
                rightColYOffset + 2
            ); // Underline to right margin
            doc.setLineDash();

            // --- Payment Method Section ---
            yOffset = Math.max(leftColYOffset + 12, rightColYOffset + 12); // Use max of left and right columns
            doc.setFontSize(10);
            doc.setTextColor(
                defaultTextColor[0],
                defaultTextColor[1],
                defaultTextColor[2]
            );

            doc.setDrawColor(gray400[0], gray400[1], gray400[2]);
            doc.rect(margin, yOffset - 3, 4, 4);
            doc.text("Cash", margin + 8, yOffset);

            yOffset += 6;
            doc.rect(margin, yOffset - 3, 4, 4);
            doc.text("Bank Cheque/Transfer", margin + 8, yOffset);
            doc.setTextColor(gray600[0], gray600[1], gray600[2]);
            const chqNoX = margin + 70;
            doc.text("CHQ NO.", chqNoX, yOffset);
            doc.setLineDash([1, 1]);
            doc.line(
                chqNoX + doc.getTextWidth("CHQ NO.") + 2,
                yOffset + 2,
                chqNoX + doc.getTextWidth("CHQ NO.") + 2 + 32,
                yOffset + 2
            );
            doc.setLineDash();

            const bankX = chqNoX + 60;
            doc.text("Bank", bankX, yOffset);
            doc.setLineDash([1, 1]);
            doc.line(
                bankX + doc.getTextWidth("Bank") + 2,
                yOffset + 2,
                bankX + doc.getTextWidth("Bank") + 2 + 32,
                yOffset + 2
            );
            doc.setLineDash();

            const chqDateX = bankX + 60;
            doc.text("CHQ Date", chqDateX, yOffset);
            doc.setLineDash([1, 1]);
            doc.line(
                chqDateX + doc.getTextWidth("CHQ Date") + 2,
                yOffset + 2,
                chqDateX + doc.getTextWidth("CHQ Date") + 2 + 27,
                yOffset + 2
            );
            doc.setLineDash();

            yOffset += 6;
            doc.setTextColor(
                defaultTextColor[0],
                defaultTextColor[1],
                defaultTextColor[2]
            );
            doc.setDrawColor(gray400[0], gray400[1], gray400[2]);
            doc.rect(margin, yOffset - 3, 4, 4);
            doc.text("Other", margin + 8, yOffset);

            yOffset += 6;
            doc.setDrawColor(gray300[0], gray300[1], gray300[2]);
            doc.setLineWidth(0.2);
            doc.line(margin, yOffset, pageWidth - margin, yOffset);

            // --- Amount Section ---
            yOffset += 10;
            const colWidth = (pageWidth - 2 * margin - 10) / 2;

            // Amount Box
            doc.setFont("Helvetica", "bold");
            doc.setFontSize(10); // Reduced font size
            doc.setTextColor(
                defaultTextColor[0],
                defaultTextColor[1],
                defaultTextColor[2]
            );
            doc.text("Amount", margin, yOffset);

            let currentAmountY = yOffset + 8; // Increased gap between label and box
            const amountText = `BDT ${String(service.sale || "0")}`;
            const amountWidth = doc.getTextWidth(amountText);
            const amountX = margin + (colWidth - amountWidth) / 2;
            doc.setDrawColor(black[0], black[1], black[2]);
            doc.setLineWidth(0.5);
            doc.roundedRect(margin, currentAmountY - 5, colWidth, 12, 3, 3);
            doc.setFontSize(12); // Reduced from 14
            doc.text(amountText, amountX, currentAmountY + 3);

            // Amount in Words Box
            let currentWordsY = yOffset + 8; // Match spacing with Amount
            doc.setFontSize(10);
            doc.text("Amount (In Words)", margin + colWidth + 10, yOffset);

            const amountInWords = service.sale
                ? numberToWords.toWords(service.sale)
                : "Zero";
            const wordsText = `${amountInWords} Taka only`;
            const wordsWidth = doc.getTextWidth(wordsText);
            const wordsX = margin + colWidth + 10 + (colWidth - wordsWidth) / 2; // Center the text
            doc.setDrawColor(black[0], black[1], black[2]);
            doc.setLineWidth(0.5);
            doc.roundedRect(
                margin + colWidth + 10,
                currentWordsY - 5,
                colWidth,
                12,
                3,
                3
            );
            doc.setFont("Helvetica", "bold"); // Set bold font
            doc.setFontSize(8); // Reduced font size
            doc.text(wordsText, wordsX, currentWordsY + 3); // Centered text

            // --- Received By Section ---
            yOffset = Math.max(
                currentAmountY + 20,
                currentWordsY + 20,
                doc.internal.pageSize.getHeight() - margin - 15
            );
            doc.setDrawColor(gray300[0], gray300[1], gray300[2]);
            doc.setLineWidth(0.5);
            doc.line(margin, yOffset, pageWidth - margin, yOffset);

            doc.setFontSize(8); // Reduced font size
            doc.setTextColor(
                defaultTextColor[0],
                defaultTextColor[1],
                defaultTextColor[2]
            );
            const receivedText = "RECEIVED BY";
            const receivedWidth = doc.getTextWidth(receivedText);
            doc.text(
                receivedText,
                pageWidth - margin - receivedWidth,
                yOffset + 5
            );
        };
        // Generate and download Debit Voucher
        createAndDownloadPDF(
            "Debit Voucher",
            `debit_voucher_${service.id || "N/A"}.pdf`,
            generateDebitVoucher
        );

        // Generate and download Money Receipt with increased delay
        // This delay is good to ensure the first PDF is fully handled by the browser
        setTimeout(() => {
            createAndDownloadPDF(
                "Money Receipt",
                `money_receipt_${service.id || "N/A"}.pdf`,
                generateMoneyReceipt
            );
        }, 1000); // Delay of 1 second (1000ms)
    };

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
                            "Sell Price":
                                serviceType === "Flight"
                                    ? service.sale || 0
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

                    if (filteredService === "Visa") {
                        return {
                            ...commonFields,
                            "Mobile No": service.mobileNo || "N/A",
                            "Passport No": service.passportNo || "N/A",
                            "Passport Type": service.passportType || "N/A",
                            "Visa Country": service.visaCountry || "N/A",
                            "Visa Type": service.visaType || "N/A",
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
                            "Travel Section": service.sector || "N/A",
                            "Base Fare": service.baseFare || 0,
                            "Gross Fare": service.grossFare || 0,
                            "Sell Price": service.sale || 0,
                            "Cost Price": service.cost || 0,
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
                                                Reservation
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
                                                {(filteredService === "Visa" ||
                                                    filteredService ===
                                                        "All") && (
                                                    <>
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
                                                        <th className="py-2 px-4 border-b text-right">
                                                            Action
                                                        </th>
                                                    </>
                                                )}
                                                {filteredService ===
                                                    "Flight" && (
                                                    <>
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
                                                            Sell Price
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
                                                        {(filteredService ===
                                                            "Visa" ||
                                                            filteredService ===
                                                                "All") && (
                                                            <>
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
                                                                    {service.payment_amount_vendor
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
                                                                                            "ADMIN") && (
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
                                                                                                service
                                                                                            )
                                                                                        }
                                                                                        className="text-green-500"
                                                                                    >
                                                                                        Invoice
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
                                                                    {service.sale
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
                                        className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${
                                            !services.prev_page_url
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
                                                        className={`px-3 py-1 rounded ${
                                                            page ===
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
                                        className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 ${
                                            !services.next_page_url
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
