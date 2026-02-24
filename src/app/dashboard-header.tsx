"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { supabaseClient } from "@/lib/supabase/client";

const navItems = [
  {
    label: "Dashboard",
    href: "/",
    badge: "New",
    icon: (
      <svg viewBox="0 0 24 24" role="img" aria-label="">
        <path
          d="M3 12h7V3H3v9zm11 9h7v-7h-7v7zM3 21h7v-5H3v5zm11-7h7V3h-7v11z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    label: "Attendance",
    href: "/attendance",
    icon: (
      <svg viewBox="0 0 24 24" role="img" aria-label="">
        <path
          d="M4 5h16v14H4V5zm3 3h6v2H7V8zm0 4h10v2H7v-2z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    label: "Fees",
    href: "/fee",
    icon: (
      <svg viewBox="0 0 24 24" role="img" aria-label="">
        <path d="M4 7h16v10H4V7zm4 3h8v2H8v-2z" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "Reports",
    href: "/reports",
    badge: "3",
    icon: (
      <svg viewBox="0 0 24 24" role="img" aria-label="">
        <path
          d="M6 3h12v18H6V3zm3 4h6v2H9V7zm0 4h6v2H9v-2z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    label: "Students",
    href: "/students",
    icon: (
      <svg viewBox="0 0 24 24" role="img" aria-label="">
        <path
          d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-7 8a7 7 0 0 1 14 0H5z"
          fill="currentColor"
        />
      </svg>
    ),
  },
];

const pageMeta = (pathname: string) => {
  if (pathname === "/") {
    return { title: "Dashboard", subtitle: "Overview of school performance" };
  }
  if (pathname.startsWith("/attendance")) {
    return { title: "Attendance", subtitle: "Daily class attendance updates" };
  }
  if (pathname.startsWith("/fee")) {
    return { title: "Fees", subtitle: "Student balances and payment status" };
  }
  if (pathname.startsWith("/reports")) {
    return { title: "Reports", subtitle: "Exports, summaries, and insights" };
  }
  if (pathname.startsWith("/students")) {
    return { title: "Students", subtitle: "Enrollment and profile records" };
  }
  return { title: "Dashboard", subtitle: "Overview of school performance" };
};

export default function DashboardHeader({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState<{
    full_name: string | null;
    role: string | null;
  } | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [searchValue, setSearchValue] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const notificationsRef = useRef<HTMLDivElement | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    if (!showNotifications) return;

    const handleClick = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (notificationsRef.current && target) {
        if (!notificationsRef.current.contains(target)) {
          setShowNotifications(false);
        }
      }
    };

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showNotifications]);

  useEffect(() => {
    if (!showProfileMenu) return;

    const handleClick = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (profileMenuRef.current && target) {
        if (!profileMenuRef.current.contains(target)) {
          setShowProfileMenu(false);
        }
      }
    };

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showProfileMenu]);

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

  const confirmLogout = () => {
    setShowLogoutConfirm(true);
    setShowProfileMenu(false);
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchValue.trim();
    if (!query) return;
    router.push(`/search?query=${encodeURIComponent(query)}`);
  };

  const notificationItems = useMemo(
    () => [
      {
        id: "notif-1",
        title: "New fee payment recorded",
        time: "2m ago",
      },
      {
        id: "notif-2",
        title: "Attendance marked for Grade 6",
        time: "18m ago",
      },
      {
        id: "notif-3",
        title: "Report export is ready",
        time: "1h ago",
      },
    ],
    []
  );

  const meta = useMemo(() => pageMeta(pathname), [pathname]);

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">WS</div>
          <div>
            <div className="sidebar-title">Wellignton</div>
            <div className="sidebar-subtitle">School Management</div>
          </div>
        </div>
        <nav className="sidebar-nav" aria-label="Primary">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item${isActive ? " active" : ""}`}
              >
                <span className="nav-icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="nav-label">{item.label}</span>
                {item.badge ? (
                  <span className="nav-badge">{item.badge}</span>
                ) : null}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-card">
            <div className="sidebar-card-title">Need help?</div>
            <div className="sidebar-card-text">Contact the admin team.</div>
          </div>
        </div>
      </aside>

      <div className="content">
        <header className="topbar">
          <div className="topbar-title">
            <div className="page-title">{meta.title}</div>
            <div className="page-subtitle">{meta.subtitle}</div>
          </div>
          <div className="topbar-actions">
            <form className="search" onSubmit={handleSearchSubmit} role="search">
              <span className="search-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" role="img" aria-label="">
                  <path
                    d="M11 3a8 8 0 1 1-5.32 14l-2.6 2.6a1 1 0 0 1-1.42-1.42l2.6-2.6A8 8 0 0 1 11 3z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M9 9h4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <input
                type="search"
                placeholder="Search students, classes..."
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
              />
            </form>
            <div className="notifications" ref={notificationsRef}>
              <button
                className="icon-btn"
                type="button"
                aria-label="Notifications"
                onClick={() => setShowNotifications((prev) => !prev)}
              >
                <svg viewBox="0 0 24 24" role="img" aria-label="">
                  <path
                    d="M12 4a4 4 0 0 1 4 4v2.2c0 1.1.4 2.1 1.1 3l.9 1.1H6l.9-1.1c.7-.9 1.1-2 1.1-3V8a4 4 0 0 1 4-4z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M10 19a2 2 0 0 0 4 0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="notif-dot" aria-hidden="true" />
              </button>
              {showNotifications ? (
                <div className="notifications-panel">
                  <div className="notifications-title">Notifications</div>
                  {notificationItems.length === 0 ? (
                    <div className="notifications-empty">No alerts yet.</div>
                  ) : (
                    notificationItems.map((item) => (
                      <div className="notifications-item" key={item.id}>
                        <div>{item.title}</div>
                        <div className="notifications-time">{item.time}</div>
                      </div>
                    ))
                  )}
                </div>
              ) : null}
            </div>
            <button
              className="accent-btn"
              type="button"
              onClick={() => router.push("/signup")}
            >
              New Student
            </button>
            <div className="profile-menu" ref={profileMenuRef}>
              <button
                className="profile-chip"
                type="button"
                onClick={() => setShowProfileMenu((prev) => !prev)}
              >
                <div className="profile-avatar">{initials}</div>
                <div className="profile-meta">
                  <div className="profile-name">{displayName}</div>
                  <div className="profile-role">{displayRole}</div>
                </div>
                <span className="profile-caret" aria-hidden="true" />
              </button>
              {showProfileMenu ? (
                <div className="profile-panel">
                  <Link
                    className="profile-item"
                    href="/profile"
                    onClick={() => setShowProfileMenu(false)}
                  >
                    View profile
                  </Link>
                  <Link
                    className="profile-item"
                    href="/profile#password"
                    onClick={() => setShowProfileMenu(false)}
                  >
                    Change password
                  </Link>
                  <button
                    className="profile-item danger"
                    type="button"
                    onClick={confirmLogout}
                  >
                    Log out
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>
        <div className="content-body">{children}</div>
      </div>

      {showLogoutConfirm ? (
        <div className="modal-backdrop" onClick={() => setShowLogoutConfirm(false)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <h3>Confirm logout</h3>
            <div className="card-subtitle">
              Are you sure you want to log out of your account?
            </div>
            <div style={{ height: 16 }} />
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button
                className="ghost-btn"
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
              >
                Cancel
              </button>
              <button
                className="primary-btn"
                type="button"
                onClick={handleLogout}
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
