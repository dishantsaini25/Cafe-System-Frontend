"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Loader2, Coffee } from "lucide-react";

export default function AuthGuard({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 gap-3">
        <div className="w-12 h-12 bg-amber-600 rounded-xl flex items-center justify-center shadow">
          <Coffee className="w-6 h-6 text-white" />
        </div>
        <Loader2 className="w-6 h-6 text-amber-600 animate-spin" />
        <p className="text-xs text-gray-500 dark:text-gray-400">Loading...</p>
      </div>
    );
  }

  if (!user) return null;
  return children;
}
