import { Suspense } from "react";
import WeddingRoot from "@/components/wedding/WeddingRoot";

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-svh w-full items-center justify-center bg-[#f7f1e6]">
          <div className="w-full max-w-[480px] space-y-4 px-6">
            <div className="h-[70svh] w-full animate-pulse rounded-3xl bg-[#efe3cc]" />
            <p className="text-center font-script text-2xl text-[#b96a3f]">
              Maestro &amp; Farida
            </p>
          </div>
        </div>
      }
    >
      <WeddingRoot />
    </Suspense>
  );
}
