"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { supabaseClient } from "@/lib/supabase/client";

const navItems = [
  { label: "Attendance", href: "/attendance" },
  { label: "Fee", href: "/fee" },
  { label: "Reports", href: "/reports" },
  { label: "Student list and records", href: "/students" },
];

export default function DashboardHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState<{
    full_name: string | null;
    role: string | null;
  } | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      const { data: userData } = await supabaseClient.auth.getUser();
      if (!userData.user) {
        if (active) setLoadingProfile(false);
        return;
      }

      const { data } = await supabaseClient
        .from("profiles")
        .select("full_name, role")
        .eq("id", userData.user.id)
        .maybeSingle();

      if (active) {
        setProfile(
          data
            ? { full_name: data.full_name ?? null, role: data.role ?? null }
            : null
        );
        setLoadingProfile(false);
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const displayName = profile?.full_name
    ? profile.full_name
    : loadingProfile
    ? "Loading..."
    : "Signed-in user";
  const displayRole = profile?.role ?? (loadingProfile ? "" : "Staff");
  const initials = useMemo(() => {
    const parts = displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "");
    return parts.join("") || "GP";
  }, [displayName]);

  const handleLogout = async () => {
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
      // Fail silently to avoid blocking the UI.
      return;
    }
    router.push("/login");
  };

  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark">GP</div>
        <div>
          <div className="brand-title">GodsPlan School OS</div>
          <div className="brand-subtitle">
            Live attendance, fees, and reporting command center
          </div>
        </div>
      </div>
      <div className="topbar-center">
        <nav className="menu" aria-label="Primary">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`menu-item${isActive ? " active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="topbar-right">
        <div className="profile">
          <div className="profile-avatar">{initials}</div>
          <div className="profile-meta">
            <div className="profile-name">{displayName}</div>
            <div className="profile-role">{displayRole}</div>
          </div>
          <button className="logout-btn" onClick={handleLogout} type="button">
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
