import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import SignUp from "@/views/SignUp";

export default async function Page() {
  if ((await auth()).userId) redirect("/dashboard");
  return <SignUp />;
}
