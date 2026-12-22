import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AppShell } from "@/components/shared/app-shell";
import { getUserContextById, hasAnyPermission } from "@/modules/identity-access/service";
import { authEntryPath } from "@/lib/open-access";
import { getDefaultHomePath } from "@/modules/identity-access/middleware";

export default async function ChefLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect(authEntryPath());

  const user = await getUserContextById(session.user.id);
  if (!user) redirect(authEntryPath());

  const canAccessChef = hasAnyPermission(user, [
    "tastings.create",
    "tastings.edit",
    "tastings.submit",
  ]);
  if (!canAccessChef) redirect(getDefaultHomePath(user));

  return (
    <AppShell user={{ name: user.name, role: user.role, permissionKeys: user.permissionKeys }}>
      {children}
    </AppShell>
  );
}
