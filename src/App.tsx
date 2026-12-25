
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./features/dashboard/Dashboard";

import LoginPage from "./features/auth/pages/LoginPage";
import SignupPage from "./features/auth/pages/SignupPage";
import ForgotPasswordPage from "./features/auth/pages/ForgotPasswordPage";
import ResetPasswordPage from "./features/auth/pages/ResetPasswordPage";
import GroupsPage from "./features/groups/pages/GroupsPage";
import GroupDetailsPage from "./features/groups/pages/GroupDetailsPage";
import AcceptInvitationPage from "./features/groups/pages/AcceptInvitationPage";

import ProtectedRoute from "./features/auth/components/ProtectedRoute";
import PublicRoute from "./features/auth/components/PublicRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public authentication routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* Password recovery route */}
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Protected routes without the main application layout */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/invitations/accept"
            element={<AcceptInvitationPage />}
          />
        </Route>
        
        {/* Protected application routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/groups" element={<GroupsPage />} />
            <Route path="/groups/:groupId" element={<GroupDetailsPage />} />

            <Route
              path="/expenses"
              element={<div>Expenses coming soon.</div>}
            />

            <Route
              path="/settlements"
              element={<div>Settlements coming soon.</div>}
            />

            <Route
              path="/analytics"
              element={<div>Analytics coming soon.</div>}
            />

            <Route
              path="/settings"
              element={<div>Settings coming soon.</div>}
            />
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
