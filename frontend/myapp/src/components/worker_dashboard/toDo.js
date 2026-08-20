import React, { useState } from "react";
import { MdCheckCircle } from "react-icons/md";
import { CgSandClock } from "react-icons/cg";
import { FiTool } from "react-icons/fi";
import toast, { Toaster } from "react-hot-toast";
import axios from "axios";

export default function ToDo(props) {
    const newDate = new Date();

    const year = newDate.getFullYear();
    const month = String(newDate.getMonth() + 1).padStart(2, "0");
    const date = String(newDate.getDate()).padStart(2, "0");
    const hours = String(newDate.getHours()).padStart(2, "0");
    const minutes = String(newDate.getMinutes()).padStart(2, "0");
    const seconds = String(newDate.getSeconds()).padStart(2, "0");

    const comment_time =
        `${year}-${month}-${date} ${hours}:${minutes}:${seconds}`;

    const [form, setForm] = useState({
        id: props.description.complaint_number,
        commentTime: comment_time,
        comment: "",
        empId: props.empId
    });

    const handleChange = (e) => {
        setForm(form => ({
            ...form,
            comment: e.target.value
        }));
    };

    const submitData = (e) => {
        if (e.key === "Enter") {
            const newDate = new Date();

            const year = newDate.getFullYear();
            const month = String(
                newDate.getMonth() + 1
            ).padStart(2, "0");

            const date = String(
                newDate.getDate()
            ).padStart(2, "0");

            const hours = String(
                newDate.getHours()
            ).padStart(2, "0");

            const minutes = String(
                newDate.getMinutes()
            ).padStart(2, "0");

            const seconds = String(
                newDate.getSeconds()
            ).padStart(2, "0");

            const comment_time =
                `${year}-${month}-${date} ${hours}:${minutes}:${seconds}`;

            const updatedForm = {
                ...form,
                commentTime: comment_time,
                empId: props.empId
            };

            setForm(updatedForm);

            submitComment(updatedForm);
        }
    };

    const submitComment = async (commentData) => {
        try {
            const response = await axios.post(
                "/complaint/addcomment",
                commentData
            );

            console.log(response);

            if (
                response.status === 200 &&
                response.data?.commentCreated === true
            ) {
                toast.success(
                    "Comment Registered Successfully!!"
                );

                setForm(form => ({
                    ...form,
                    comment: ""
                }));
            }
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <div
            className={`bg-[#303030] w-full h-max p-4 shadow-md shadow-gray-900 rounded-xl hover:bg-gray-800 ${
                props.isdraggable &&
                props.description.complaint_number?.toString() ===
                    props.dragid?.toString()
                    ? "opacity-50"
                    : "opacity-100"
            }`}
            id={props.description.complaint_number}
        >

            <Toaster />

            <div className="flex flex-col items-start justify-center gap-4">

                <div className="flex flex-row items-center justify-center gap-4">

                    {props.column === "Done" && (
                        <MdCheckCircle className="text-lg text-green-400" />
                    )}

                    {props.column === "To Do" && (
                        <FiTool className="text-lg text-white" />
                    )}

                    {props.column === "In Progress" && (
                        <CgSandClock className="text-lg text-white" />
                    )}

                    <h1 className="text-white font-[Poppins] text-sm line-clamp-1 text-start">
                        {props.description.complaint_type || "Complaint"}
                    </h1>

                </div>

                <div className="flex flex-row items-center justify-center gap-4">

                    <h1 className="text-white font-[Poppins] text-start text-xs py-1 px-2 rounded-xl bg-[#697d36]">
                        {props.description.complaint_description}
                    </h1>

                </div>

                <div className="flex flex-row items-center justify-center gap-4">

                    <h1 className="text-white font-[Poppins] text-xs py-1 px-2 rounded-xl bg-[#85462d]">
                        RD:{" "}
                        {props.description.registration_date
                            ? props.description.registration_date.slice(0, 10)
                            : "N/A"}
                    </h1>

                    <h1 className="text-white font-[Poppins] text-xs py-1 px-2 rounded-xl bg-[#2d5585]">
                        {props.description.estimated_time === null ||
                        props.description.estimated_time === undefined
                            ? "ET : TBA"
                            : `ET: ${props.description.estimated_time.slice(0, 10)}`}
                    </h1>

                </div>

                <div className="flex flex-row items-center justify-center gap-4">

                    <h1 className="text-white font-[Poppins] text-xs py-1 px-2 rounded-xl bg-[#0a5d83]">
                        CUId: {props.description.complaint_number}
                    </h1>

                    <h1 className="text-white font-[Poppins] text-xs py-1 px-2 rounded-xl bg-[#c87070]">
                        {props.description.complaint_status}
                    </h1>

                    <h1 className="text-white font-[Poppins] text-xs py-1 px-2 rounded-xl bg-[#e98335]">
                        {props.description.priority === null ||
                        props.description.priority === undefined
                            ? "Priority : TBA"
                            : props.description.priority}
                    </h1>

                </div>

                <div className="flex flex-row items-center justify-start gap-4 w-full">

                    <input
                        type="text"
                        name="comment"
                        value={form.comment}
                        onChange={handleChange}
                        onKeyDown={submitData}
                        placeholder="Write a Note"
                        className="w-11/12 text-white font-[Poppins] text-xs py-1 px-2 rounded-xl bg-[#2d5585] outline-none"
                    />

                </div>

            </div>

        </div>
    );
}