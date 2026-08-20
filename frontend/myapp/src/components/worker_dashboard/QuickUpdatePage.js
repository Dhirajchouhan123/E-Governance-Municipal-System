import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import Navbar from "../home/navbar";
import Sidebar from "../home/Sidebar";
import { UserContext } from "../context";
import toast, { Toaster } from "react-hot-toast";

export default function QuickUpdatePage() {
  const { value } = useContext(UserContext);

  const empId = value?.user_id;

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  const [comments, setComments] = useState({});

  useEffect(() => {
    if (empId) {
      fetchComplaints();
    }
  }, [empId]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `/complaint/getassignedcomplaints/${empId}`
      );

      setComplaints(response.data || []);
    } catch (error) {
      console.log("Fetch complaints error:", error);
      toast.error("Failed to load assigned complaints");
    } finally {
      setLoading(false);
    }
  };

  const getCurrentDateTime = () => {
    const now = new Date();

    const year = now.getFullYear();

    const month = String(now.getMonth() + 1).padStart(2, "0");

    const date = String(now.getDate()).padStart(2, "0");

    const hours = String(now.getHours()).padStart(2, "0");

    const minutes = String(now.getMinutes()).padStart(2, "0");

    const seconds = String(now.getSeconds()).padStart(2, "0");

    return `${year}-${month}-${date} ${hours}:${minutes}:${seconds}`;
  };

  const updateStatus = async (complaintId, newStatus) => {
    try {
      setUpdating(complaintId);

      const commentTime = getCurrentDateTime();

      const response = await axios.post(
        "/complaint/updatecomplaint",
        {
          id: complaintId,
          status: newStatus,
          empId: empId,
          commentTime: commentTime
        }
      );

      console.log("Status update response:", response.data);

      if (
        response.status === 200 &&
        response.data.value?.updated === true
      ) {
        toast.success(`Complaint marked as ${newStatus}`);

        await fetchComplaints();
      } else {
        toast.error("Failed to update complaint");
      }
    } catch (error) {
      console.log(
        "Update status error:",
        error.response?.data || error
      );

      toast.error("Failed to update complaint");
    } finally {
      setUpdating(null);
    }
  };

  const handleCommentChange = (complaintId, value) => {
    setComments((prev) => ({
      ...prev,
      [complaintId]: value
    }));
  };

  const submitComment = async (complaintId) => {
    const comment = comments[complaintId] || "";

    if (!comment.trim()) {
      toast.error("Please write a comment");
      return;
    }

    try {
      const commentTime = getCurrentDateTime();

      const response = await axios.post(
        "/complaint/addcomment",
        {
          id: complaintId,
          comment: comment.trim(),
          empId: empId,
          commentTime: commentTime
        }
      );

      console.log("Comment response:", response.data);

      if (
        response.status === 200 &&
        response.data.commentCreated === true
      ) {
        toast.success("Comment added successfully");

        setComments((prev) => ({
          ...prev,
          [complaintId]: ""
        }));
      } else {
        toast.error("Failed to add comment");
      }
    } catch (error) {
      console.log(
        "Add comment error:",
        error.response?.data || error
      );

      toast.error("Failed to add comment");
    }
  };

  const getStatusClass = (status) => {
    if (status === "Pending") {
      return "bg-yellow-600";
    }

    if (status === "Working") {
      return "bg-blue-600";
    }

    if (status === "Resolved") {
      return "bg-green-600";
    }

    return "bg-gray-600";
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col">

      <Navbar />

      <Sidebar role="employee" />

      <Toaster position="top-right" />

      <div className="md:ml-64 pt-24 px-6 pb-10 flex-1">

        <h1 className="text-3xl font-bold mb-8">
          Quick Update
        </h1>

        {loading && (
          <p className="text-gray-400 text-lg">
            Loading assigned complaints...
          </p>
        )}

        {!loading && complaints.length === 0 && (
          <div className="bg-white/5 border border-white/10 rounded-xl p-10 text-center">
            <p className="text-gray-400 text-lg">
              No complaints assigned to you.
            </p>
          </div>
        )}

        {!loading && complaints.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {complaints.map((complaint) => (

              <div
                key={complaint.complaint_number}
                className="bg-white/5 border border-white/10 rounded-xl p-6 shadow-lg"
              >

                <div className="flex justify-between items-start gap-4">

                  <div>
                    <h2 className="text-xl font-semibold">
                      {complaint.complaint_type || "Complaint"}
                    </h2>

                    <p className="text-gray-300 mt-2">
                      {complaint.complaint_description}
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusClass(
                      complaint.complaint_status
                    )}`}
                  >
                    {complaint.complaint_status}
                  </span>

                </div>

                <div className="flex flex-wrap gap-2 mt-5">

                  <span className="px-3 py-1 bg-blue-600 rounded text-xs">
                    CUId: {complaint.complaint_number}
                  </span>

                  <span className="px-3 py-1 bg-orange-600 rounded text-xs">
                    Priority: {complaint.priority || "Low"}
                  </span>

                  <span className="px-3 py-1 bg-gray-700 rounded text-xs">
                    Registered:{" "}
                    {complaint.registration_date
                      ? complaint.registration_date.slice(0, 10)
                      : "N/A"}
                  </span>

                </div>

                {complaint.estimated_time && (
                  <p className="text-gray-400 text-sm mt-3">
                    Estimated Completion:{" "}
                    {complaint.estimated_time.slice(0, 10)}
                  </p>
                )}

                {complaint.completion_time && (
                  <p className="text-gray-400 text-sm mt-2">
                    Completion Time:{" "}
                    {complaint.completion_time}
                  </p>
                )}

                <div className="flex flex-wrap gap-3 mt-6">

                  <button
                    onClick={() =>
                      updateStatus(
                        complaint.complaint_number,
                        "Working"
                      )
                    }
                    disabled={
                      updating === complaint.complaint_number ||
                      complaint.complaint_status === "Working"
                    }
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition"
                  >
                    {updating === complaint.complaint_number
                      ? "Updating..."
                      : "Mark Working"}
                  </button>

                  <button
                    onClick={() =>
                      updateStatus(
                        complaint.complaint_number,
                        "Resolved"
                      )
                    }
                    disabled={
                      updating === complaint.complaint_number ||
                      complaint.complaint_status === "Resolved"
                    }
                    className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition"
                  >
                    {updating === complaint.complaint_number
                      ? "Updating..."
                      : "Mark Resolved"}
                  </button>

                </div>

                <div className="mt-6">

                  <label className="block text-sm text-gray-300 mb-2">
                    Add Comment
                  </label>

                  <textarea
                    value={
                      comments[complaint.complaint_number] || ""
                    }
                    onChange={(e) =>
                      handleCommentChange(
                        complaint.complaint_number,
                        e.target.value
                      )
                    }
                    placeholder="Write a note about this complaint..."
                    rows="3"
                    className="w-full bg-black/30 border border-white/20 rounded-lg p-3 text-white placeholder-gray-500 outline-none focus:border-blue-500 resize-none"
                  />

                  <button
                    onClick={() =>
                      submitComment(
                        complaint.complaint_number
                      )
                    }
                    className="mt-3 w-full py-2 rounded-lg bg-purple-600 hover:bg-purple-700 transition"
                  >
                    Add Comment
                  </button>

                </div>

              </div>

            ))}

          </div>
        )}

      </div>

    </div>
  );
}