import { useState, useEffect, useRef } from "react";
import { Head, useForm } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import graph from "../../../public/assets/graph.png";
import page from "../../../public/assets/page.png";
import pen from "../../../public/assets/pen.png";
import user from "../../../public/assets/user.png";
import shape from "../../../public/assets/shape.png";
import expance from "../../../public/assets/expance.png";
import collection from "../../../public/assets/collection.png";
import dues from "../../../public/assets/dues.png";
import payable from "../../../public/assets/payable.png";
import totalExpanse from "../../../public/assets/total-expanse.png";
import taka from "../../../public/assets/taka.png";
import takaSm from "../../../public/assets/taka-sm.png";
import download from "../../../public/assets/download.png";
import { RiArrowDropDownLine } from "react-icons/ri";

import takaBlue from "../../../public/assets/taka-blue.png"



export default function Dashboard({
    auth,
    totalClient,
    totalVendor,
    services,
    total_pending_service,
    total_approved_service,
    total_rejected_service,
    total_payable_amount,
    total_receivable_amount,
    total_expense,
    current_balance,
    visa_payable,
    visa_receivable,
    payable_vendor_wise,
    receivable_client_wise,
    expenses,
    total_submitted_service,
    clientDurations,
    vendorsData,
    transactions
}) {
  // Extract query parameters from URL
const queryParams = new URLSearchParams(window.location.search);
  const initialFrom = queryParams.get("from") || "";
  const initialTo = queryParams.get("to") || "";

  const parseDate = (dateStr) => {
    const date = new Date(dateStr);
    return isNaN(date) ? null : date;
  };

  const { data, setData, get, errors } = useForm({
    from: initialFrom,
    to: initialTo,
  });

  // Set default dates dynamically: today and one month ago
  const today = new Date(); // Current date and time (e.g., June 26, 2025, 1:06 PM +06)
  const oneMonthAgo = new Date(today);
  oneMonthAgo.setMonth(today.getMonth() - 1);
  const [from, setFrom] = useState(parseDate(initialFrom) || oneMonthAgo);
  const [to, setTo] = useState(parseDate(initialTo) || today);
  const [activePicker, setActivePicker] = useState(null);
  const [calendarDate, setCalendarDate] = useState(today);
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
  const [isYearDropdownOpen, setIsYearDropdownOpen] = useState(false);
  const [isMonthDropdownOpen, setIsMonthDropdownOpen] = useState(false);
  const [isSetupComplete, setIsSetupComplete] = useState(false); // Track setup completion

  const fromRef = useRef();
  const toRef = useRef();
  const yearDropdownRef = useRef();
  const monthDropdownRef = useRef();

  const filterServicesByDate = (services, fromDate, toDate) => {
    if (!fromDate || !toDate) return services;
    const startDate = new Date(fromDate);
    const endDate = new Date(toDate);
    endDate.setHours(23, 59, 59, 999);
    return services.filter((service) => {
      const serviceDate = new Date(service.serviceDate || service.issueDate);
      return serviceDate >= startDate && serviceDate <= endDate;
    });
  };

  useEffect(() => {
    if (data.from !== (from ? formatDate(from) : "") || data.to !== (to ? formatDate(to) : "")) {
      setData({ from: from ? formatDate(from) : "", to: to ? formatDate(to) : "" });
    }
  }, [from, to]);

  // [CHANGED] Enhanced setup with fallback navigation
useEffect(() => {
  if (!isSetupComplete && (!parseDate(initialFrom) || !parseDate(initialTo))) {
    console.log("Initial setup started, current data:", { from: data.from, to: data.to });
    const defaultFrom = formatDate(oneMonthAgo);
    const defaultTo = formatDate(today);
    console.log("Applying default dates:", defaultFrom, defaultTo);
    setData({ from: defaultFrom, to: defaultTo }, () => {
      console.log("State updated to (callback):", { from: data.from, to: data.to });
      // Force navigation immediately after state update
      get(route("dashboard", { from: defaultFrom, to: defaultTo }), {
        preserveState: true,
        preserveScroll: true,
        replace: true,
        onBefore: () => console.log("Before navigation to:", route("dashboard", { from: defaultFrom, to: defaultTo })),
        onSuccess: (page) => {
          console.log("Navigation successful, page data:", page.props);
          setFrom(new Date(defaultFrom));
          setTo(new Date(defaultTo));
          console.log("URL updated successfully to:", window.location.href);
          setIsSetupComplete(true); // Mark setup as complete only after success
        },
        onError: (errors) => {
          console.log("Error applying default filters:", errors);
          alert("Error applying default filters: " + Object.values(errors).join(", "));
          // Fallback to manual navigation
          console.log("Inertia failed, attempting manual navigation");
          window.location.href = route("dashboard", { from: defaultFrom, to: defaultTo });
        },
        onFinish: () => console.log("Inertia request finished, final URL:", window.location.href),
      });
    });
  }
}, [isSetupComplete, initialFrom, initialTo]);

  const formatDate = (date) => {
    if (!date || isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-CA");
  };

  const handleDateSelect = (date) => {
    if (!date) return;
    if (activePicker === "from") setFrom(date);
    else if (activePicker === "to") setTo(date);
    setActivePicker(null);
  };

const handleApply = () => {
  console.log("handleApply called with data:", data);
  if (!data.from || !data.to) {
    console.log("Invalid dates detected, data:", data);
    alert("Please select both start and end dates.");
    return;
  }
  if (new Date(data.to) < new Date(data.from)) {
    console.log("Date comparison failed: End date before start date");
    alert("End date cannot be before start date.");
    return;
  }
  console.log("Attempting to apply URL with:", { from: data.from, to: data.to });
  get(route("dashboard", { from: data.from, to: data.to }), {
    preserveState: true,
    preserveScroll: true,
    replace: true, // Force URL replacement
    onBefore: () => console.log("Before navigation to:", route("dashboard", { from: data.from, to: data.to })),
    onSuccess: (page) => {
      console.log("Navigation successful, page data:", page.props);
      setFrom(data.from ? new Date(data.from) : null);
      setTo(data.to ? new Date(data.to) : null);
      console.log("URL updated successfully to:", window.location.href);
    },
    onError: (errors) => {
      console.log("Error applying filters:", errors);
      alert("Error applying filters: " + Object.values(errors).join(", "));
      // Fallback to manual navigation
      console.log("Inertia failed, attempting manual navigation");
      window.location.href = route("dashboard", { from: data.from, to: data.to });
    },
    onFinish: () => console.log("Inertia request finished, final URL:", window.location.href),
  });
};

  // Fallback function to force default values
  const handleApplyWithDefaults = () => {
    const defaultFrom = formatDate(oneMonthAgo);
    const defaultTo = formatDate(today);
    console.log("Forcing navigation with defaults:", { from: defaultFrom, to: defaultTo });
    get(route("dashboard", { from: defaultFrom, to: defaultTo }), {
      preserveState: true,
      preserveScroll: true,
      replace: true, // Force URL replacement
      onBefore: () => console.log("Before navigation to:", route("dashboard", { from: defaultFrom, to: defaultTo })),
      onSuccess: () => {
        setFrom(new Date(defaultFrom));
        setTo(new Date(defaultTo));
        console.log("URL updated successfully to:", window.location.href);
      },
      onError: (errors) => {
        console.log("Error applying default filters:", errors);
        alert("Error applying default filters: " + Object.values(errors).join(", "));
        // [CHANGED] Fallback to manual navigation if Inertia fails
        console.log("Inertia failed, attempting manual navigation");
        window.location.href = route("dashboard", { from: defaultFrom, to: defaultTo });
      },
    });
  };

  const getDaysInMonth = (year, month) => {
    const date = new Date(year, month, 1);
    const days = [];
    const firstDay = date.getDay();
    const lastDay = new Date(year, month + 1, 0).getDate();
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= lastDay; i++) days.push(new Date(year, month, i));
    while (days.length < 42) days.push(null); // Pad to 6x7 grid
    return days;
  };

  const days = getDaysInMonth(selectedYear, selectedMonth);

  const prevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear((prev) => prev - 1);
    } else {
      setSelectedMonth((prev) => prev - 1);
    }
  };

  const nextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear((prev) => prev + 1);
    } else {
      setSelectedMonth((prev) => prev + 1);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        fromRef.current &&
        !fromRef.current.contains(event.target) &&
        toRef.current &&
        !toRef.current.contains(event.target)
      ) {
        setActivePicker(null);
      }
      if (
        yearDropdownRef.current &&
        !yearDropdownRef.current.contains(event.target)
      ) {
        setIsYearDropdownOpen(false);
      }
      if (
        monthDropdownRef.current &&
        !monthDropdownRef.current.contains(event.target)
      ) {
        setIsMonthDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const years = Array.from({ length: 31 }, (_, i) => 2000 + i);




    // Number formatting for currency
    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT" }).format(amount);

    // Filter services based on current from and to dates
    const filteredServices = filterServicesByDate(services, from, to);



    // Calculate payment stats for a given service type with filtered services
    const calculatePaymentStats = (services, serviceType) => {
        return services.reduce(
            (acc, service) => {
                if (service.service === serviceType) {
                    if (service.payment_status === "Paid") {
                        acc.paid += Math.floor(service?.sale || 0);
                        acc.paidCount++;
                    }
                    if (service.payment_status === "Not Paid") {
                        acc.notPaid += Math.floor(service?.sale || 0);
                        acc.notPaidCount++;
                    }
                    if (service.payment_status === "Partial Paid") {
                        acc.partialPaid += Math.floor(service?.sale || 0);
                        acc.partialPaidCount++;
                    }
                }
                return acc;
            },
            {
                paid: 0,
                notPaid: 0,
                partialPaid: 0,
                paidCount: 0,
                notPaidCount: 0,
                partialPaidCount: 0,
            }
        );
    };



    const totalSaleAmount = filteredServices.reduce((acc, service) => {
        if (service.service === "Visa") {
            return acc + Math.floor(service?.sale || 0);
        }
        return acc;
    }, 0);
    const totalSaleAmountt = filteredServices.reduce((acc, service) => {
        if (service.service === "Flight") {
            return acc + Math.floor(service?.sale || 0);
        }
        return acc;
    }, 0);
    

    const paymentCounts = calculatePaymentStats(filteredServices, "Visa");
    const paymentCountss = calculatePaymentStats(filteredServices, "Flight");




// Compute collections for APPROVED services with specific payment statuses
const b2bVisaCollections = services
  .filter(service => 
    (service.client?.name !== 'INDIVIDUAL' && service.client?.name !== 'B2C') && 
    service.service === 'Visa' && 
    service.status?.toUpperCase() === 'APPROVED' && 
    (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
  )
  .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

const individualVisaCollections = services
  .filter(service => 
    service.client?.name === 'INDIVIDUAL' && 
    service.service === 'Visa' && 
    service.status?.toUpperCase() === 'APPROVED' && 
    (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
  )
  .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

const b2cVisaCollections = services
  .filter(service => 
    service.client?.name === 'B2C' && 
    service.service === 'Visa' && 
    service.status?.toUpperCase() === 'APPROVED' && 
    (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
  )
  .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

const b2bFlightCollections = services
  .filter(service => 
    (service.client?.name !== 'INDIVIDUAL' && service.client?.name !== 'B2C') && 
    service.service === 'Flight' && 
    service.status?.toUpperCase() === 'APPROVED' && 
    (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
  )
  .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

const individualFlightCollections = services
  .filter(service => 
    service.client?.name === 'INDIVIDUAL' && 
    service.service === 'Flight' && 
    service.status?.toUpperCase() === 'APPROVED' && 
    (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
  )
  .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

const b2cFlightCollections = services
  .filter(service => 
    service.client?.name === 'B2C' && 
    service.service === 'Flight' && 
    service.status?.toUpperCase() === 'APPROVED' && 
    (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
  )
  .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

const b2bCombinedCollections = services
  .filter(service => 
    (service.client?.name !== 'INDIVIDUAL' && service.client?.name !== 'B2C') && 
    ['Visa', 'Flight'].includes(service.service) && 
    service.status?.toUpperCase() === 'APPROVED' && 
    (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
  )
  .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

const individualCombinedCollections = services
  .filter(service => 
    service.client?.name === 'INDIVIDUAL' && 
    ['Visa', 'Flight'].includes(service.service) && 
    service.status?.toUpperCase() === 'APPROVED' && 
    (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
  )
  .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

const b2cCombinedCollections = services
  .filter(service => 
    service.client?.name === 'B2C' && 
    ['Visa', 'Flight'].includes(service.service) && 
    service.status?.toUpperCase() === 'APPROVED' && 
    (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
  )
  .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

const totalVisaCollections = b2bVisaCollections + individualVisaCollections + b2cVisaCollections;
const totalFlightCollections = b2bFlightCollections + individualFlightCollections + b2cFlightCollections;
const totalCombinedCollections = b2bCombinedCollections + individualCombinedCollections + b2cCombinedCollections;



// Tab functionality


//Added number formatting function
const formatNumber = (number) => {
  return number.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

// Helper function to format duration
const formatDuration = (duration) => {
  if (duration === '-' || isNaN(duration)) return '-';
  const days = parseInt(duration, 10);
  if (days < 30) {
    return `${days}D`;
  }
  if (days === 30) return '1M';
  if (days >= 360) {
    const years = Math.floor(days / 360);
    const remainingDaysAfterYears = days % 360;
    const months = Math.floor(remainingDaysAfterYears / 30);
    const remainingDays = remainingDaysAfterYears % 30;
    const parts = [];
    if (years > 0) {
      parts.push(`${years}Y`);
    }
    if (months > 0) {
      parts.push(`${months}M`);
    }
    if (remainingDays > 0) {
      parts.push(`${remainingDays}D`);
    }
    return parts.join(' ');
  }
  const months = Math.floor(days / 30);
  const remainingDays = days % 30;
  if (remainingDays === 0) return `${months}M`;
  return `${months}M ${remainingDays}D`;
};


  const [activeTab, setActiveTab] = useState("Expense");
  const [collectionFilter, setCollectionFilter] = useState("All");
  const [payableFilter, setPayableFilter] = useState("All");
  const [duesFilter, setDuesFilter] = useState("All");
  const [payoutFilter, setPayoutFilter] = useState("All");
  // Calculate collections based on filter
  const calculateCollections = () => {
    const b2bVisaCollections = services
      .filter(service => 
        (service.client?.name !== 'INDIVIDUAL' && service.client?.name !== 'B2C') && 
        service.service === 'Visa' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const individualVisaCollections = services
      .filter(service => 
        service.client?.name === 'INDIVIDUAL' && 
        service.service === 'Visa' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const b2cVisaCollections = services
      .filter(service => 
        service.client?.name === 'B2C' && 
        service.service === 'Visa' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const b2bFlightCollections = services
      .filter(service => 
        (service.client?.name !== 'INDIVIDUAL' && service.client?.name !== 'B2C') && 
        service.service === 'Flight' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const individualFlightCollections = services
      .filter(service => 
        service.client?.name === 'INDIVIDUAL' && 
        service.service === 'Flight' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const b2cFlightCollections = services
      .filter(service => 
        service.client?.name === 'B2C' && 
        service.service === 'Flight' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const b2bCombinedCollections = services
      .filter(service => 
        (service.client?.name !== 'INDIVIDUAL' && service.client?.name !== 'B2C') && 
        ['Visa', 'Flight'].includes(service.service) && 
        service.status?.toUpperCase() === 'APPROVED' && 
        (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const individualCombinedCollections = services
      .filter(service => 
        service.client?.name === 'INDIVIDUAL' && 
        ['Visa', 'Flight'].includes(service.service) && 
        service.status?.toUpperCase() === 'APPROVED' && 
        (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const b2cCombinedCollections = services
      .filter(service => 
        service.client?.name === 'B2C' && 
        ['Visa', 'Flight'].includes(service.service) && 
        service.status?.toUpperCase() === 'APPROVED' && 
        (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    let totalB2B, totalB2C, totalIndividual;

    if (collectionFilter === "Visa") {
      totalB2B = b2bVisaCollections;
      totalB2C = b2cVisaCollections;
      totalIndividual = individualVisaCollections;
    } else if (collectionFilter === "Flight") {
      totalB2B = b2bFlightCollections;
      totalB2C = b2cFlightCollections;
      totalIndividual = individualFlightCollections;
    } else {
      totalB2B = b2bCombinedCollections;
      totalB2C = b2cCombinedCollections;
      totalIndividual = individualCombinedCollections;
    }

    const serviceTypes = collectionFilter === "All" ? ["Visa", "Flight"] : [collectionFilter];
    const filteredServices = services.filter(service =>
      serviceTypes.includes(service.service) &&
      service.status?.toUpperCase() === 'APPROVED' &&
      (service.payment_status === 'Paid' || service.payment_status === 'Partial Paid')
    );

    const tableData = filteredServices.map((service) => ({
      name: service.client?.name === 'INDIVIDUAL' ? 'INDIVIDUAL' :
            service.client?.name === 'B2C' ? 'B2C' : service.client?.name || 'Unknown',
      amount: (parseFloat(service.sale) || 0).toFixed(2),
    }));

    return {
      totalB2B: totalB2B.toFixed(2),
      totalB2C: b2cCombinedCollections.toFixed(2),
      totalIndividual: totalIndividual.toFixed(2),
      items: tableData,
    };
  };

  const calculateDues = () => {
    const b2bVisaDues = services
      .filter(service => 
        (service.client?.name !== 'INDIVIDUAL' && service.client?.name !== 'B2C') && 
        service.service === 'Visa' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Not Paid'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const individualVisaDues = services
      .filter(service => 
        service.client?.name === 'INDIVIDUAL' && 
        service.service === 'Visa' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Not Paid'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const b2cVisaDues = services
      .filter(service => 
        service.client?.name === 'B2C' && 
        service.service === 'Visa' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Not Paid'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const b2bFlightDues = services
      .filter(service => 
        (service.client?.name !== 'INDIVIDUAL' && service.client?.name !== 'B2C') && 
        service.service === 'Flight' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Not Paid'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const individualFlightDues = services
      .filter(service => 
        service.client?.name === 'INDIVIDUAL' && 
        service.service === 'Flight' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Not Paid'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const b2cFlightDues = services
      .filter(service => 
        service.client?.name === 'B2C' && 
        service.service === 'Flight' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Not Paid'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const b2bCombinedDues = services
      .filter(service => 
        (service.client?.name !== 'INDIVIDUAL' && service.client?.name !== 'B2C') && 
        ['Visa', 'Flight'].includes(service.service) && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Not Paid'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const individualCombinedDues = services
      .filter(service => 
        service.client?.name === 'INDIVIDUAL' && 
        ['Visa', 'Flight'].includes(service.service) && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Not Paid'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const b2cCombinedDues = services
      .filter(service => 
        service.client?.name === 'B2C' && 
        ['Visa', 'Flight'].includes(service.service) && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Not Paid'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    let totalB2B, totalB2C, totalIndividual;

    if (duesFilter === "Visa") {
      totalB2B = b2bVisaDues;
      totalB2C = b2cVisaDues;
      totalIndividual = individualVisaDues;
    } else if (duesFilter === "Flight") {
      totalB2B = b2bFlightDues;
      totalB2C = b2cFlightDues;
      totalIndividual = individualFlightDues;
    } else {
      totalB2B = b2bCombinedDues;
      totalB2C = b2cCombinedDues;
      totalIndividual = individualCombinedDues;
    }

    const serviceTypes = duesFilter === "All" ? ["Visa", "Flight"] : [duesFilter];
    const filteredServices = services.filter(service =>
      serviceTypes.includes(service.service) &&
      service.status?.toUpperCase() === 'APPROVED' &&
      service.payment_status === 'Not Paid'
    );

    const groupedByClient = filteredServices.reduce((acc, service) => {
      const clientName = service.client?.name || 'Unknown';
      if (!acc[clientName]) {
        acc[clientName] = { count: 0, amount: 0 };
      }
      acc[clientName].count += 1;
      acc[clientName].amount += parseFloat(service.sale) || 0;
      return acc;
    }, {});

    const tableData = Object.entries(groupedByClient).map(([clientName, data]) => {
      const clientDuration = clientDurations.find(client => client.client_name === clientName);
      return {
        name: clientName,
        count: data.count,
        amount: formatNumber(data.amount),
        duration: formatDuration(clientDuration ? clientDuration.duration_in_days : '-'),
        durationRaw: clientDuration ? clientDuration.duration_in_days : '-'
      };
    });
let totalCombinedDues = totalB2B + totalB2C + totalIndividual;

    return {
      totalB2B: parseFloat(totalB2B),
      totalB2C: parseFloat(totalB2C),
      totalIndividual: parseFloat(totalIndividual),
      items: tableData,
      totalCombinedDues:totalCombinedDues
    };
  };

  const calculateExpenses = () => {
    const total = expenses.reduce((sum, expense) => sum + (parseFloat(expense.total) || 0), 0);
    const items = expenses.map((expense) => ({
      purpose: expense.purpose,
      amount: (parseFloat(expense.total) || 0).toFixed(2),
    }));

    return {
      total,
      items,
    };
  };

  const calculatePayables = () => {
    const categories = payableFilter === "All" ? ["Visa", "Flight"] : [payableFilter];
    const filteredVendors = payable_vendor_wise.filter(vendor =>
      categories.includes(vendor.category)
    );
    const total = filteredVendors.reduce((sum, vendor) => sum + (parseFloat(vendor.balance) || 0), 0);
    const items = filteredVendors.map((vendor) => ({
      purpose: vendor.name || 'Unknown',
      amount: parseFloat(vendor.balance) || 0,
    }));

    return {
      total,
      items,
    };
  };

  const tabs = {
    Expense: calculateExpenses(),
  };

    const calculatePayouts = () => {
    const b2bVisaPayouts = services
      .filter(service => 
        (service.client?.name !== 'INDIVIDUAL' && service.client?.name !== 'B2C') && 
        service.service === 'Visa' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Payout'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const individualVisaPayouts = services
      .filter(service => 
        service.client?.name === 'INDIVIDUAL' && 
        service.service === 'Visa' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Payout'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const b2cVisaPayouts = services
      .filter(service => 
        service.client?.name === 'B2C' && 
        service.service === 'Visa' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Payout'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const b2bFlightPayouts = services
      .filter(service => 
        (service.client?.name !== 'INDIVIDUAL' && service.client?.name !== 'B2C') && 
        service.service === 'Flight' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Payout'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const individualFlightPayouts = services
      .filter(service => 
        service.client?.name === 'INDIVIDUAL' && 
        service.service === 'Flight' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Payout'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const b2cFlightPayouts = services
      .filter(service => 
        service.client?.name === 'B2C' && 
        service.service === 'Flight' && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Payout'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const b2bCombinedPayouts = services
      .filter(service => 
        (service.client?.name !== 'INDIVIDUAL' && service.client?.name !== 'B2C') && 
        ['Visa', 'Flight'].includes(service.service) && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Payout'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const individualCombinedPayouts = services
      .filter(service => 
        service.client?.name === 'INDIVIDUAL' && 
        ['Visa', 'Flight'].includes(service.service) && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Payout'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    const b2cCombinedPayouts = services
      .filter(service => 
        service.client?.name === 'B2C' && 
        ['Visa', 'Flight'].includes(service.service) && 
        service.status?.toUpperCase() === 'APPROVED' && 
        service.payment_status === 'Payout'
      )
      .reduce((sum, service) => sum + (parseFloat(service.sale) || 0), 0);

    let totalB2B, totalB2C, totalIndividual;

    if (payoutFilter === "Visa") {
      totalB2B = b2bVisaPayouts;
      totalB2C = b2cVisaPayouts;
      totalIndividual = individualVisaPayouts;
    } else if (payoutFilter === "Flight") {
      totalB2B = b2bFlightPayouts;
      totalB2C = b2cFlightPayouts;
      totalIndividual = individualFlightPayouts;
    } else {
      totalB2B = b2bCombinedPayouts;
      totalB2C = b2cCombinedPayouts;
      totalIndividual = individualCombinedPayouts;
    }

    const serviceTypes = payoutFilter === "All" ? ["Visa", "Flight"] : [payoutFilter];
    const filteredServices = services.filter(service =>
      serviceTypes.includes(service.service) &&
      service.status?.toUpperCase() === 'APPROVED' &&
      service.payment_status === 'Payout'
    );

    const tableData = filteredServices.map((service) => ({
      name: service.client?.name === 'INDIVIDUAL' ? 'INDIVIDUAL' :
            service.client?.name === 'B2C' ? 'B2C' : service.client?.name || 'Unknown',
      amount: formatNumber(parseFloat(service.sale) || 0),
    }));

    return {
      totalB2B: formatNumber(totalB2B),
      totalB2C: formatNumber(totalB2C),
      totalIndividual: formatNumber(totalIndividual),
      items: tableData,
    };
  };



  const currentTab = 
    activeTab === "Collection" ? calculateCollections() :
    activeTab === "Dues" ? calculateDues() :
    activeTab === "Payable" ? calculatePayables() :
    activeTab === "Payout" ? calculatePayouts() :
    tabs[activeTab];

  const renderTable = () => {
    if (activeTab === "Collection" || activeTab === "Payout") {
      return (
        <div className="overflow-x-auto overflow-y-auto h-37vh">
          <table className="w-full bg-white text-center border-collapse">
            <thead className="bg-white border sticky top-0 z-10">
              <tr className="bg-white rounded-lg">
                <th className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-4 text-[#96A5B8] text-xs sm:text-sm font-semibold">Name</th>
                <th className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-4 text-[#96A5B8] text-xs sm:text-sm font-semibold">Amount (BDT)</th>
              </tr>
            </thead>
            <tbody>
              {(!currentTab.items || currentTab.items.length === 0) ? (
                <tr>
                  <td colSpan="2" className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-5 text-[#444A6D] text-sm text-center">
                    No data available
                  </td>
                </tr>
              ) : (
                currentTab.items.map((item, index) => (
                  <tr key={index} className="border-b lg:py-5">
                    <td className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-5 text-[#444A6D] text-xs sm:text-sm">{item.name}</td>
                    <td className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-5 text-[#444A6D] text-xs sm:text-sm">{item.amount}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      );
    } else if (activeTab === "Dues") {
      return (
        <div className="overflow-x-auto overflow-y-auto h-37vh">
          <table className="w-full bg-white text-center border-collapse">
            <thead className="bg-white border sticky top-0 z-10">
              <tr className="bg-white rounded-lg">
                <th className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-4 text-[#96A5B8] text-xs sm:text-sm font-semibold">Name</th>
                <th className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-4 text-[#96A5B8] text-xs sm:text-sm font-semibold">Duration</th>
                <th className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-4 text-[#96A5B8] text-xs sm:text-sm font-semibold">Count</th>
                <th className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-4 text-[#96A5B8] text-xs sm:text-sm font-semibold">Amount (BDT)</th>
              </tr>
            </thead>
            <tbody>
              {(!currentTab.items || currentTab.items.length === 0) ? (
                <tr>
                  <td colSpan="4" className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-5 text-[#444A6D] text-sm text-center">
                    No data available
                  </td>
                </tr>
              ) : (
                currentTab.items.map((item, index) => (
                  <tr key={index} className="border-b lg:py-5">
                    <td className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-5 text-[#444A6D] text-xs sm:text-sm">{item.name}</td>
                    <td className={`px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-5 text-xs sm:text-sm ${
                      item.durationRaw === '-' ? 'text-[#444A6D]' :
                      item.durationRaw <= 5 ? 'text-green-500' :
                      item.durationRaw <= 30 ? 'text-yellow-500' :
                      'text-red-500'
                    }`}>
                      {item.duration === '-' ? item.duration : (
                        <span className={`px-2 py-1 rounded border ${
                          item.durationRaw <= 5 ? 'border-green-500 bg-green-50' :
                          item.durationRaw <= 30 ? 'border-yellow-500 bg-yellow-50' :
                          'border-red-500 bg-red-50'
                        }`}>
                          {item.duration}
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-5 text-[#444A6D] text-xs sm:text-sm">{item.count}</td>
                    <td className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-5 text-[#444A6D] text-xs sm:text-sm">{item.amount}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      );
    } else {
      return (
        <div className="overflow-x-auto overflow-y-auto h-37vh">
          <table className="w-full bg-white text-center border-collapse">
            <thead className="bg-white border sticky top-0 z-10">
              <tr className="bg-white rounded-lg">
                <th className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-4 text-[#96A5B8] text-xs sm:text-sm font-semibold">Purpose</th>
                <th className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-4 text-[#96A5B8] text-xs sm:text-sm font-semibold">Amount (BDT)</th>
              </tr>
            </thead>
            <tbody>
              {(!currentTab.items || currentTab.items.length === 0) ? (
                <tr>
                  <td colSpan="2" className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-5 text-[#444A6D] text-sm text-center">
                    No data available
                  </td>
                </tr>
              ) : (
                currentTab.items.map((item, index) => (
                  <tr key={index} className="border-b lg:py-5">
                    <td className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-5 text-[#444A6D] text-xs sm:text-sm">{item.purpose}</td>
                    <td className="px-2 py-2 sm:px-4 sm:py-3 lg:px-8 lg:py-5 text-[#444A6D] text-xs sm:text-sm">{item.amount}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      );
    }
  };

  const renderCards = () => {
    if (activeTab === "Collection" || activeTab === "Payout") {
      const filterValue = activeTab === "Collection" ? collectionFilter : payoutFilter;
      const setFilter = activeTab === "Collection" ? setCollectionFilter : setPayoutFilter;
      return (
        <div className="flex flex-col gap-2 sm:gap-3">
          <div className="flex flex-col lg:flex-row gap-2 sm:gap-3">
            <div className="w-full lg:w-2/3">
              <div className="h-16 sm:h-16 lg:h-12 sm:py-3 rounded-xl w-full flex items-center justify-start mb-2 sm:mb-3">
                <select
                  value={filterValue}
                  onChange={(e) => setFilter(e.target.value)}
                  className="text-base sm:text-lg lg:text-md flex items-center gap-1 font-bold text-[#2B3674] rounded-lg shadow-sm border-purple-200 bg-blue-50/80"
                >
                  <option value="Flight">Flight</option>
                  <option value="Visa">Visa</option>
                  <option value="All">All</option>
                </select>
              </div>
              <div className="bg-white h-16 sm:h-20 lg:h-24 p-2 sm:p-3 rounded-xl shadow-md w-full flex items-center justify-start gap-3 mb-2 sm:mb-3">
                <div className="flex items-center">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-blue-50/80 rounded-full flex items-center justify-center">
                    <img className="w-16 sm:w-16 lg:w-16" src={takaBlue} alt="total-b2b" />
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-[#858CA2] text-xs sm:text-sm">Total B2B</p>
                  <p className="text-base sm:text-lg lg:text-xl flex items-center gap-1 font-bold text-[#2B3674]">
                    <img className="h-3 sm:h-4" src={takaSm} alt="" />
                    {currentTab.totalB2B}
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto rounded-xl">
                {renderTable()}
              </div>
            </div>
            <div className="flex flex-col gap-2 lg:mt-[60px] sm:gap-3 w-full lg:w-1/3">
              <div className="bg-white h-16 sm:h-20 lg:h-24 p-2 sm:p-3 rounded-xl shadow-md flex items-center justify-start gap-3">
                <div className="flex items-center">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-blue-50/80 rounded-full flex items-center justify-center">
                    <img className="w-16 sm:w-16 lg:w-16" src={takaBlue} alt="total-b2c" />
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-[#858CA2] text-xs sm:text-sm">Total B2C</p>
                  <p className="text-base sm:text-lg lg:text-xl flex items-center gap-1 font-bold text-[#2B3674]">
                    <img className="h-3 sm:h-4" src={takaSm} alt="" />
                    {currentTab.totalB2C}
                  </p>
                </div>
              </div>
              <div className="bg-white h-16 sm:h-20 lg:h-24 p-2 sm:p-3 rounded-xl shadow-md flex items-center justify-start gap-3 mb-2 sm:mb-3">
                <div className="flex items-center">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-blue-50/80 rounded-full flex items-center justify-center">
                    <img className="w-16 sm:w-16 lg:w-16" src={takaBlue} alt="total-individual" />
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-[#858CA2] text-xs sm:text-sm">Total Individual</p>
                  <p className="text-base sm:text-lg lg:text-xl flex items-center gap-1 font-bold text-[#2B3674]">
                    <img className="h-3 sm:h-4" src={takaSm} alt="" />
                    {currentTab.totalIndividual}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    } else if (activeTab === "Dues") {
      return (
        <div className="flex flex-col gap-2 sm:gap-3">
          <div className="flex flex-col lg:flex-row gap-2 sm:gap-3">
            <div className="w-full lg:w-2/3">
              <div className="h-16 sm:h-16 lg:h-12 sm:py-3 rounded-xl w-full flex items-center justify-start mb-2 sm:mb-3">
                <select
                  value={duesFilter}
                  onChange={(e) => setDuesFilter(e.target.value)}
                  className="text-base sm:text-lg lg:text-md flex items-center gap-1 font-bold text-[#2B3674] rounded-lg shadow-sm border-purple-200 bg-blue-50/80"
                >
                  <option value="Flight">Flight</option>
                  <option value="Visa">Visa</option>
                  <option value="All">All</option>
                </select>
              </div>
              <div className="bg-white h-16 sm:h-20 lg:h-24 p-2 sm:p-3 rounded-xl shadow-md w-full flex items-center justify-start gap-3 mb-2 sm:mb-3">
                <div className="flex items-center">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-blue-50/80 rounded-full flex items-center justify-center">
                    <img className="w-16 sm:w-16 lg:w-16" src={takaBlue} alt="total-b2b" />
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-[#858CA2] text-xs sm:text-sm">Total B2B</p>
                  <p className="text-base sm:text-lg lg:text-xl flex items-center gap-1 font-bold text-[#2B3674]">
                    <img className="h-3 sm:h-4" src={takaSm} alt="" />
                    {currentTab.totalB2B}
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto rounded-xl">
                {renderTable()}
              </div>
            </div>
            <div className="flex flex-col gap-2 lg:mt-[60px] sm:gap-3 w-full lg:w-1/3">
              <div className="bg-white h-16 sm:h-20 lg:h-24 p-2 sm:p-3 rounded-xl shadow-md flex items-center justify-start gap-3">
                <div className="flex items-center">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-blue-50/80 rounded-full flex items-center justify-center">
                    <img className="w-16 sm:w-16 lg:w-16" src={takaBlue} alt="total-b2c" />
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-[#858CA2] text-xs sm:text-sm">Total B2C</p>
                  <p className="text-base sm:text-lg lg:text-xl flex items-center gap-1 font-bold text-[#2B3674]">
                    <img className="h-3 sm:h-4" src={takaSm} alt="" />
                    {currentTab.totalB2C}
                  </p>
                </div>
              </div>
              <div className="bg-white h-16 sm:h-20 lg:h-24 p-2 sm:p-3 rounded-xl shadow-md flex items-center justify-start gap-3 mb-2 sm:mb-3">
                <div className="flex items-center">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-blue-50/80 rounded-full flex items-center justify-center">
                    <img className="w-16 sm:w-16 lg:w-16" src={takaBlue} alt="total-individual" />
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-[#858CA2] text-xs sm:text-sm">Total Individual</p>
                  <p className="text-base sm:text-lg lg:text-xl flex items-center gap-1 font-bold text-[#2B3674]">
                    <img className="h-3 sm:h-4" src={takaSm} alt="" />
                    {currentTab.totalIndividual}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    } else if (activeTab === "Payable") {
      return (
        <div className="flex flex-col lg:flex-row gap-2 sm:gap-3">
          <div className="w-full lg:w-2/3">
            <div className="h-16 sm:h-16 lg:h-12 sm:py-3 rounded-xl w-full flex items-center justify-start mb-2 sm:mb-3">
              <select
                value={payableFilter}
                onChange={(e) => setPayableFilter(e.target.value)}
                className="text-base sm:text-lg lg:text-md flex items-center gap-1 font-bold text-[#2B3674] rounded-lg shadow-sm border-purple-200 bg-blue-50/80"
              >
                <option value="Flight">Flight</option>
                <option value="Visa">Visa</option>
                <option value="All">All</option>
              </select>
            </div>
            <div className="overflow-x-auto rounded-xl">
              {renderTable()}
            </div>
          </div>
          <div className="bg-white h-16 sm:h-20 lg:h-24 p-2 sm:p-3 rounded-xl shadow-md w-full lg:w-1/3 flex items-center justify-start gap-3 mb-2 sm:mb-3 lg:mt-[60px]">
            <div className="flex items-center">
              <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-blue-50/80 rounded-full flex items-center justify-center">
                <img className="w-16 sm:w-16 lg:w-16" src={takaBlue} alt="total-amount" />
              </div>
            </div>
            <div className="text-left">
              <p className="text-[#858CA2] text-xs sm:text-sm">Total Payable</p>
              <p className="text-base sm:text-lg lg:text-xl flex items-center gap-1 font-bold text-[#2B3674]">
                <img className="h-3 sm:h-4" src={takaSm} alt="" />
                {currentTab.total}
              </p>
            </div>
          </div>
        </div>
      );
    } else {
      return (
        <div className="flex flex-col lg:flex-row gap-2 sm:gap-3">
          <div className="w-full lg:w-2/3 rounded-xl">
            {renderTable()}
          </div>
          <div className="bg-white h-16 sm:h-20 lg:h-24 p-2 sm:p-3 rounded-xl shadow-md w-full lg:w-1/3 flex items-center justify-start gap-3 mb-2 sm:mb-3">
            <div className="flex items-center">
              <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-blue-50/80 rounded-full flex items-center justify-center">
                <img className="w-4 sm:w-5 lg:w-6" src={totalExpanse} alt="total-amount" />
              </div>
            </div>
            <div className="text-left">
              <p className="text-[#858CA2] text-xs sm:text-sm">Total Expense</p>
              <p className="text-base sm:text-lg lg:text-xl flex items-center gap-1 font-bold text-[#2B3674]">
                <img className="h-3 sm:h-4" src={takaSm} alt="" />
                {currentTab.total}
              </p>
            </div>
          </div>
        </div>
      );
    }
  };




// tab ends

console.log("payable vendor wise",payable_vendor_wise);

console.log("services",services);
console.log("transactions",transactions);

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Dashboard
                </h2>
            }
        >
            <Head title="Dashboard" />

            <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 mt-2 sm:mt-6">

                <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                    {/* Balance Card */}
                    <div className="w-full md:w-3/5 p-4 sm:p-6 bg-gray-50 rounded-[20px] shadow-sm">
                        <h2 className="text-black font-bold text-lg sm:text-md">Capital / Current Balance</h2>
                        <p className="text-gray-400 text-xs sm:text-sm">This is the total balance</p>
                        <h1 className="text-[30px] flex items-center sm:text-[60px] font-bold text-[#322659] mt-2 sm:mt-4">
                            <img src={taka} className="h-[45px]" alt="taka" /> {(Math.abs(current_balance).toFixed(2)).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</h1>
                        {/* <p className="text-gray-400 text-xs sm:text-sm">This is the total Balance</p> */}
                    </div>
                    {/* Filter and Report Card */}
                    <div className="w-full md:w-2/5 p-4 relative sm:p-6 bg-gray-50 rounded-[20px] shadow-sm mb-16">
                        <div className="flex flex-col sm:flex-row justify-between items-center mb-2 sm:mb-4">
                            <h2 className="text-gray-500 text-xs sm:text-sm">Filter by Date</h2>
                            {/* <button className="text-[#0F3659] text-xs border p-3 rounded-lg border-[#C3D3E2] sm:text-sm flex items-center mt-2 sm:mt-0">
                                <img src={download} alt="Download" className="w-4 h-4 mr-1" />
                                Generate Report
                            </button> */}
                        </div>

                        {/* Date Section */}
                      <div className="flex flex-col sm:flex-row items-center space-x-0 sm:space-x-4 relative w-full">
      <div className="w-full sm:w-1/2 mb-2 sm:mb-0 relative" ref={fromRef}>
        <label className="text-[#6F6C90] text-xs sm:text-sm font-medium block mb-1">
          From
        </label>
        <input
          type="text"
          value={data.from}
          onClick={() => {
            setActivePicker("from");
            setCalendarDate(from || new Date());
            setSelectedYear((from || new Date()).getFullYear());
            setSelectedMonth((from || new Date()).getMonth());
          }}
          readOnly
          placeholder="Select date"
          className="w-full border border-gray-300 text-gray-700 bg-white rounded-lg px-3 py-2 text-sm leading-tight focus:outline-none cursor-pointer"
        />
        {activePicker === "from" && (
          <div className="absolute w-[400px] z-50 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <button
                onClick={prevMonth}
                className="text-gray-600 hover:text-gray-800 text-2xl"
              >
                ←
              </button>
              <div className="flex space-x-2">
                <div className="relative w-1/2" ref={monthDropdownRef}>
                  <div
                    onClick={() => setIsMonthDropdownOpen(!isMonthDropdownOpen)}
                    className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-700 bg-white cursor-pointer flex justify-between items-center"
                  >
                    <span>{monthNames[selectedMonth]}</span>
                    <span className="text-gray-500">
                      <RiArrowDropDownLine />
                    </span>
                  </div>
                  {isMonthDropdownOpen && (
                    <div className="absolute z-50 w-[300px] max-h-64 overflow-y-auto bg-white border border-gray-300 rounded-md shadow-lg mt-1 p-4 grid grid-cols-3">
                      {monthNames.map((month, index) => (
                        <div
                          key={month}
                          onClick={() => {
                            setSelectedMonth(index);
                            setIsMonthDropdownOpen(false);
                          }}
                          className={`p-2 text-sm cursor-pointer text-center hover:bg-[#DDD9FF] ${
                            index === selectedMonth
                              ? "bg-[#DDD9FF] text-gray-700"
                              : "text-gray-700"
                          }`}
                        >
                          {month}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="relative w-1/2" ref={yearDropdownRef}>
                  <div
                    onClick={() => setIsYearDropdownOpen(!isYearDropdownOpen)}
                    className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-700 bg-white cursor-pointer flex justify-between items-center"
                  >
                    <span>{selectedYear}</span>
                    <span className="text-gray-500">
                      <RiArrowDropDownLine />
                    </span>
                  </div>
                  {isYearDropdownOpen && (
                    <div className="absolute z-50 w-[300px] max-h-64 overflow-y-auto bg-white border border-gray-300 rounded-md shadow-lg mt-1 grid grid-cols-4 text-center p-4">
                      {years.map((year) => (
                        <div
                          key={year}
                          onClick={() => {
                            setSelectedYear(year);
                            setIsYearDropdownOpen(false);
                          }}
                          className={`p-2 text-sm cursor-pointer hover:bg-[#DDD9FF] ${
                            year === selectedYear
                              ? "bg-[#DDD9FF] text-[#425166]"
                              : "text-gray-700"
                          }`}
                        >
                          {year}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={nextMonth}
                className="text-gray-600 hover:text-gray-800 text-2xl"
              >
                →
              </button>
            </div>
            <div className="grid grid-cols-7 gap-2 bg-gray-50 p-2 rounded-md">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div
                  key={day}
                  className="text-gray-700 font-semibold text-center py-1"
                >
                  {day}
                </div>
              ))}
              {days.map((day, index) => (
                <button
                  key={index}
                  onClick={() => day && handleDateSelect(day)}
                  className={`w-8 h-8 flex items-center justify-center rounded-full text-sm ${
                    day
                      ? from && day.toDateString() === from.toDateString()
                        ? "bg-green-600 text-white font-bold"
                        : day.toDateString() === today.toDateString()
                        ? "bg-blue-200 text-gray-800 font-semibold"
                        : "hover:bg-gray-100 text-gray-800"
                      : "text-gray-300"
                  }`}
                  disabled={!day}
                >
                  {day ? day.getDate() : ""}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="w-full sm:w-1/2 mb-2 sm:mb-0 relative" ref={toRef}>
        <label className="text-gray-600 text-xs sm:text-sm font-medium block mb-1">
          To
        </label>
        <input
          type="text"
          value={data.to}
          onClick={() => {
            setActivePicker("to");
            setCalendarDate(to || new Date());
            setSelectedYear((to || new Date()).getFullYear());
            setSelectedMonth((to || new Date()).getMonth());
          }}
          readOnly
          placeholder="Select date"
          className="w-full border border-gray-300 text-gray-700 bg-white rounded-lg px-3 py-2 text-sm leading-tight focus:outline-none cursor-pointer"
        />
        {activePicker === "to" && (
          <div className="absolute w-[400px] z-50 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <button
                onClick={prevMonth}
                className="text-gray-600 hover:text-gray-800 text-2xl"
              >
                ←
              </button>
              <div className="flex space-x-2">
                <div className="relative w-1/2" ref={monthDropdownRef}>
                  <div
                    onClick={() => setIsMonthDropdownOpen(!isMonthDropdownOpen)}
                    className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-700 bg-white cursor-pointer flex justify-between items-center"
                  >
                    <span>{monthNames[selectedMonth]}</span>
                    <span className="text-gray-500">
                      <RiArrowDropDownLine />
                    </span>
                  </div>
                  {isMonthDropdownOpen && (
                    <div className="absolute z-50 w-[300px] max-h-64 overflow-y-auto bg-white border border-gray-300 rounded-md shadow-lg mt-1 p-4 grid grid-cols-3">
                      {monthNames.map((month, index) => (
                        <div
                          key={month}
                          onClick={() => {
                            setSelectedMonth(index);
                            setIsMonthDropdownOpen(false);
                          }}
                          className={`p-2 text-sm cursor-pointer text-center hover:bg-[#DDD9FF] ${
                            index === selectedMonth
                              ? "bg-[#DDD9FF] text-gray-700"
                              : "text-gray-700"
                          }`}
                        >
                          {month}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="relative w-1/2" ref={yearDropdownRef}>
                  <div
                    onClick={() => setIsYearDropdownOpen(!isYearDropdownOpen)}
                    className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-700 bg-white cursor-pointer flex justify-between items-center"
                  >
                    <span>{selectedYear}</span>
                    <span className="text-gray-500">
                      <RiArrowDropDownLine />
                    </span>
                  </div>
                  {isYearDropdownOpen && (
                    <div className="absolute z-50 w-[300px] max-h-64 overflow-y-auto bg-white border border-gray-300 rounded-md shadow-lg mt-1 grid grid-cols-4 text-center p-4">
                      {years.map((year) => (
                        <div
                          key={year}
                          onClick={() => {
                            setSelectedYear(year);
                            setIsYearDropdownOpen(false);
                          }}
                          className={`p-2 text-sm cursor-pointer hover:bg-[#DDD9FF] ${
                            year === selectedYear
                              ? "bg-[#DDD9FF] text-[#425166]"
                              : "text-gray-700"
                          }`}
                        >
                          {year}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={nextMonth}
                className="text-gray-600 hover:text-gray-800 text-2xl"
              >
                →
              </button>
            </div>
            <div className="grid grid-cols-7 gap-2 bg-gray-50 p-2 rounded-md">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div
                  key={day}
                  className="text-gray-700 font-semibold text-center py-1"
                >
                  {day}
                </div>
              ))}
              {days.map((day, index) => (
                <button
                  key={index}
                  onClick={() => day && handleDateSelect(day)}
                  className={`w-8 h-8 flex items-center justify-center rounded-full text-sm ${
                    day
                      ? to && day.toDateString() === to.toDateString()
                        ? "bg-green-600 text-white font-bold"
                        : day.toDateString() === today.toDateString()
                        ? "bg-blue-200 text-gray-800 font-semibold"
                        : "hover:bg-gray-100 text-gray-800"
                      : "text-gray-300"
                  }`}
                  disabled={!day}
                >
                  {day ? day.getDate() : ""}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <button
        onClick={handleApply}
        className="bg-green-600 text-white px-3 sm:px-4 py-2 sm:py-2 rounded-lg mt-2 sm:mt-5 w-full sm:w-auto hover:bg-green-700 transition duration-200"
      >
        Apply
      </button>
                       </div>

                        {/* Shape */}
                        <div className="lg:flex absolute hidden top-full right-0 justify-end mt-4">
                            <img src={shape} alt="Shape" className="w-[150px] sm:w-[300px] h-[75px] sm:h-[100px]" />
                        </div>
                    </div>
                </div>

                {/* Summaries Section */}
                <div className="p-4 sm:p-10 bg-gray-50 mt-4 sm:mt-10 rounded-[20px] shadow-sm">
                    <h2 className="text-[#151D48] font-semibold text-sm sm:text-lg mb-2 sm:mb-4">Summaries</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
                        {/* Total Expenses */}
                        <div className="p-2 sm:p-4 bg-[#FFE2E5] rounded-[20px] shadow-md text-left">
                            <div className="mb-1 sm:mb-2">
                                <span className="inline-flex items-center justify-center w-5 sm:w-6 h-6 sm:h-6 bg-red-200 rounded-full">
                                    <img src={graph} alt="" className="w-3 sm:w-6" />
                                </span>
                            </div>
                            <h3 className="text-[#425166] text-xs sm:text-base">Total Expenses</h3>
                            <p className="text-xl flex items-center gap-1 sm:text-2xl font-bold text-[#151D48]">
                                <img className="h-[18px]" src={takaSm} alt="taka-sm" />
                                  {
                                    expenses
                                      .reduce((sum, purpose) => {
                                        const total = parseFloat(purpose.total);
                                        return isNaN(total) ? sum : sum + total;
                                      }, 0)
                                      .toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                                  }

                                </p>
                        </div>

                        {/* Total Collection */}
                        <div className="p-2 sm:p-4 bg-yellow-100 rounded-[20px] shadow-md text-left">
                            <div className="mb-1 sm:mb-2">
                                <span className="inline-flex items-center justify-center w-5 sm:w-6 h-5 sm:h-6 bg-yellow-200 rounded-full">
                                    <img src={page} alt="" className="w-3 sm:w-6" />
                                </span>
                            </div>
                            <h3 className="text-[#425166] text-xs sm:text-base">Total Collection</h3>
                            <p className="text-xl flex items-center gap-1 sm:text-2xl font-bold text-[#151D48]">
                              <img className="h-[18px]" src={takaSm} alt="taka" />
                              {totalCombinedCollections.toLocaleString(undefined, {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                              })}
                          </p>

                        </div>

                        {/* Total Dues */}
                          <div className="p-2 sm:p-4 bg-green-100 rounded-[20px] shadow-md text-left">
                              <div className="mb-1 sm:mb-2">
                                  <span className="inline-flex items-center justify-center w-5 sm:w-6 h-5 sm:h-6 bg-green-200 rounded-full">
                                      <img src={pen} alt="" className="w-3 sm:w-6" />
                                  </span>
                              </div>
                              <h3 className="text-[#425166] text-xs sm:text-base">Total Dues</h3>
                            <p className="text-xl flex items-center gap-1 sm:text-2xl font-bold text-[#151D48]">
                                <img className="h-[18px]" src={takaSm} alt="taka" />
                                {calculateDues().totalCombinedDues?.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  }) || '0.00'}
                               </p>

                          </div>

                        {/* Total Payable */}
                              <div className="p-2 sm:p-4 bg-purple-100 rounded-[20px] shadow-md text-left">
                                  <div className="mb-1 sm:mb-2">
                                      <span className="inline-flex items-center justify-center w-5 sm:w-6 h-5 sm:h-6 bg-purple-200 rounded-full">
                                          <img src={user} alt="" className="w-3 sm:w-6" />
                                      </span>
                                  </div>
                                  <h3 className="text-[#425166] text-xs sm:text-base">Total Payable</h3>
                                  <p className="text-xl flex items-center gap-1 sm:text-2xl font-bold text-[#151D48]">
                                      <img className="h-[18px]" src={takaSm} alt="taka" />
                                      {total_payable_amount.toLocaleString('en-US', {
                                      minimumFractionDigits: 2,
                                      maximumFractionDigits: 2,
                                    })}
                                    </p>
                              </div>
                          </div>
                      </div>

                {/* Tab Section */}
                 <div className="px-2 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-10 rounded-[20px] shadow-sm my-4 sm:my-6 lg:my-8 border bg-gray-50">
      <h2 className="text-[#151D48] font-semibold text-sm sm:text-base lg:text-lg mb-2 sm:mb-4 text-center">Reports</h2>

      <div className="bg-white max-w-[250px] sm:max-w-[450px] md:max-w-[600px] lg:max-w-[750px] xl:max-w-[750px] mx-auto rounded-[20px] flex items-center justify-center h-14 sm:h-16 lg:h-20 mb-4 sm:mb-6 lg:mb-8 shadow-md shadow-gray-100">
        <div className="flex flex-wrap justify-center p-2 sm:p-3 lg:p-4 gap-1 sm:gap-2 lg:gap-4">
          <button
            className={`px-2 sm:px-3 lg:px-6 py-1 sm:py-2 lg:py-4 rounded-lg flex items-center gap-1 sm:gap-2 border shadow-md ${activeTab === "Expense" ? "bg-purple-200 text-purple-800" : "bg-white text-gray-800"} text-[10px] sm:text-xs lg:text-sm`}
            onClick={() => setActiveTab("Expense")}
          >
            <img className="w-4 sm:w-5 lg:w-6" src={expance} alt="expance" />
            <span>Expense</span>
          </button>
          <button
            className={`px-2 sm:px-3 lg:px-6 py-1 sm:py-2 lg:py-4 rounded-lg flex items-center gap-1 sm:gap-2 border shadow-md ${activeTab === "Collection" ? "bg-purple-200 text-purple-800" : "bg-white text-gray-800"} text-[10px] sm:text-xs lg:text-sm`}
            onClick={() => setActiveTab("Collection")}
          >
            <img className="w-4 sm:w-5 lg:w-6" src={collection} alt="collection" />
            <span>Collection</span>
          </button>
          <button
            className={`px-2 sm:px-3 lg:px-6 py-1 sm:py-2 lg:py-4 rounded-lg flex items-center gap-1 sm:gap-2 border shadow-md ${activeTab === "Dues" ? "bg-purple-200 text-purple-800" : "bg-white text-gray-800"} text-[10px] sm:text-xs lg:text-sm`}
            onClick={() => setActiveTab("Dues")}
          >
            <img src={dues} alt="dues" className="w-4 sm:w-5 lg:w-6" />
            <span>Dues</span>
          </button>
          <button
            className={`px-2 sm:px-3 lg:px-6 py-1 sm:py-2 lg:py-4 rounded-lg flex items-center gap-1 sm:gap-2 border shadow-md ${activeTab === "Payable" ? "bg-purple-200 text-purple-800" : "bg-white text-gray-800"} text-[10px] sm:text-xs lg:text-sm`}
            onClick={() => setActiveTab("Payable")}
          >
            <div className="flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 bg-[#4A3AFF]/10 rounded-md">
              <img src={payable} alt="payable" className="w-2 sm:w-3 lg:w-3.5" />
            </div>
            <span>Payable</span>
          </button>
          <button
            className={`px-2 sm:px-3 lg:px-6 py-1 sm:py-2 lg:py-4 rounded-lg flex items-center gap-1 sm:gap-2 border shadow-md ${activeTab === "Payout" ? "bg-purple-200 text-purple-800" : "bg-white text-gray-800"} text-[10px] sm:text-xs lg:text-sm`}
            onClick={() => setActiveTab("Payout")}
          >
            <img className="w-2 sm:w-3 lg:w-3.5" src={payable} alt="payout" />
            <span>Pay out</span>
          </button>
        </div>
      </div>

      {renderCards()}
    </div>
            </div>
    </AuthenticatedLayout>
    )};
