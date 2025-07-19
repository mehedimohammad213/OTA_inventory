import React from "react";

export default function Pagination({
  currentPage,
  lastPage,
  prevPageUrl,
  nextPageUrl,
  onPageChange,
}) {
  const generatePages = () => {
    const pages = [];

    for (let i = 1; i <= lastPage; i++) {
      if (
        i === 1 ||
        i === 2 ||
        i === lastPage ||
        i === lastPage - 1 ||
        (i >= currentPage - 2 && i <= currentPage + 2)
      ) {
        pages.push(i);
      }
    }

    return pages;
  };

  const pages = generatePages();

  return (
    <div className="flex flex-col sm:flex-row justify-between items-center mt-4 gap-4">
      {/* Previous Button */}
      <button
        className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 transition ${
          !prevPageUrl ? "opacity-50 cursor-not-allowed" : ""
        }`}
        onClick={() => prevPageUrl && onPageChange(currentPage - 1)}
        disabled={!prevPageUrl}
      >
        Previous
      </button>

      {/* Page Numbers */}
      <div className="flex flex-wrap justify-center gap-2">
        {pages.map((page, index) => {
          const prev = pages[index - 1];
          const isGap = prev && page - prev > 1;

          return (
            <React.Fragment key={page}>
              {isGap && (
                <span className="px-3 py-1 text-gray-500">...</span>
              )}
              <button
                onClick={() => onPageChange(page)}
                className={`px-3 py-1 rounded ${
                  page === currentPage
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 hover:bg-gray-300"
                }`}
              >
                {page}
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {/* Next Button */}
      <button
        className={`px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 transition ${
          !nextPageUrl ? "opacity-50 cursor-not-allowed" : ""
        }`}
        onClick={() => nextPageUrl && onPageChange(currentPage + 1)}
        disabled={!nextPageUrl}
      >
        Next
      </button>
    </div>
  );
}
