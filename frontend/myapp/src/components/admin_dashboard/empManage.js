import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Table() {
  const [empData, setEmpData] = useState([]);
  const [search, setSearch] = useState("");

  const getEmpData = async () => {
    try {
      const response = await axios.get("/employee/getAllEmp");
      setEmpData(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    getEmpData();
  }, []);

  const filteredEmployees = empData.filter((data) => {
    const searchText = search.toLowerCase();

    return (
      String(data.ssn || "").toLowerCase().includes(searchText) ||
      String(data.employee_name || "").toLowerCase().includes(searchText) ||
      String(data.contact_num || "").toLowerCase().includes(searchText) ||
      String(data.designation || "").toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="container mx-auto min-h-[720px] h-max bg-[#171717] py-2 mt-2">

      <div className="border-b border-orange-200"></div>

      <div className="pb-4 bg-white overflow-x-auto">

        <br />

        <div className="relative mt-1 px-4">

          <div className="flex absolute inset-y-0 left-7 items-center pointer-events-none">
            <svg
              className="w-5 h-5 text-gray-500"
              aria-hidden="true"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                clipRule="evenodd"
              />
            </svg>
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block p-2 pl-10 w-80 text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Search Employees..."
          />

        </div>

      </div>

      <table className="w-full text-sm text-left text-gray-700 bg-white">

        <thead className="text-xs text-gray-700 uppercase bg-gray-100">

          <tr>

            <th
              scope="col"
              className="py-3 px-6"
            >
              SSN
            </th>

            <th
              scope="col"
              className="py-3 px-6"
            >
              Employee Name
            </th>

            <th
              scope="col"
              className="py-3 px-6"
            >
              Phone
            </th>

            <th
              scope="col"
              className="py-3 px-6"
            >
              Role
            </th>

          </tr>

        </thead>

        <tbody>

          {filteredEmployees.map((data, index) => (

            <tr
              key={data.ssn || index}
              className="bg-white border-b border-gray-200 hover:bg-gray-50"
            >

              <th
                scope="row"
                className="py-4 px-6 font-medium text-gray-900 whitespace-nowrap"
              >
                {data.ssn || "N/A"}
              </th>

              <td className="px-6 py-4 text-gray-900 font-medium">
                {data.employee_name || "N/A"}
              </td>

              <td className="py-4 px-6 text-gray-600">
                {data.contact_num || "N/A"}
              </td>

              <td className="py-4 px-6 text-gray-600">
                {data.designation || "N/A"}
              </td>

            </tr>

          ))}

        </tbody>

      </table>

      {filteredEmployees.length === 0 && (
        <div className="bg-white text-gray-600 text-center py-8">
          No employees found.
        </div>
      )}

    </div>
  );
}