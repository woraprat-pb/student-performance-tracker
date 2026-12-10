"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-client";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        await signOut();
        router.replace("/login");
        router.refresh();
      }}
    >
      {loading ? "กำลังออก..." : "ออกจากระบบ"}
    </Button>
  );
}
