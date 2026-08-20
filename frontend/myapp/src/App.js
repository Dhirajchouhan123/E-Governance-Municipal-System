import "./axiosConfig";
import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import React from "react";

import Home from "./components/home/home";
import Login from "./components/Login_Signup/login";
import CitizenSignup from "./components/Login_Signup/citizen_signup";

import WorkerDashboard from "./components/worker_dashboard/workerDashPage";
import AssignedComplaintsPage from "./components/worker_dashboard/AssignedComplaintsPage";
import QuickUpdatePage from "./components/worker_dashboard/QuickUpdatePage";

import ComplaintPage from "./components/complaint/complaintPage";
import UserCompalints from "./components/userPages/userPage";

import AdminDashboard from "./components/admin_dashboard/adminDashPage";

import SuccessMsgPage from "./components/successPage";
import ComplaintDetailPage from "./components/complaint/complaintDetailPage";

import { UserContext } from "./components/context";

import Contact from "./components/contact_us/contact";
import About from "./components/about_us/about1";

import WorkerSignup from "./components/Login_Signup/worker_signup";

import CorporatorDashboard from "./components/corporator_dashboard/corporatorDashPage";
import CorporatorComplaintDetailPage from "./components/corporator_dashboard/complaintDetailPage";

import AdminLogin from "./components/Login_Signup/adminLogin";
import EmployeeLogin from "./components/Login_Signup/employeeLogin";
import LoginChoice from "./components/Login_Signup/loginChoice";

import SearchResultPage from "./components/search/searchResultPage";

import CitizenHome from "./components/home/CitizenHome";
import EmployeeHome from "./components/home/EmployeeHome";
import AdminHome from "./components/home/AdminHome";

function App() {
  const [value, setValue] = React.useState({
    exists: false,
    loading: true
  });

  React.useEffect(() => {
    const restoreSession = async () => {
      try {
        const API_URL =
          process.env.REACT_APP_API_URL || "http://localhost:3307";

        const response = await fetch(
          `${API_URL}/user/session`,
          {
            method: "GET",
            credentials: "include"
          }
        );

        const data = await response.json();

        if (data.authenticated) {
          setValue({
            exists: true,
            loading: false,
            type: data.type,
            user: data.user,
            user_id: data.user_id,
            profile_image: data.profile_image
          });
        } else {
          setValue({
            exists: false,
            loading: false
          });
        }
      } catch (error) {
        console.log("Session restore failed:", error);

        setValue({
          exists: false,
          loading: false
        });
      }
    };

    restoreSession();
  }, []);

  return (
    <div className="App">
      <Router>
        <UserContext.Provider value={{ value, setValue }}>
          <Routes>

            <Route path="/" element={<Home />} />

            <Route path="/loginchoice" element={<LoginChoice />} />

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<CitizenSignup />} />

            <Route path="/adminlogin" element={<AdminLogin />} />

            <Route path="/employeelogin" element={<EmployeeLogin />} />

            <Route path="/userhome" element={<CitizenHome />} />

            <Route path="/employeehome" element={<EmployeeHome />} />

            <Route
              path="/empdash"
              element={<WorkerDashboard />}
            />

            <Route
              path="/emp/assigned"
              element={<AssignedComplaintsPage />}
            />

            <Route
              path="/emp/update"
              element={<QuickUpdatePage />}
            />

            <Route
              path="/complaint"
              element={<ComplaintPage />}
            />

            <Route
              path="/usercomplaints"
              element={<UserCompalints />}
            />

            <Route
              path="/admindash"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/taskassign"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/employees"
              element={<AdminDashboard />}
            />

            <Route
              path="/adminhome"
              element={<AdminHome />}
            />

            <Route
              path="/corporatordash"
              element={<CorporatorDashboard />}
            />

            <Route
              path="/success"
              element={<SuccessMsgPage />}
            />

            <Route
              path="/viewcomplaint"
              element={<ComplaintDetailPage />}
            />

            <Route
              path="/viewcorporatorcomplaint"
              element={<CorporatorComplaintDetailPage />}
            />

            <Route
              path="/search"
              element={<SearchResultPage />}
            />

            <Route
              path="/contact"
              element={<Contact />}
            />

            <Route
              path="/about"
              element={<About />}
            />

            <Route
              path="/workersignup"
              element={<WorkerSignup />}
            />

          </Routes>
        </UserContext.Provider>
      </Router>
    </div>
  );
}

export default App;