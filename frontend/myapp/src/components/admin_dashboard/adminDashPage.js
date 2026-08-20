import React, { useContext, useEffect, useState } from "react";
import Navbar from "../home/navbar";
import Footer from "../home/footer";
import AdminDashBody from "./task_admin_assg";
import { UserContext } from "../context";
import { useNavigate, useLocation } from "react-router-dom";
import Table from "./empManage";

export default function AdminDashboard() {
  const { value } = useContext(UserContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [tab, setTab] = useState(
    location.pathname !== "/admin/employees"
  );

  useEffect(() => {
    if (value.loading) return;

    if (!value.exists || value.type !== "admin") {
      navigate("/adminlogin");
      return;
    }
  }, [value, navigate]);

  useEffect(() => {
    if (location.pathname === "/admin/employees") {
      setTab(false);
    } else {
      setTab(true);
    }
  }, [location.pathname]);

  const handleTaskAssign = () => {
    setTab(true);
    navigate("/admin/taskassign");
  };

  const handleManageEmployees = () => {
    setTab(false);
    navigate("/admin/employees");
  };

  if (value.loading) {
    return (
      <div className="min-h-screen bg-[#171717] flex items-center justify-center">
        <p className="text-white text-xl">
          Loading...
        </p>
      </div>
    );
  }

  if (!value.exists || value.type !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#171717]">

      <Navbar />

      <div className="mt-[75px] pt-6">

        <div className="flex flex-row items-center justify-center mx-auto gap-8 w-9/12">

          <button
            onClick={handleTaskAssign}
            className={`px-8 py-2 rounded-lg text-white font-[Poppins] w-1/2 transition ${
              tab
                ? "bg-blue-900"
                : "bg-[#303030] hover:bg-blue-900"
            }`}
          >
            Task Assign
          </button>

          <button
            onClick={handleManageEmployees}
            className={`px-8 py-2 rounded-lg text-white font-[Poppins] w-1/2 transition ${
              !tab
                ? "bg-blue-900"
                : "bg-[#303030] hover:bg-blue-900"
            }`}
          >
            Manage Employee
          </button>

        </div>

        {tab && <AdminDashBody />}

        {!tab && <Table />}

      </div>

      <Footer />

    </div>
  );
}