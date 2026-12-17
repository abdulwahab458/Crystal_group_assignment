import { compare } from "bcryptjs";
import { prisma } from "@/lib/db";
import { loginSchema } from "@/lib/validations/auth";
import {
  createSessionToken,
  setSessionCookie,
} from "@/lib/auth/session";
import { apiError, apiSuccess, handleRouteError } from "@/lib/api/response";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(400, "Invalid email or password", parsed.error.flatten());
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return apiError(401, "Invalid email or password");
    }

    const valid = await compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      return apiError(401, "Invalid email or password");
    }

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });
    await setSessionCookie(token);

    return apiSuccess({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
