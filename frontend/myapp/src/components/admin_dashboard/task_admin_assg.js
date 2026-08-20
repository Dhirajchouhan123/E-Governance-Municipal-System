import React, { useCallback, useContext, useEffect, useState } from "react";
import ToDo from "./toDo";
import {
  DragDropContext,
  Draggable,
  Droppable,
} from "react-beautiful-dnd";
import _ from "lodash";
import { UserContext } from "../context";
import toast from "react-hot-toast";
import axios from "axios";

export default function AdminDashBody() {
  const { value } = useContext(UserContext);

  const [loading, setLoading] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [dragId, setDragId] = useState("");
  const [adminId, setAdminId] = useState("");

  const [state, setState] = useState({
    toDo: {
      title: "To Do",
      items: [],
    },
    inProgress: {
      title: "In Progress",
      items: [],
    },
    done: {
      title: "Done",
      items: [],
    },
    rejected: {
      title: "Rejected",
      items: [],
    },
  });

  // --------------------------------------------------
  // Set admin ID from logged-in admin session
  // --------------------------------------------------
  useEffect(() => {
    if (value?.exists && value?.type === "admin") {
      setAdminId(value.user_id || "");
    }
  }, [value]);

  // --------------------------------------------------
  // Fetch all complaints
  // --------------------------------------------------
  const getAllData = useCallback(async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        "/complaint/getallcomplaints",
        {
          withCredentials: true,
        }
      );

      const complaints = Array.isArray(response.data)
        ? response.data
        : [];

      const toDo = [];
      const inProgress = [];
      const done = [];
      const rejected = [];

      complaints.forEach((data) => {
        switch (data.complaint_status) {
          case "Pending":
            toDo.push(data);
            break;

          case "Working":
            inProgress.push(data);
            break;

          case "Resolved":
            done.push(data);
            break;

          case "Rejected":
            rejected.push(data);
            break;

          default:
            // Unknown status -> keep it in To Do
            toDo.push(data);
            break;
        }
      });

      setState({
        toDo: {
          title: "To Do",
          items: toDo,
        },

        inProgress: {
          title: "In Progress",
          items: inProgress,
        },

        done: {
          title: "Done",
          items: done,
        },

        rejected: {
          title: "Rejected",
          items: rejected,
        },
      });
    } catch (error) {
      console.error(
        "Error fetching complaints:",
        error
      );

      toast.error("Failed to load complaints");

      setState({
        toDo: {
          title: "To Do",
          items: [],
        },

        inProgress: {
          title: "In Progress",
          items: [],
        },

        done: {
          title: "Done",
          items: [],
        },

        rejected: {
          title: "Rejected",
          items: [],
        },
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // --------------------------------------------------
  // Initial load
  // --------------------------------------------------
  useEffect(() => {
    if (
      value?.exists === true &&
      value?.type === "admin"
    ) {
      getAllData();
    }
  }, [value, getAllData]);

  // --------------------------------------------------
  // Update complaint status
  // --------------------------------------------------
  const updateComplaintStatus = async (data) => {
    try {
      const res = await axios.post(
        "/complaint/updatecomplaint",
        data,
        {
          withCredentials: true,
        }
      );

      if (res.status === 200) {
        const updated =
          res.data?.value?.updated === true ||
          res.data?.value?.updated === 1;

        const commentCreated =
          res.data?.value2?.commentCreated === true ||
          res.data?.value2?.commentCreated === 1;

        if (updated || commentCreated) {
          toast.success("Complaint status updated");

          await getAllData();
        } else {
          await getAllData();
        }
      }
    } catch (error) {
      console.error(
        "Update complaint status error:",
        error
      );

      toast.error(
        "Failed to update complaint status"
      );

      await getAllData();
    }
  };

  // --------------------------------------------------
  // Drag Start
  // --------------------------------------------------
  const handleOnDragStart = (result) => {
    setIsDragging(true);
    setDragId(result.draggableId);
  };

  // --------------------------------------------------
  // Drag End
  // --------------------------------------------------
  const handleOnDragEnd = async (result) => {
    setIsDragging(false);
    setDragId("");

    const {
      destination,
      source,
      draggableId,
    } = result;

    // User dropped outside a column
    if (!destination) {
      return;
    }

    // Same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    // ------------------------------------------------
    // Do not allow movement from/to Working or Resolved
    // ------------------------------------------------
    if (
      source.droppableId === "done" ||
      source.droppableId === "inProgress" ||
      destination.droppableId === "done" ||
      destination.droppableId === "inProgress"
    ) {
      toast.error("Not Allowed");
      return;
    }

    const sourceColumn =
      state[source.droppableId];

    const destinationColumn =
      state[destination.droppableId];

    if (!sourceColumn || !destinationColumn) {
      return;
    }

    const sourceItems = Array.from(
      sourceColumn.items
    );

    const destinationItems =
      source.droppableId === destination.droppableId
        ? sourceItems
        : Array.from(destinationColumn.items);

    const movedItem = sourceItems[source.index];

    if (!movedItem) {
      return;
    }

    // ------------------------------------------------
    // Move inside same column
    // ------------------------------------------------
    if (
      source.droppableId ===
      destination.droppableId
    ) {
      sourceItems.splice(source.index, 1);

      sourceItems.splice(
        destination.index,
        0,
        movedItem
      );

      setState((prev) => ({
        ...prev,

        [source.droppableId]: {
          ...prev[source.droppableId],
          items: sourceItems,
        },
      }));

      return;
    }

    // ------------------------------------------------
    // Move between columns
    // ------------------------------------------------
    sourceItems.splice(source.index, 1);

    destinationItems.splice(
      destination.index,
      0,
      movedItem
    );

    setState((prev) => ({
      ...prev,

      [source.droppableId]: {
        ...prev[source.droppableId],
        items: sourceItems,
      },

      [destination.droppableId]: {
        ...prev[destination.droppableId],
        items: destinationItems,
      },
    }));

    // ------------------------------------------------
    // Update backend for allowed destinations
    // ------------------------------------------------
    const stamp = new Date()
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");

    if (destination.droppableId === "toDo") {
      await updateComplaintStatus({
        id: draggableId,
        status: "Pending",
        empId: adminId,
        commentTime: stamp,
      });
    }

    if (
      destination.droppableId === "rejected"
    ) {
      await updateComplaintStatus({
        id: draggableId,
        status: "Rejected",
        empId: adminId,
        commentTime: stamp,
      });
    }
  };

  // --------------------------------------------------
  // Loading screen
  // --------------------------------------------------
  if (loading) {
    return (
      <div className="w-full min-h-[740px] bg-[#171717] flex items-center justify-center">
        <div className="text-center">
          <div className="text-white text-xl font-semibold">
            Loading complaints...
          </div>

          <div className="text-gray-400 text-sm mt-2">
            Please wait
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // Main
  // --------------------------------------------------
  return (
    <div className="w-full min-h-[740px] bg-[#171717]">

      <div className="container mx-auto py-4">

        {/* Header */}
        <div className="w-11/12 mx-auto mb-4">

          <div className="flex items-center justify-between">

            <div>
              <h2 className="text-white text-xl font-semibold">
                Complaint Management
              </h2>

              <p className="text-gray-400 text-sm mt-1">
                Assign complaints and manage their workflow
              </p>
            </div>

            <button
              onClick={getAllData}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
            >
              Refresh
            </button>

          </div>

        </div>

        {/* Empty state */}
        {Object.values(state).every(
          (column) =>
            column.items.length === 0
        ) ? (
          <div className="w-11/12 mx-auto bg-[#303030] rounded-xl p-10 text-center">

            <h2 className="text-white text-xl font-semibold">
              No Complaints Found
            </h2>

            <p className="text-gray-400 mt-2">
              There are currently no complaints in the system.
            </p>

            <button
              onClick={getAllData}
              className="mt-5 px-5 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition"
            >
              Refresh Complaints
            </button>

          </div>
        ) : (

          <div className="w-11/12 mx-auto overflow-x-auto">

            <DragDropContext
              onDragStart={handleOnDragStart}
              onDragEnd={handleOnDragEnd}
            >

              <div className="flex flex-row items-start gap-4 min-w-[1100px]">

                {_.map(state, (data, key) => (

                  <div
                    key={key}
                    className="flex flex-col w-1/4 min-w-[260px] bg-[#202020] rounded-xl p-4 min-h-[560px]"
                  >

                    {/* Column header */}
                    <div className="flex items-center justify-between mb-3">

                      <h1 className="font-[Poppins] text-white text-lg font-semibold">
                        {data.title}
                      </h1>

                      <span className="px-2 py-1 rounded-full bg-[#303030] text-gray-300 text-xs">
                        {data.items.length}
                      </span>

                    </div>

                    {/* Droppable */}
                    <Droppable
                      droppableId={key}
                    >
                      {(provided, snapshot) => (

                        <div
                          {...provided.droppableProps}
                          ref={provided.innerRef}
                          className={`flex-1 rounded-lg p-1 transition ${
                            snapshot.isDraggingOver
                              ? "bg-white/5"
                              : ""
                          }`}
                        >

                          {data.items.length === 0 && (
                            <div className="text-center text-gray-500 text-sm py-8">
                              No complaints
                            </div>
                          )}

                          {data.items.map(
                            (el, index) => (

                              <Draggable
                                key={String(
                                  el.complaint_number
                                )}
                                draggableId={String(
                                  el.complaint_number
                                )}
                                index={index}
                              >
                                {(provided, snapshot) => (

                                  <div
                                    ref={
                                      provided.innerRef
                                    }
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    className={`py-2 ${
                                      snapshot.isDragging
                                        ? "opacity-70"
                                        : "opacity-100"
                                    }`}
                                  >

                                    <ToDo
                                      description={el}
                                      isdraggable={
                                        isDragging
                                      }
                                      dragid={dragId}
                                      column={data.title}
                                      adminId={adminId}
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

              </div>

            </DragDropContext>

          </div>

        )}

      </div>

    </div>
  );
}