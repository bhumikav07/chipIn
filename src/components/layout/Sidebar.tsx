
import {
  LayoutDashboard,
  Users,
  ReceiptText,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Settings,
  Plus,
  Wallet,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const navigationItems = [
  {
    label: "Overview",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    label: "My Groups",
    path: "/groups",
    icon: Users,
  },
  {
    label: "All Expenses",
    path: "/expenses",
    icon: ReceiptText,
  },
  {
    label: "Settlements",
    path: "/settlements",
    icon: ArrowLeftRight,
  },
  {
    label: "Analytics",
    path: "/analytics",
    icon: ChartNoAxesCombined,
  },
];

export default function Sidebar() {
  return (
    <aside className="hidden md:flex w-[260px] shrink-0 min-h-screen bg-white border-r border-gray-200 flex-col px-5 py-7">

      {/* Brand */}
      <div className="flex items-center gap-3 px-2 mb-10">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#4E2A7A] text-white">
          <Wallet size={22} />
        </div>

        <span className="text-2xl font-bold text-[#4E2A7A]">
          ChipIn
        </span>
      </div>

      {/* Add Expense */}
      <button className="flex items-center justify-center gap-2 w-full rounded-xl bg-[#4E2A7A] text-white py-3 px-4 text-sm font-medium hover:bg-[#351B55] transition-colors mb-8">
        <Plus size={18} />
        Add Expense
      </button>

      {/* Navigation */}
      <div className="mb-3 px-3">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Menu
        </p>
      </div>

      <nav className="flex flex-col gap-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#F1EBF7] text-[#4E2A7A]"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                }`
              }
            >
              <Icon size={19} strokeWidth={1.8} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom navigation */}
      <div className="mt-auto">
        <div className="border-t border-gray-100 pt-5">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium ${
                isActive
                  ? "bg-[#F1EBF7] text-[#4E2A7A]"
                  : "text-gray-500 hover:bg-gray-50"
              }`
            }
          >
            <Settings size={19} />
            Settings
          </NavLink>
        </div>
      </div>

    </aside>
  );
}
