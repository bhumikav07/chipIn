
import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Loader2 } from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAuthErrorMessage } from "@/features/auth/services/authErrors";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordForm() {
  const { forgotPassword } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormValues) => {
    setServerError("");

    try {
      await forgotPassword(values.email);
      setSubmitted(true);
    } catch (error) {
      console.error("Forgot password error:", error);
      setServerError(getAuthErrorMessage(error));
    }
  };

  if (submitted) {
    return (
      <Card className="w-full border-0 shadow-none sm:border sm:shadow-sm">
        <CardContent className="flex flex-col items-center gap-4 pt-8 text-center">
          <CheckCircle2 size={48} className="text-green-600" />

          <CardTitle className="text-2xl">
            Check your email
          </CardTitle>

          <CardDescription className="max-w-sm">
            If an account exists for that email address, you will
            receive a password reset link. Please check your inbox.
          </CardDescription>

          <Link
            to="/login"
            className="mt-2 font-semibold text-[#4E2A7A] hover:underline"
          >
            Back to login
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full border-0 shadow-none sm:border sm:shadow-sm">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl font-bold">
          Forgot your password?
        </CardTitle>

        <CardDescription>
          Enter your registered email address and we'll send you
          a link to reset your password.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">
              Email address
            </label>

            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              {...register("email")}
              aria-invalid={!!errors.email}
            />

            {errors.email && (
              <p className="text-sm text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          {serverError && (
            <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {serverError}
            </div>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#4E2A7A] hover:bg-[#351B55]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending reset link...
              </>
            ) : (
              "Send reset link"
            )}
          </Button>

          <p className="text-center text-sm text-gray-500">
            Remember your password?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#4E2A7A] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
