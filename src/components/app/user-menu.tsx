import { signOut } from "@/server/actions/auth";
import { getMyProfile } from "@/server/data/profiles";
import { Button } from "@/components/ui/button";

export async function UserMenu() {
  const profile = await getMyProfile();
  return (
    <div className="flex items-center gap-3">
      <span className="hidden text-sm text-muted-foreground sm:inline">
        {profile.fullName ?? profile.email}
      </span>
      <form action={signOut}>
        <Button type="submit" variant="secondary" className="h-10! px-3! sm:px-4!">
          Uitloggen
        </Button>
      </form>
    </div>
  );
}
