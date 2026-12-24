
import { Link } from "react-router-dom";

import AuthLayout from "../components/AuthLayout";
import ResetPasswordForm from "../components/ResetPasswordForm";
import { useAuth } from "@/contexts/AuthContext";

export default function ResetPasswordPage() {
  const { session, loading, isPasswordRecovery } = useAuth();

  return (
    <AuthLayout>
      {loading ? (
        <div className="py-12 text-center text-sm text-gray-500">
          Verifying your recovery session...
        </div>
        ) : session && isPasswordRecovery ? (
            <ResetPasswordForm />
        ) : (
        <div className="rounded-xl border p-6 text-center">
          <h2 className="text-xl font-semibold">
            Reset link expired or invalid
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Please request a new password reset link to continue.
          </p>

          <Link
            to="/forgot-password"
            className="mt-4 inline-block font-semibold text-[#4E2A7A] hover:underline"
          >
            Request a new reset link
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}
