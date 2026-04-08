import { redirect } from "next/navigation";

import { getAccessToken } from "@/lib/tokens";

export default async function RootPage() {
  const token = await getAccessToken();
  if (token) {
    redirect("/admins");
  } else {
    redirect("/login");
  }
}
