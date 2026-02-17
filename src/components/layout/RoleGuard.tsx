"use client";

import { useAuth } from "@clerk/nextjs";
import { ReactNode } from "react";
import { isClerkEnabled } from "@/lib/auth/isClerkEnabled";

interface RoleGuardProps {
  allowedRoles: string[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function RoleGuard({ allowedRoles, children, fallback }: RoleGuardProps) {
  const { sessionClaims } = useAuth();
  const clerkEnabled = isClerkEnabled();

  // If Clerk is disabled, allow access
  if (!clerkEnabled) {
    return <>{children}</>;
  }

  const getRole = () => {
    if (!sessionClaims) return null;
    const claims = sessionClaims as any;
    return (
      claims?.metadata?.role ??
      claims?.publicMetadata?.role ??
      claims?.unsafeMetadata?.role
    );
  };

  const userRole = getRole();

  if (!userRole || !allowedRoles.includes(userRole)) {
    return (
      <>
        {fallback || (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="text-red-400">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Access Denied
                </h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>
                    You don&apos;t have permission to access this resource. 
                    Required roles: {allowedRoles.join(", ")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return <>{children}</>;
}