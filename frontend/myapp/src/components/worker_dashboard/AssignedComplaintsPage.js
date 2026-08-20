import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import Navbar from "../home/navbar";
import Sidebar from "../home/Sidebar";
import { UserContext } from "../context";
import toast, { Toaster } from "react-hot-toast";

export default function AssignedComplaintsPage() {
  const { value } = useContext(UserContext);

  const empId = value.user_id;

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (empId) {
      fetchComplaints();
    }
  }, [empId]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `/complaint/getassignedcomplaints/${empId}`
      );

      setComplaints(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log("Assigned complaints error:", err);
      toast.error("Failed to load assigned complaints");
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (complaint) => {
    setSelectedComplaint(complaint);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedComplaint(null);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col">

      <Navbar />

      <Sidebar role="employee" />

      <Toaster position="top-right" />

      <main className="md:ml-64 pt-24 px-6 pb-10 flex-1">

        <h1 className="text-3xl font-bold mb-8 text-center">
          Assigned Complaints
        </h1>

        {loading && (
          <p className="text-center text-gray-400 text-lg">
            Loading complaints...
          </p>
        )}

        {!loading && complaints.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {complaints.map((c) => (
              <div
                key={c.complaint_number}
                onClick={() => openModal(c)}
                className="p-6 bg-[#1e293b] border border-white/10 rounded-xl shadow-lg hover:bg-[#263449] cursor-pointer transition"
              >

                <h2 className="text-xl font-semibold text-center">
                  {c.complaint_type || "Complaint"}
                </h2>

                <p className="text-gray-300 text-sm mt-3">
                  {c.complaint_description || "No description available"}
                </p>

                <div className="flex flex-wrap items-center gap-2 mt-4">

                  <span className="px-3 py-1 bg-blue-600 text-white text-xs rounded">
                    CUId: {c.complaint_number}
                  </span>

                  <span className="px-3 py-1 bg-yellow-600 text-white text-xs rounded">
                    Priority: {c.priority || "Low"}
                  </span>

                  <span
                    className={`px-3 py-1 text-white text-xs rounded ${
                      c.complaint_status === "Resolved"
                        ? "bg-green-700"
                        : c.complaint_status === "Working"
                        ? "bg-blue-700"
                        : "bg-gray-600"
                    }`}
                  >
                    Status: {c.complaint_status || "Pending"}
                  </span>

                </div>

                <p className="text-gray-400 text-xs mt-4">
                  Date: {c.registration_date || "N/A"}
                </p>

              </div>
            ))}

          </div>
        )}

        {!loading && complaints.length === 0 && (
          <p className="text-center text-gray-400 text-lg mt-10">
            No complaints assigned.
          </p>
        )}

      </main>

      {modalOpen && selectedComplaint && (

        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-[999] p-4"
          onClick={closeModal}
        >

          <div
            className="bg-[#1a1a1a] w-[95%] md:w-[600px] max-h-[85vh] overflow-y-auto p-6 rounded-xl shadow-xl text-white"
            onClick={(e) => e.stopPropagation()}
          >

            <h2 className="text-2xl font-bold mb-6 text-center">
              Complaint Details
            </h2>

            <div className="space-y-3 text-gray-300 text-center">

              <p>
                <b className="text-white">CUId:</b>{" "}
                {selectedComplaint.complaint_number}
              </p>

              <p>
                <b className="text-white">Type:</b>{" "}
                {selectedComplaint.complaint_type || "Not specified"}
              </p>

              <p>
                <b className="text-white">Description:</b>{" "}
                {selectedComplaint.complaint_description || "N/A"}
              </p>

              <p>
                <b className="text-white">Address:</b>{" "}
                {selectedComplaint.complaint_address || "Not specified"}
              </p>

              <p>
                <b className="text-white">Status:</b>{" "}
                {selectedComplaint.complaint_status || "Pending"}
              </p>

              <p>
                <b className="text-white">Priority:</b>{" "}
                {selectedComplaint.priority || "Low"}
              </p>

              <p>
                <b className="text-white">Department:</b>{" "}
                {selectedComplaint.department || "Not specified"}
              </p>

              <p>
                <b className="text-white">Ward:</b>{" "}
                {selectedComplaint.ward ?? "Not specified"}
              </p>

              <p>
                <b className="text-white">Registered:</b>{" "}
                {selectedComplaint.registration_date || "N/A"}
              </p>

              {selectedComplaint.registration_time && (
                <p>
                  <b className="text-white">Registration Time:</b>{" "}
                  {selectedComplaint.registration_time}
                </p>
              )}

              {selectedComplaint.estimated_time && (
                <p>
                  <b className="text-white">Estimated Completion:</b>{" "}
                  {selectedComplaint.estimated_time}
                </p>
              )}

              {selectedComplaint.completion_date && (
                <p>
                  <b className="text-white">Completed:</b>{" "}
                  {selectedComplaint.completion_date}
                </p>
              )}

              {selectedComplaint.completion_time && (
                <p>
                  <b className="text-white">Completion Time:</b>{" "}
                  {selectedComplaint.completion_time}
                </p>
              )}

            </div>

            {selectedComplaint.problemImage && (
              <div className="mt-6">

                <h3 className="text-lg font-semibold text-center mb-3">
                  Complaint Image
                </h3>

                <div className="border border-white/10 rounded-lg overflow-hidden bg-black/20 flex justify-center">

                  <img
                    src={selectedComplaint.problemImage}
                    alt="Complaint"
                    className="max-w-full max-h-[400px] object-contain"
                  />

                </div>

              </div>
            )}

            <div className="flex justify-end mt-6">

              <button
                onClick={closeModal}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition"
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}