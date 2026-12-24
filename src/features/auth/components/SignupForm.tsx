
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2, CheckCircle2 } from "lucide-react";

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

const signupSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters.")
      .max(80, "Name cannot exceed 80 characters."),
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/[a-z]/, "Include at least one lowercase letter.")
      .regex(/[0-9]/, "Include at least one number."),
    confirmPassword: z.string(),
  })
  .refine(
    (values) => values.password === values.confirmPassword,
    {
      message: "Passwords do not match.",
      path: ["confirmPassword"],
    }
  );

type SignupFormValues = z.infer<typeof signupSchema>;

export default function SignupForm() {
  const { signUp } = useAuth();

  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [serverError, setServerError] = useState("");
  const [registrationComplete, setRegistrationComplete] =
    useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (values: SignupFormValues) => {
    setServerError("");

    try {
      const result = await signUp(
        values.fullName,
        values.email,
        values.password
      );

      // With email confirmation enabled, Supabase normally
      // returns a user but no active session.
      if (result.user && !result.session) {
        setRegistrationComplete(true);
      } else {
        // Email confirmation may be disabled.
        // AuthContext receives the new session.
        navigate("/", { replace: true });
      }
    } catch (error) {
      console.error("Signup error:", error);
      setServerError(getAuthErrorMessage(error));
    }
  };

  if (registrationComplete) {
    return (
      <Card className="w-full border-0 shadow-none sm:border sm:shadow-sm">
        <CardContent className="flex flex-col items-center gap-4 pt-8 text-center">
          <CheckCircle2
            size={48}
            className="text-green-600"
          />

          <CardTitle className="text-2xl">
            Check your email!
          </CardTitle>
          
          <CardDescription className="max-w-sm">
            If this email address is eligible for registration,
            you'll receive a verification link shortly.

            Please check your inbox and spam folder.
            If you already have an account, you can sign in
            or reset your password.
          </CardDescription>

          <Link
            to="/login"
            className="mt-2 flex w-full justify-center rounded-lg bg-[#4E2A7A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#351B55]"
          >
            Back to login
          </Link>

          <Link
            to="/forgot-password"
            className="text-sm font-semibold text-[#4E2A7A] hover:underline"
          >
            Forgot your password?
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full border-0 shadow-none sm:border sm:shadow-sm">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl font-bold">
          Create your account
        </CardTitle>

        <CardDescription>
          Join ChipIn and make splitting expenses easier.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >
          {/* Full Name */}
          <div className="space-y-2">
            <label htmlFor="fullName" className="text-sm font-medium">
              Full name
            </label>

            <Input
              id="fullName"
              placeholder="Enter your full name"
              autoComplete="name"
              {...register("fullName")}
              aria-invalid={!!errors.fullName}
            />

            {errors.fullName && (
              <p className="text-sm text-red-600">
                {errors.fullName.message}
              </p>
            )}
          </div>

          {/* Email */}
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

          {/* Password */}
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>

            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                autoComplete="new-password"
                className="pr-11"
                {...register("password")}
                aria-invalid={!!errors.password}
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#4E2A7A]"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            {errors.password && (
              <p className="text-sm text-red-600">
                {errors.password.message}
              </p>
            )}

            <p className="text-xs text-gray-500">
              At least 8 characters, including uppercase,
              lowercase and a number.
            </p>
          </div>

          {/* Confirm Password */}
          <div className="space-y-2">
            <label
              htmlFor="confirmPassword"
              className="text-sm font-medium"
            >
              Confirm password
            </label>

            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                className="pr-11"
                {...register("confirmPassword")}
                aria-invalid={!!errors.confirmPassword}
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((prev) => !prev)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#4E2A7A]"
                aria-label={
                  showConfirmPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            {errors.confirmPassword && (
              <p className="text-sm text-red-600">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {/* Server error */}
          {serverError && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {serverError}
            </div>
          )}

          {/* Submit */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#4E2A7A] hover:bg-[#351B55]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              "Create account"
            )}
          </Button>

          <p className="text-center text-sm text-gray-500">
            Already have an account?{" "}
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
