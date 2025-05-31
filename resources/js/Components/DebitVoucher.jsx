import React from 'react';

const DebitVoucher = () => {
  return (
  <>
    <div className="max-w-4xl mx-auto bg-white p-6 shadow-lg border rounded-md font-sans text-sm">
      {/* Header */}
      <div className="flex justify-between items-start text-gray-700 mb-4">
        {/* Left: Company Name */}
        <div>
          <h2 className="text-xl font-bold text-gray-800">NAVIGATOR TOURISM</h2>
        </div>

        {/* Center: Voucher Title */}
        <div className="bg-black flex items-center justify-center rounded-full px-6">
          <h2 className="text-xl m-0 font-bold text-white">Debit Voucher</h2>
        </div>

        {/* Right: Contact Info */}
        <div className="text-right">
          <p className="text-xs">☎ 01319866334, 01726460277</p>
          <p className="text-xs">🌍 www.navigatortourism.com</p>
          <p className="text-xs">✉ info@navigatortourism.com</p>
          
          <p className="text-xs">✉ accounts@navigatortourism.com</p>
          <p className="text-xs"> 1/3 Eskaton Garden, Ramna, Dhaka-1000</p>
          
          
        </div>
      </div>

      {/* Paid To and Date */}
      <div className="flex w-full justify-between gap-8 mb-4">
        <div>
          <label className="block font-semibold">Paid To:</label>
          <input
            type="text"
            className="border border-gray-400 w-64 p-1 bg-white"
            placeholder="Enter recipient name"
            readOnly
          />
        </div>
        <div>
          <label className="block font-semibold">Date:</label>
          <input
            type="date"
            className="border border-gray-400 w-64 p-1 bg-white"
            readOnly
          />
        </div>
      </div>

      {/* Table of particulars */}
      <table className="w-full border border-gray-500 mt-4">
        <thead>
          <tr className="bg-gray-200 text-gray-700">
            <th className="border border-gray-500 p-2 text-left">Particulars</th>
            <th className="border border-gray-500 p-2 text-right">Taka</th>
            <th className="border border-gray-500 p-2 text-right">P/s</th>
          </tr>
        </thead>
        <tbody>
          {[...Array(6)].map((_, idx) => (
            <tr key={idx}>
              <td className="border border-gray-400 p-2 h-10"></td>
              <td className="border border-gray-400 p-2 text-right"></td>
              <td className="border border-gray-400 p-2 text-right"></td>
            </tr>
          ))}
          <tr className="bg-gray-100 font-semibold">
            <td className="border border-gray-500 p-2 text-right">Total</td>
            <td className="border border-gray-500 p-2 text-right">৳</td>
            <td className="border border-gray-500 p-2 text-right">.00</td>
          </tr>
        </tbody>
      </table>

      {/* Amount in words */}
      <div className="mt-4">
        <label className="font-semibold">Total amount in words:</label>
        <div className="border border-gray-400 p-2 h-12 bg-white mt-1"></div>
      </div>

      {/* Signatures */}
      <div className="grid grid-cols-4 gap-4 text-center mt-8">
        <div>
          <p className="border-t border-black pt-1">Received by</p>
        </div>
        <div>
          <p className="border-t border-black pt-1">Accounts</p>
        </div>
        <div>
          <p className="border-t border-black pt-1">Manager</p>
        </div>
        <div>
          <p className="border-t border-black pt-1">Approved by</p>
        </div>
      </div>
    </div>
  </>
  );
};

export default DebitVoucher;
