"use client";

import { useSearchParams } from "next/navigation";
import Invitation from "./Invitation";
import GuestManager from "./GuestManager";

/**
 * Router root (satu route):
 *   /          → undangan
 *   /?manage   → guest manager
 */
export default function WeddingRoot() {
  const params = useSearchParams();
  if (params.get("manage") !== null) {
    return <GuestManager />;
  }
  return <Invitation />;
}
