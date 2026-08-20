import React, { useEffect, useState } from "react";
import ToDo from "./toDo";
import {
    DragDropContext,
    Draggable,
    Droppable
} from "react-beautiful-dnd";
import _ from "lodash";

const axios = require("axios");

export default function WorkerDashBody(props) {
    const [loading, setLoading] = useState(true);
    const [isDragging, setIsDragging] = useState(false);
    const [dragId, setDragId] = useState("");

    const [state, setState] = useState({
        toDo: {
            title: "To Do",
            items: []
        },
        inProgress: {
            title: "In Progress",
            items: []
        },
        done: {
            title: "Done",
            items: []
        }
    });

    const getAllData = async () => {
        if (!props.empId) {
            return;
        }

        try {
            setLoading(true);

            const response = await axios.get(
                `/complaint/getassignedcomplaints/${props.empId}`
            );

            const complaints = response.data || [];

            const toDo = complaints.filter(
                data => data.complaint_status === "Pending"
            );

            const inProgress = complaints.filter(
                data => data.complaint_status === "Working"
            );

            const done = complaints.filter(
                data => data.complaint_status === "Resolved"
            );

            setState({
                toDo: {
                    title: "To Do",
                    items: toDo
                },
                inProgress: {
                    title: "In Progress",
                    items: inProgress
                },
                done: {
                    title: "Done",
                    items: done
                }
            });

            setLoading(false);
        } catch (err) {
            console.log(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        getAllData();
    }, [props.empId]);

    function handleOnDragStart(e) {
        setIsDragging(true);
        setDragId(e.draggableId);
    }

    async function handleOnDragEnd({
        destination,
        source,
        draggableId
    }) {
        setIsDragging(false);

        if (!destination) {
            return;
        }

        if (
            destination.index === source.index &&
            destination.droppableId === source.droppableId
        ) {
            return;
        }

        const itemCopy = {
            ...state[source.droppableId].items[source.index]
        };

        setState(prev => {
            const newState = {
                ...prev,

                [source.droppableId]: {
                    ...prev[source.droppableId],
                    items: [...prev[source.droppableId].items]
                },

                [destination.droppableId]: {
                    ...prev[destination.droppableId],
                    items: [...prev[destination.droppableId].items]
                }
            };

            newState[source.droppableId].items.splice(
                source.index,
                1
            );

            newState[destination.droppableId].items.splice(
                destination.index,
                0,
                itemCopy
            );

            return newState;
        });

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

        let status = "";

        if (destination.droppableId === "toDo") {
            status = "Pending";
        } else if (destination.droppableId === "inProgress") {
            status = "Working";
        } else if (destination.droppableId === "done") {
            status = "Resolved";
        }

        if (!status) {
            return;
        }

        await updateComplaintStatus({
            id: draggableId,
            status: status,
            empId: props.empId,
            commentTime: comment_time
        });
    }

    const updateComplaintStatus = async data => {
        try {
            console.log("Sending update:", data);

            const res = await axios.post(
                "/complaint/updatecomplaint",
                data
            );

            console.log("Update response:", res);

            if (
                res.status === 200 &&
                res.data?.value?.updated === true &&
                res.data?.value2?.commentCreated === true
            ) {
                await getAllData();
            }
        } catch (err) {
            console.log(
                "Update complaint error:",
                err.response?.data || err
            );

            await getAllData();
        }
    };

    return (
        <div className="w-full h-max bg-[#171717] py-2 mt-[70px] min-h-[700px]">

            <div className="container mx-auto h-max rounded-xl mt-6 py-2">

                <div className="flex flex-row items-center justify-center gap-4 bg-[#303030] py-2 w-11/12 mx-auto rounded-xl">

                    <h1 className="font-[Poppins] text-white font-semibold text-lg">
                        Employee Dashboard
                    </h1>

                </div>

                {!loading && (
                    <div className="flex flex-row items-start justify-between mt-4 w-11/12 mx-auto">

                        <DragDropContext
                            onDragEnd={handleOnDragEnd}
                            onDragStart={handleOnDragStart}
                        >

                            {_.map(state, (data, key) => (

                                <div
                                    key={key}
                                    className={`flex flex-col items-start justify-center w-1/4 px-6 ${
                                        isDragging
                                            ? "border-[0.5px] border-white border-dashed rounded-xl"
                                            : "border-0"
                                    }`}
                                >

                                    <h1 className="font-[Poppins] text-white text-lg py-4 text-start">
                                        {data.title}
                                    </h1>

                                    <Droppable droppableId={key}>

                                        {provided => (

                                            <div
                                                {...provided.droppableProps}
                                                ref={provided.innerRef}
                                                className="w-full"
                                            >

                                                {data.items.map(
                                                    (el, index) => (

                                                        <Draggable
                                                            key={el.complaint_number.toString()}
                                                            index={index}
                                                            draggableId={el.complaint_number.toString()}
                                                        >

                                                            {provided => (

                                                                <div
                                                                    {...provided.dragHandleProps}
                                                                    {...provided.draggableProps}
                                                                    ref={provided.innerRef}
                                                                    className="py-2"
                                                                >

                                                                    <ToDo
                                                                        description={el}
                                                                        isdraggable={isDragging}
                                                                        dragid={dragId}
                                                                        column={data.title}
                                                                        empId={props.empId}
                                                                    />

                                                                </div>

                                                            )}

                                                        </Draggable>

                                                    )
                                                )}

                                                {provided.placeholder}

                                            </div>

                                        )}

                                    </Droppable>

                                </div>

                            ))}

                        </DragDropContext>

                    </div>
                )}

            </div>

        </div>
    );
}