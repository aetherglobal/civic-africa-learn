import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import SignIn from "@/views/SignIn";

export default async function Page() {
  if ((await auth()).userId) redirect("/dashboard");
  return <SignIn />;
}
