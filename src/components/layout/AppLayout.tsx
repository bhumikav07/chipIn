
import { useState, useEffect} from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Plus } from "lucide-react";

import Header from "./Header";
import Sidebar from "./Sidebar";
import MobileNavigation from "./MobileNavigation";

const pageDetails: Record<
  string,
  { title: string; subtitle: string }
> = {
  "/": {
    title: "Overview",
    subtitle: "Welcome back to ChipIn!",
  },
  "/groups": {
    title: "My Groups",
    subtitle: "Manage your groups and shared expenses.",
  },
  "/expenses": {
    title: "All Expenses",
    subtitle: "Keep track of your shared transactions.",
  },
  "/settlements": {
    title: "Settlements",
    subtitle: "Manage who owes whom.",
  },
  "/analytics": {
    title: "Analytics",
    subtitle: "Understand your spending patterns.",
  },
  "/settings": {
    title: "Settings",
    subtitle: "Manage your account preferences.",
  },
};


export default function AppLayout() {
  const location = useLocation();

  const [isMobileMenuOpen, setIsMobileMenuOpen] =
    useState(false);

  const currentPage =
    pageDetails[location.pathname] ?? pageDetails["/"];

  const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
    const handleScroll = () => {
        setIsScrolled(window.scrollY > 40);
    };

    window.addEventListener("scroll", handleScroll, {
        passive: true,
    });

    handleScroll();

    return () => {
        window.removeEventListener("scroll", handleScroll);
    };
    }, []);
    
  return (
    <div className="min-h-screen flex bg-[#FAF9FB]">

      <Sidebar />

      <div className="flex-1 min-w-0 flex flex-col">

        <Header
          title={currentPage.title}
          subtitle={currentPage.subtitle}
          onMenuClick={() => setIsMobileMenuOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-10">
          <Outlet />
        </main>

      </div>

      <MobileNavigation
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

    <button
        aria-label="Add Expense"
        title="Add Expense"
        className={`
            md:hidden
            fixed bottom-20 right-5 z-40
            flex items-center justify-center
            h-12
            bg-[#4E2A7A] text-white
            shadow-lg
            hover:bg-[#351B55]
            active:scale-95
            transition-all duration-300 ease-in-out
            ${
            isScrolled
                ? "w-12 rounded-full p-0"
                : "gap-2 rounded-full px-5"
            }
        `}
        >
        <Plus size={20} className="shrink-0" />

        <span
            className={`
            overflow-hidden whitespace-nowrap
            transition-all duration-300
            ${
                isScrolled
                ? "w-0 opacity-0"
                : "w-auto opacity-100"
            }
            `}
        >
            Add Expense
        </span>
    </button>
    </div>
    
  );
}
