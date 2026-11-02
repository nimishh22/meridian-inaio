import "server-only";
import { notFound } from "next/navigation";
import { currentUser, isAdmin } from "./supabase";

/** 404s in production unless the signed-in user's email equals ADMIN_EMAIL. Dev and test builds pass. */
export async function requireAdminOrDev() {
  if (process.env.NODE_ENV !== "production") return;
  const user = await currentUser();
  if (!isAdmin(user)) notFound();
}
