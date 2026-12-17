import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import type { Role } from "@/lib/generated/prisma";

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      department: true,
    },
  });

  return user;
}

export async function requirePageUser(role?: Role) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (role && user.role !== role) {
    redirect(user.role === "MANAGER" ? "/manager" : "/employee");
  }
  return user;
}
