import { requireSession } from "@/lib/auth/guards";
import { prisma } from "@/lib/db";
import { apiError, apiSuccess, handleRouteError } from "@/lib/api/response";

export async function GET() {
  try {
    const auth = await requireSession();
    if ("response" in auth) return auth.response;

    const user = await prisma.user.findUnique({
      where: { id: auth.session.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
      },
    });

    if (!user) {
      return apiError(401, "Session is no longer valid");
    }

    return apiSuccess(user);
  } catch (error) {
    return handleRouteError(error);
  }
}
