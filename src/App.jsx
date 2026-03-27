import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import AdminRegister from "./pages/AdminRegister.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import ViewGuestData from "./pages/ViewGuestData.jsx";
import UserLogin from "./pages/UserLogin.jsx";
import MultiStepForm from "./pages/MultiStepForm.jsx";
import UploadPage from "./pages/UploadPage.jsx";
import AllFormsPage from "./pages/AllFormsPage";
import SingleFileView from "./pages/SingleFileView.jsx";
import ViewDocumentPage from "./pages/ViewDocumentPage.jsx";
import EditFormPage from "./pages/EditFormPage.jsx";
import UserDashboard from "./pages/UserDashboard.jsx";
import VerifyPage from "./pages/VerifyPage.jsx";
import ProcessOutPage from "./pages/ProcessOutPage.jsx";
import EmployeeFinalDayForm from "./pages/EmployeeFinalDayForm.jsx";
import AdminEmployeeFinalDay from "./pages/AdminEmployeeFinalDay.jsx";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>

        {/* Default Page → User Login */}
        <Route path="/" element={<UserLogin />} />

        {/* Admin Routes */}
        <Route path="/admin-register" element={<AdminRegister />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/view-guest-data" element={<ViewGuestData />} />
         <Route path="/allforms" element={<AllFormsPage />} />
        <Route path="/view-single-document/:id/:type" element={<SingleFileView />} />
        <Route path="/view-document/:id" element={<ViewDocumentPage />} />
        <Route path="/admin-employee-final-day" element={<AdminEmployeeFinalDay />} />
         <Route path="/edit-form/:id" element={<EditFormPage />} />

        {/* User Routes */}
        <Route path="/form" element={<MultiStepForm />} />
        <Route path="/upload/:id" element={<UploadPage />} />       
        <Route path="/user-dashboard" element={<UserDashboard />} />
        <Route path="/verify" element={<VerifyPage />} />
        <Route path="/employee-final-day" element={<EmployeeFinalDayForm />} />        
        <Route path="/process-out/:id" element={<ProcessOutPage />} />
        <Route path="*" element={<h2>Page Not Found</h2>} />

      </Routes>
    </BrowserRouter>
  );
};

export default App;
