import React from 'react';

const MoneyReceipt = () => {
  return (
   <>
    <div className="flex justify-center items-center min-h-screen bg-gray-50 p-6">
      <div className="bg-white p-8 shadow-xl rounded-lg w-full max-w-4xl font-sans text-gray-800 border border-gray-200">
        {/* Header Section */}
        <div className="flex justify-between items-start pb-6 border-b-2 border-gray-300 mb-6">
          <div className="flex items-center">
            {/* Navigator Tourism Logo */}
            <div className="bg-blue-700 w-12 h-12 rounded-full flex items-center justify-center text-white font-extrabold text-2xl mr-3 shadow-md">
              N
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-800 leading-tight">NAVIGATOR</p>
              <p className="text-base font-semibold text-blue-800 leading-tight tracking-wider">TOURISM</p>
            </div>
          </div>
          <div className="text-center flex-grow">
            <h1 className="text-xl font-extrabold text-gray-700 mt-2">MONEY RECEIPT</h1> {/* Reduced size */}
          </div>
          {/* Address and Contact Info - Top Right */}
          <div className="text-right text-xs text-gray-600 leading-snug">
            <p>+88 01933989333, +88 02 226600275</p>
             <p><a href="https://www.navigatortourism.com" className="text-blue-600 hover:underline">www.navigatortourism.com</a></p>
             <p><a href="mailto:accounts@navigatortourism.com" className="text-blue-600 hover:underline">accounts@navigatortourism.com</a></p>
            <p>Y.S. Sakanari Garden, Romina,</p>
            <p>Dhaka-1200, Bangladesh</p>
            
           
            <p><a href="mailto:info@navigatortourism.com" className="text-blue-600 hover:underline">info@navigatortourism.com</a></p>
            
          </div>
        </div>

        {/* Receipt Details Section */}
        <div className="grid grid-cols-2 gap-x-12 gap-y-4 text-base mb-6">
          <div>
            <p className="flex items-center mb-2">
              <span className="font-semibold text-gray-700 mr-2">SL No.:</span>
              <span className="font-bold text-xl text-black border-b border-dashed border-gray-400 flex-grow py-1">2165</span>
            </p>
            <p className="flex items-center mb-2">
              <span className="font-semibold text-gray-700 mr-2">Received From:</span>
              <span className="font-medium border-b border-dashed border-gray-400 flex-grow py-1">Jaskolur Rahman</span>
            </p>
            <p className="flex items-center mb-2">
              <span className="font-semibold text-gray-700 mr-2">Purpose:</span>
              <span className="font-medium border-b border-dashed border-gray-400 flex-grow py-1">1 Pax Thailand Visa</span>
            </p>
          </div>
          <div className="text-right">
            <p className="flex items-center justify-end mb-2">
              <span className="font-semibold text-gray-700 mr-2">Date:</span>
              <span className="font-medium border-b border-dashed border-gray-400 px-4 py-1">26 / 05 / 2025</span>
            </p>
            <p className="flex items-center justify-end mb-2">
              <span className="font-semibold text-gray-700 mr-2">Invoice No.:</span>
              <span className="font-medium border-b border-dashed border-gray-400 px-4 py-1 flex-grow"></span>
            </p>
          </div>
        </div>

        {/* Payment Method Section */}
        <div className="mb-6 border-b border-gray-300 pb-6">
          <div className="flex items-center mb-3">
            <input type="checkbox" className="mr-3 w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500" />
            <label className="text-base text-gray-700 font-medium">Cash</label>
          </div>
          <div className="flex items-center mb-3">
            <input type="checkbox" className="mr-3 w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500" />
            <label className="text-base text-gray-700 font-medium flex-grow items-center">
                Bank Cheque/Transfer
                <span className="ml-6 mr-2 text-gray-600">CHQ NO.</span>
                <span className="font-medium border-b border-dashed border-gray-400 w-32 inline-block flex-grow mr-6"></span>
                <span className="mr-2 text-gray-600">Bank</span>
                <span className="font-medium border-b border-dashed border-gray-400 w-32 inline-block flex-grow mr-6"></span>
                <span className="mr-2 text-gray-600">CHQ Date</span>
                <span className="font-medium border-b border-dashed border-gray-400 w-28 inline-block flex-grow"></span>
            </label>
          </div>
          <div className="flex items-center">
            <input type="checkbox" className="mr-3 w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500" />
            <label className="text-base text-gray-700 font-medium">Other</label>
          </div>
        </div>

        {/* Amount Section */}
        <div className="grid grid-cols-2 gap-x-12 mb-8">
          <div>
            <p className="text-base text-gray-700 font-semibold mb-2">Amount</p>
            <div className="border-2 p-3 text-md font-extrabold text-center rounded-md">
              5800 &#x9F3; {/* Bangladeshi Taka sign */}
            </div>
          </div>
          <div>
            <p className="text-base text-gray-700 font-semibold mb-2">Amount (In Words)</p>
            <div className="border-2 p-3 text-md text-center rounded-md">
              Five thousands eight hundred taka only
            </div>
          </div>
        </div>

        {/* Received By Section */}
        <div className="flex justify-end pt-6 border-t-2 border-gray-300">
          <div className="text-center">
            <p className="border-t border-gray-500 pt-2 text-sm font-semibold text-gray-700">RECEIVED BY</p>
          </div>
        </div>
      </div>
    </div>
   </>
  );
};

export default MoneyReceipt;