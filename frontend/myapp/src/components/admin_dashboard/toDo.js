import React, { useEffect, useState } from "react";
import { MdCheckCircle } from "react-icons/md";
import { CgSandClock } from "react-icons/cg";
import { BsListTask } from "react-icons/bs";
import { GiCrossMark } from "react-icons/gi";
import toast, { Toaster } from "react-hot-toast";
import axios from "axios";

export default function ToDo(props) {
  const getTime = () => {
    const newDate = new Date();
    return newDate.toISOString().slice(0, 19).replace("T", " ");
  };

  const today = getTime().slice(0, 10);

  const [empList, setEmpList] = useState([]);
  const [assigning, setAssigning] = useState(false);

  const [form, setForm] = useState({
    id: props.description.complaint_number,
    estimatedDate: props.description.estimated_time
      ? props.description.estimated_time.slice(0, 10)
      : today,
    empAssigned: props.description.empAssignedId || "",
    empId: props.adminId,
    comment_time: getTime(),
  });

  const [form2, setForm2] = useState({
    id: props.description.complaint_number,
    commentTime: getTime(),
    comment: "",
    empId: props.adminId,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleChange2 = (e) => {
    setForm2((prev) => ({
      ...prev,
      comment: e.target.value,
    }));
  };

  const getEmp = async () => {
    const deptName = props.description.complaint_type;

    try {
      const res = await axios.get(
        `/employee/getEmpByDept/${encodeURIComponent(deptName)}`
      );

      setEmpList(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log("Employee fetch error:", err);
      toast.error("Failed to load employees");
      setEmpList([]);
    }
  };

  useEffect(() => {
    getEmp();
  }, [props.description.complaint_type]);

  const updateComplaintWithEmp = async () => {
    if (!form.empAssigned) {
      toast.error("Please select an employee");
      return;
    }

    if (!form.estimatedDate) {
      toast.error("Please select estimated completion date");
      return;
    }

    try {
      setAssigning(true);

      const data = {
        id: form.id,
        estimatedDate: form.estimatedDate,
        empAssigned: form.empAssigned,
        empId: props.adminId,
        comment_time: getTime(),
      };

      const res = await axios.post(
        "/complaint/updateEmpDate",
        data
      );

      if (res.status === 200) {
        toast.success("Employee assigned successfully");

        setForm((prev) => ({
          ...prev,
          comment_time: getTime(),
        }));
      }
    } catch (err) {
      console.log("Assignment error:", err);
      toast.error("Failed to assign employee");
    } finally {
      setAssigning(false);
    }
  };

  const submitComment = async () => {
    if (!form2.comment.trim()) {
      return;
    }

    try {
      const data = {
        ...form2,
        commentTime: getTime(),
      };

      const res = await axios.post(
        "/complaint/addcomment",
        data
      );

      if (res.status === 200 && res.data.commentCreated) {
        toast.success("Comment added!");

        setForm2((prev) => ({
          ...prev,
          comment: "",
          commentTime: getTime(),
        }));
      }
    } catch (err) {
      console.log("Comment error:", err);
      toast.error("Failed to add comment");
    }
  };

  const submitData = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submitComment();
    }
  };

  return (
    <div
      className={`
        bg-[#303030]
        w-full
        h-max
        p-4
        rounded-xl
        shadow-md
        shadow-black
        hover:bg-gray-800
        transition
        ${
          props.isdraggable &&
          props.description.complaint_number?.toString() ===
            props.dragid?.toString()
            ? "opacity-50"
            : "opacity-100"
        }
        overflow-visible
        relative
        z-50
      `}
    >
      <Toaster position="top-right" />

      <div className="flex flex-col items-start gap-4">

        <div className="flex flex-row items-center gap-4">
          {props.column === "To Do" && (
            <BsListTask className="text-lg text-blue-400" />
          )}

          {props.column === "Done" && (
            <MdCheckCircle className="text-lg text-green-400" />
          )}

          {props.column === "In Progress" && (
            <CgSandClock className="text-lg text-yellow-400" />
          )}

          {props.column === "Rejected" && (
            <GiCrossMark className="text-lg text-red-800" />
          )}

          <h1 className="text-white text-sm">
            {props.description.complaint_type || "Complaint"}
          </h1>
        </div>

        <h1 className="text-white text-xs py-1 px-2 rounded-xl bg-[#697d36]">
          {props.description.complaint_description || "No description"}
        </h1>

        <h1 className="text-white text-xs py-1 px-2 rounded-xl bg-[#0a5d83]">
          CUId: {props.description.complaint_number}
        </h1>

        <div className="flex gap-3">

          <h1 className="text-white text-xs py-1 px-2 rounded-xl bg-[#c87070]">
            {props.description.priority ?? "Low"}
          </h1>

          <h1 className="text-white text-xs py-1 px-2 rounded-xl bg-[#2d5585]">
            {props.description.estimated_time
              ? `ET: ${props.description.estimated_time.slice(0, 10)}`
              : "ET: TBA"}
          </h1>

        </div>

        {props.column === "To Do" && (
          <div className="w-full flex flex-col gap-3">

            <select
              name="empAssigned"
              onChange={handleChange}
              value={form.empAssigned}
              className="w-full px-3 py-2 rounded-lg bg-white text-black border border-gray-300 outline-none"
            >
              <option value="">
                Select Employee
              </option>

              {empList.map((emp) => (
                <option
                  key={emp.ssn}
                  value={emp.ssn}
                >
                  {emp.employee_name}
                </option>
              ))}
            </select>

            {empList.length === 0 && (
              <p className="text-xs text-red-400">
                No employees available for this department.
              </p>
            )}

            <input
              name="estimatedDate"
              type="date"
              min={today}
              onChange={handleChange}
              value={form.estimatedDate}
              className="w-full rounded-lg px-3 py-2 bg-black/40 text-white border border-gray-600"
            />

            <button
              type="button"
              onClick={updateComplaintWithEmp}
              disabled={assigning || !form.empAssigned}
              className={`w-full px-4 py-2 rounded-lg font-semibold transition ${
                assigning || !form.empAssigned
                  ? "bg-gray-600 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {assigning
                ? "Assigning..."
                : props.description.empAssignedId
                ? "Reassign Employee"
                : "Assign Employee"}
            </button>

          </div>
        )}

        <div className="flex gap-2 w-full">

          <h1 className="text-white text-xs py-1 px-2 rounded-xl bg-[#85462d] w-5/12">
            RD:{" "}
            {props.description.registration_date
              ? props.description.registration_date.slice(0, 10)
              : "N/A"}
          </h1>

          {props.description.empAssignedId && (
            <h1 className="text-white text-xs py-1 px-2 rounded-xl bg-[#655a0b] w-6/12">
              EmpId: {props.description.empAssignedId}
            </h1>
          )}

        </div>

        <input
          type="text"
          name="comment"
          value={form2.comment}
          onKeyDown={submitData}
          onChange={handleChange2}
          placeholder="Write a note"
          className="w-11/12 px-3 py-1 rounded-xl bg-[#2d5585] text-white text-xs outline-none"
        />

      </div>
    </div>
  );
}