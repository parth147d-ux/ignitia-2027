import { redirect } from "next/navigation";

export default function PassesRedirectPage() {
  redirect("/events");
}
