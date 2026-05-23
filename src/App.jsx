import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import RequireOnboarding from "./components/RequireOnboarding";
import Landing from "./pages/Landing";
import Chat from "./pages/Chat";
import Discover from "./pages/Discover";
import ForgotPassword from "./pages/ForgotPassword";
import Login from "./pages/Login";
import Matches from "./pages/Matches";
import Profile from "./pages/Profile";
import ProfileSetup from "./pages/ProfileSetup";
import Register from "./pages/Register";
import Requests from "./pages/Requests";
import ResetPassword from "./pages/ResetPassword";
import Verify from "./pages/Verify";

const ProtectedLayout = () => (
  <div className="min-h-screen bg-[#f1ebff] text-slate-900">
    <Navbar />
    <Routes>
      <Route path="/profile/setup" element={<ProfileSetup />} />
      <Route element={<RequireOnboarding />}>
        <Route path="/discover" element={<Discover />} />
        <Route path="/requests" element={<Requests />} />
        <Route path="/matches" element={<Matches />} />
o        <Route path="/chat/:userId" element={<Chat />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/discover" replace />} />
      </Route>
    </Routes>
  </div>
);

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify" element={<Verify />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/*" element={<ProtectedLayout />} />
      </Route>
    </Routes>
  );
};

export default App;
