"use client";

import { useAuth } from "@clerk/nextjs";
import { isClerkEnabled } from "@/lib/auth/isClerkEnabled";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const { userId, sessionClaims } = useAuth();
  const clerkEnabled = isClerkEnabled();

  const getRole = () => {
    if (!clerkEnabled || !sessionClaims) return null;
    const claims = sessionClaims as any;
    return (
      claims?.metadata?.role ??
      claims?.publicMetadata?.role ??
      claims?.unsafeMetadata?.role
    );
  };

  const role = getRole();

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
          {subtitle && (
            <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
          )}
        </div>
        
        {clerkEnabled && userId && (
          <div className="flex items-center space-x-4">
            {role && (
              <div className="text-sm">
                <span className="text-gray-500">Role:</span>
                <span className="ml-1 font-medium text-gray-900 capitalize">
                  {role.toLowerCase()}
                </span>
              </div>
            )}
          </div>
        )}
        
        {!clerkEnabled && (
          <div className="bg-amber-50 border border-amber-200 rounded-md px-3 py-1">
            <span className="text-amber-800 text-sm">Auth Disabled</span>
          </div>
        )}
      </div>
    </header>
  );
}