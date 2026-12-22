import { redirect } from "next/navigation";
import { LoginForm } from "./login-form";
import { isOpenAccessEnabled } from "@/lib/open-access";

export default function LoginPage() {
  if (isOpenAccessEnabled()) redirect("/");
  return <LoginForm />;
}
