"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { isClerkEnabled } from "@/lib/auth/isClerkEnabled";

const navigation = [
  { name: "Dashboard", href: "/admin/dashboard", icon: "📊" },
  { name: "Today&apos;s Queue", href: "/admin/queue", icon: "📋" },
  { name: "Doctors", href: "/admin/doctors", icon: "👨‍⚕️" },
  { name: "Appointments", href: "/admin/appointments", icon: "📅" }
];

export function Sidebar() {
  const pathname = usePathname();
  const clerkEnabled = isClerkEnabled();

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="text-xl">🏥</div>
            <div className="font-semibold text-gray-900">Hospital Queue</div>
          </div>
          {clerkEnabled ? (
            <UserButton />
          ) : (
            <div className="text-xs text-gray-500">Auth disabled</div>
          )}
        </div>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={`
                    flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors
                    ${isActive
                      ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    }
                  `}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="text-xs text-gray-500">
          <div>Hospital Queue Management</div>
          <div>Version 1.0</div>
        </div>
      </div>
    </aside>
  );
}