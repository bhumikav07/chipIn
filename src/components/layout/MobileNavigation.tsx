
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  ReceiptText,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Settings,
  Wallet,
  X,
  Plus,
} from "lucide-react";

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigationItems = [
  { label: "Overview", path: "/", icon: LayoutDashboard },
  { label: "My Groups", path: "/groups", icon: Users },
  { label: "All Expenses", path: "/expenses", icon: ReceiptText },
  { label: "Settlements", path: "/settlements", icon: ArrowLeftRight },
  { label: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
];

export default function MobileNavigation({
  isOpen,
  onClose,
}: MobileNavigationProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">

      {/* Overlay */}
      <button
        aria-label="Close navigation"
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
      />

      {/* Drawer */}
      <aside className="relative z-10 w-[280px] max-w-[85vw] h-full bg-white shadow-xl flex flex-col p-5">

        {/* Brand */}
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <div className="bg-[#4E2A7A] text-white p-2 rounded-xl">
              <Wallet size={22} />
            </div>

            <span className="text-2xl font-bold text-[#4E2A7A]">
              ChipIn
            </span>
          </div>

          <button
            onClick={onClose}
            aria-label="Close menu"
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Add Expense */}
        <button
          onClick={onClose}
          className="flex items-center justify-center gap-2 w-full rounded-xl bg-[#4E2A7A] text-white py-3 mb-8"
        >
          <Plus size={18} />
          Add Expense
        </button>

        {/* Navigation */}
        <nav className="flex flex-col gap-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium ${
                    isActive
                      ? "bg-[#F1EBF7] text-[#4E2A7A]"
                      : "text-gray-500 hover:bg-gray-50"
                  }`
                }
              >
                <Icon size={19} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-auto border-t pt-5">
          <NavLink
            to="/settings"
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-3 text-gray-500"
          >
            <Settings size={19} />
            Settings
          </NavLink>
        </div>

      </aside>
    </div>
  );
}
