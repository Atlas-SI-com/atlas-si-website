import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function RootIndexPage() {
  const hdrs = await headers();
  const acceptLang = (hdrs.get("accept-language") || "").toLowerCase();

  if (acceptLang.startsWith("fr")) {
    redirect("/fr");
  }
  if (acceptLang.startsWith("en")) {
    redirect("/en");
  }
  redirect("/pt-br");
}
