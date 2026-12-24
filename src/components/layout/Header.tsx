
import {
  Bell,
  Search,
  ChevronDown,
  Menu,
} from "lucide-react";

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
  return (
    <header className="h-[76px] bg-white border-b border-gray-200 px-4 md:px-6 lg:px-10 flex items-center justify-between">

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

        <button
          aria-label="Search"
          className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-500 hover:bg-[#F1EBF7] hover:text-[#4E2A7A]"
        >
          <Search size={19} />
        </button>

        <button
          aria-label="Notifications"
          className="relative w-9 h-9 flex items-center justify-center rounded-xl text-gray-500 hover:bg-[#F1EBF7]"
        >
          <Bell size={19} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border border-white" />
        </button>

        <button className="flex items-center gap-2 md:gap-3 md:pl-4 md:border-l border-gray-200">

          <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-[#F1EBF7] text-[#4E2A7A] flex items-center justify-center font-semibold">
            U
          </div>

          <div className="hidden lg:block text-left">
            <p className="text-sm font-semibold text-gray-800">
              User
            </p>
            <p className="text-xs text-gray-400">
              My Account
            </p>
          </div>

          <ChevronDown
            size={16}
            className="hidden lg:block text-gray-400"
          />

        </button>
      </div>
    </header>
  );
}
