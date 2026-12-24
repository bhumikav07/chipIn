import {
  Bell,
  Search,
  ChevronDown,
  Menu,
  LogOut,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface HeaderProps {
  title?: string;
  subtitle?: string;
  onMenuClick: () => void;
}

export default function Header({
  title = "Overview",
  subtitle = "Welcome back to ChipIn!",
  onMenuClick,
}: HeaderProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  const displayName =
    user?.user_metadata?.display_name ||
    user?.email?.split("@")[0] ||
    "User";

  const initials = displayName
    .split(" ")
    .map((part: string) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      setSignOutError("");

      await signOut();

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Unable to sign out:", error);
      setSignOutError("Unable to sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <header className="relative z-20 h-[76px] bg-white border-b border-gray-200 px-4 md:px-6 lg:px-10 flex items-center justify-between">

      <div className="flex items-center gap-3">

        {/* Mobile menu */}
        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl text-gray-600 hover:bg-[#F1EBF7]"
        >
          <Menu size={22} />
        </button>

        <div>
          <h1 className="text-lg md:text-xl font-semibold text-gray-800">
            {title}
          </h1>

          <p className="hidden sm:block text-sm text-gray-400 mt-1">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-5">

        {/* Search */}
        <button
          aria-label="Search"
          className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-500 hover:bg-[#F1EBF7] hover:text-[#4E2A7A]"
        >
          <Search size={19} />
        </button>

        {/* Notifications */}
        <button
          aria-label="Notifications"
          className="relative w-9 h-9 flex items-center justify-center rounded-xl text-gray-500 hover:bg-[#F1EBF7]"
        >
          <Bell size={19} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border border-white" />
        </button>

        {/* Profile menu */}
        <div className="relative">

          <button
            type="button"
            onClick={() => setIsProfileMenuOpen((prev) => !prev)}
            aria-label="Open profile menu"
            aria-expanded={isProfileMenuOpen}
            className="flex items-center gap-2 md:gap-3 md:pl-4 md:border-l border-gray-200"
          >
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-[#F1EBF7] text-[#4E2A7A] flex items-center justify-center font-semibold">
              {initials}
            </div>

            <div className="hidden lg:block text-left">
              <p className="text-sm font-semibold text-gray-800">
                {displayName}
              </p>

              <p className="text-xs text-gray-400">
                My Account
              </p>
            </div>

            <ChevronDown
              size={16}
              className={`hidden lg:block text-gray-400 transition-transform ${
                isProfileMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Dropdown */}
          {isProfileMenuOpen && (
            <div className="absolute right-0 top-full mt-3 w-64 rounded-xl border border-gray-200 bg-white shadow-lg p-2">

              <div className="px-3 py-2 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-800">
                  {displayName}
                </p>

                <p className="text-xs text-gray-500 truncate">
                  {user?.email}
                </p>
              </div>

              {signOutError && (
                <p className="px-3 py-2 text-xs text-red-600">
                  {signOutError}
                </p>
              )}

              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                <LogOut size={17} />

                {isSigningOut ? "Signing out..." : "Sign out"}
              </button>

            </div>
          )}

        </div>
      </div>
    </header>
  );
}
