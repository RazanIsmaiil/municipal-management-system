import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import CreateComplaint from "./pages/CreateComplaint";
import MyComplaints from "./pages/MyComplaints";
import ComplaintDetails from "./pages/ComplaintDetails";
import Notifications from "./pages/Notifications";
import AdminStats from "./pages/AdminStats";
import ManageComplaints from "./pages/ManageComplaints";
import ManageEvents from "./pages/ManageEvents";
import AssignedComplaints from "./pages/AssignedComplaints";
import CitizenEvents from "./pages/CitizenEvents";
import Home from "./pages/Home";
import EventDetails from "./pages/EventDetails";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import AdminUsers from "./pages/AdminUsers";
import ManageComplaintDetails from "./pages/ManageComplaintDetails";
import Profile from "./pages/Profile";
import { useEffect } from "react";
import CitizenRequests from "./pages/CitizenRequests";
import LocalDirectory from "./pages/LocalDirectory";
import Marketplace from "./pages/Marketplace";

function App() {
  useEffect(() => {
  const theme = localStorage.getItem("theme");

  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}, []);
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
            path="/dashboard"
            element={
           <ProtectedRoute>
           <Dashboard />
           </ProtectedRoute>
  }
/>

<Route
  path="/create-complaint"
  element={
    <ProtectedRoute allowedRoles={["citizen"]}>
      <CreateComplaint />
    </ProtectedRoute>
  }
/>

<Route
  path="/my-complaints"
  element={
    <ProtectedRoute allowedRoles={["citizen"]}>
      <MyComplaints />
    </ProtectedRoute>
  }
/>

<Route
  path="/complaints/:id"
  element={
    <ProtectedRoute allowedRoles={["citizen", "admin", "supervisor"]}>
      <ComplaintDetails />
    </ProtectedRoute>
  }
/>

<Route
  path="/notifications"
  element={
    <ProtectedRoute allowedRoles={["citizen", "admin", "supervisor"]}>
      <Notifications />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/stats"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminStats />
    </ProtectedRoute>
  }
/>
 <Route
  path="/admin/complaints"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <ManageComplaints />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/events"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <ManageEvents />
    </ProtectedRoute>
  }
/>
<Route
  path="/supervisor/assigned-complaints"
  element={
    <ProtectedRoute allowedRoles={["supervisor"]}>
      <AssignedComplaints />
    </ProtectedRoute>
  }
/>
<Route
  path="/events"
  element={
    <ProtectedRoute allowedRoles={["citizen"]}>
      <CitizenEvents />
    </ProtectedRoute>
  }
/>
<Route
  path="/events/:id"
  element={
    <ProtectedRoute allowedRoles={["citizen", "admin"]}>
      <EventDetails />
    </ProtectedRoute>
  }
/>
<Route path="/forgot-password" element={<ForgotPassword />} />
<Route path="/reset-password" element={<ResetPassword />} />

<Route
  path="/admin/users"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminUsers />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/complaints/:id/manage"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <ManageComplaintDetails />
    </ProtectedRoute>
  }
/>
<Route
  path="/profile"
  element={
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  }
/>
<Route path="/citizen-requests" element={<CitizenRequests />} />
<Route path="/directory" element={<LocalDirectory />} />
<Route
  path="/marketplace"
  element={
    <ProtectedRoute allowedRoles={["citizen"]}>
      <Marketplace />
    </ProtectedRoute>
  }
/>
    </Routes>
  );
}

export default App;
