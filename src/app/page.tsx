import { redirect } from "next/navigation";
import { IntroScreen } from "@/components/welcome/intro-screen";
import { auth } from "@/lib/auth";
import { authEntryPath, isOpenAccessEnabled } from "@/lib/open-access";
import { getUserContextById } from "@/modules/identity-access/service";
import { getDefaultHomePath } from "@/modules/identity-access/middleware";

export default async function Home() {
  const session = await auth();
  if (session?.user) {
    const user = await getUserContextById(session.user.id);
    if (user) redirect(getDefaultHomePath(user));
  }

  if (!isOpenAccessEnabled()) {
    redirect(authEntryPath());
  }

  return <IntroScreen />;
}
