
import type { ReactNode } from "react";
import { WalletCards, Users } from "lucide-react";
import { Link } from "react-router-dom";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#FAF9FB] flex">
      {/* Branding panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#4E2A7A] text-white flex-col justify-between p-12 xl:p-16">
        <Link to="/" className="flex items-center gap-3 w-fit">
          <div className="rounded-xl bg-white/15 p-2.5">
            <WalletCards size={28} />
          </div>
          <span className="text-2xl font-bold tracking-tight">
            ChipIn
          </span>
        </Link>

        <div className="max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
            <Users size={16} />
            Let's go Dutch!
          </div>

          <h1 className="text-4xl xl:text-5xl font-bold leading-tight">
            Share more.
            <br />
            Stress less.
          </h1>

          <p className="text-lg leading-relaxed text-white/75">
            Manage group expenses with ease.
          </p>

        </div>

        <p className="text-sm text-white/60">
          © {new Date().getFullYear()} ChipIn. All rights reserved.
        </p>
      </div>

      {/* Authentication content */}
      <div className="flex flex-1 flex-col">
        {/* Mobile branding */}
        <div className="flex items-center justify-center pt-8 lg:hidden">
          <Link to="/" className="flex items-center gap-2 text-[#4E2A7A]">
            <WalletCards size={28} />
            <span className="text-2xl font-bold">ChipIn</span>
          </Link>
        </div>

        <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8">
          <div className="w-full max-w-md">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
