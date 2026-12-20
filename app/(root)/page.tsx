import { ModeToggle } from "@/components/ui/mode-toggle";

import { Button } from "@/components/ui/button";
import { UserButton } from "@clerk/nextjs";

export default function Home() {
  return (
    <div>
      <h1>Hello One</h1>
      <ModeToggle/>
      <UserButton/>
    </div>
  );
}