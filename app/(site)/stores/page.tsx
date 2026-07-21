// app/(site)/stores/page.tsx
import { Suspense } from "react";
import { getMalls, getStores } from "@/sanity/lib/queries";
import { StoresDirectoryClient } from "@/components/stores/StoresDirectoryClient";

export default async function StoresPage() {
  const [stores, malls] = await Promise.all([getStores(), getMalls()]);

  return (
    <Suspense>
      <StoresDirectoryClient stores={stores} malls={malls} />
    </Suspense>
  );
}
