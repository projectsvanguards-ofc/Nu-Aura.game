import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { initStore } from "./auraStore";
import { initXpStore } from "./xpSystem";

/**
 * Initializes localStorage stores with the current user's ID
 * so that each user has their own separate profile/aura/inventory.
 */
export default function UserStoreInit({ children }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    base44.auth.me()
      .then((user) => {
        const uid = user?.id || user?.email || "guest";
        initStore(uid);
        initXpStore(uid);
        setReady(true);
      })
      .catch(() => {
        // fallback: use shared store
        initStore("");
        initXpStore("");
        setReady(true);
      });
  }, []);

  if (!ready) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return children;
}