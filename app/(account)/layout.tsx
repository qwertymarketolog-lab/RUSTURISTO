import type { ReactNode } from "react";
import "@/app/(account)/account.css";
import { C1Provider } from "@/components/c1/C1Provider";
import { C1Shell } from "@/components/c1/C1Shell";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <C1Provider>
      <C1Shell>{children}</C1Shell>
    </C1Provider>
  );
}
