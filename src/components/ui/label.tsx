import * as React from "react";
import { cn } from "@/lib/utils";

// รูปแบบเดียวกับ shadcn/ui (new-york) ใช้ `npx shadcn@latest add label` เขียนทับได้
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex select-none items-center gap-2 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
