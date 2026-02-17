import { auth } from "@clerk/nextjs/server";
import { successResponse, errorResponse } from "@/lib/utils/apiResponse";
import { isClerkEnabled } from "@/lib/auth/isClerkEnabled";

export async function GET() {
  try {
    if (!isClerkEnabled()) {
      return successResponse({
        user: null,
        authenticated: false,
        clerkEnabled: false
      });
    }

    const { userId, sessionClaims } = await auth();
    
    if (!userId) {
      return errorResponse("Not authenticated", 401);
    }

    const role = (sessionClaims as any)?.metadata?.role ?? 
                 (sessionClaims as any)?.publicMetadata?.role ?? 
                 (sessionClaims as any)?.unsafeMetadata?.role;

    return successResponse({
      user: {
        id: userId,
        role: role || null
      },
      authenticated: true,
      clerkEnabled: true
    });
  } catch (error) {
    console.error("Auth me error:", error);
    return errorResponse("Internal server error", 500);
  }
}