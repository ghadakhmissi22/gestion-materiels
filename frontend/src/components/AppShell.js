"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { clearToken, clearUser, getUser } from "../lib/auth";

function NavLink({ href, active, children }) {
  return (
    <Link
      href={href}
      className={`nav-link d-flex align-items-center justify-content-between px-3 py-2 rounded ${
        active ? "active" : "text-body"
      }`}
    >
      <span>{children}</span>
    </Link>
  );
}

export default function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUserState] = useState(null);

  const hideChrome = useMemo(() => {
    return pathname === "/login";
  }, [pathname]);

  useEffect(() => {
    setUserState(getUser());
  }, [pathname]);

  const isLoggedIn = Boolean(user);

  function logout() {
    clearToken();
    clearUser();
    setUserState(null);
    router.push("/login");
  }

  const dashboardActive = pathname === "/";
  const materialsActive = pathname?.startsWith("/materials");
  const scanActive = pathname === "/scan";

  if (hideChrome) {
    return <main className="container py-5">{children}</main>;
  }

  return (
    <div className="min-vh-100 d-flex flex-column">
      {/* Topbar (mobile/tablet) */}
      <nav className="navbar navbar-light bg-white border-bottom sticky-top d-lg-none">
        <div className="container-fluid">
          <button
            className="btn btn-outline-secondary"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#appSidebar"
            aria-controls="appSidebar"
            aria-label="Menu"
          >
            Menu
          </button>

          <Link className="navbar-brand fw-semibold" href="/">
            Gestion Matériels
          </Link>

          {isLoggedIn ? (
            <button className="btn btn-outline-danger" onClick={logout}>
              Déconnexion
            </button>
          ) : (
            <Link className="btn btn-outline-primary" href="/login">
              Connexion
            </Link>
          )}
        </div>
      </nav>

      {/* Offcanvas sidebar (mobile/tablet) */}
      <div
        className="offcanvas offcanvas-start d-lg-none"
        tabIndex={-1}
        id="appSidebar"
        aria-labelledby="appSidebarLabel"
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title" id="appSidebarLabel">
            Navigation
          </h5>
          <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Fermer" />
        </div>
        <div className="offcanvas-body d-flex flex-column gap-3">
          <div className="nav nav-pills flex-column gap-1">
            <NavLink href="/" active={dashboardActive}>
              Dashboard
            </NavLink>
            <NavLink href="/materials" active={materialsActive}>
              Matériels
            </NavLink>
            <NavLink href="/scan" active={scanActive}>
              Scan
            </NavLink>
          </div>

          <div className="mt-auto">
            {isLoggedIn ? (
              <div className="border-top pt-3">
                <div className="small text-muted mb-2">Connecté</div>
                <div className="fw-semibold text-truncate mb-3">{user?.email}</div>
                <button className="btn btn-outline-danger w-100" onClick={logout}>
                  Déconnexion
                </button>
              </div>
            ) : (
              <div className="border-top pt-3">
                <Link className="btn btn-primary w-100" href="/login">
                  Se connecter
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Desktop layout */}
      <div className="flex-grow-1 d-flex">
        <aside className="d-none d-lg-flex flex-column border-end bg-white" style={{ width: 280 }}>
          <div className="p-3 border-bottom">
            <Link className="h5 mb-0 d-block fw-semibold" href="/">
              Gestion Matériels
            </Link>
            <div className="text-muted small">Inventaire & suivi</div>
          </div>

          <div className="p-2">
            <div className="nav nav-pills flex-column gap-1">
              <NavLink href="/" active={dashboardActive}>
                Dashboard
              </NavLink>
              <NavLink href="/materials" active={materialsActive}>
                Matériels
              </NavLink>
              <NavLink href="/scan" active={scanActive}>
                Scan
              </NavLink>
            </div>
          </div>

          <div className="mt-auto p-3 border-top">
            {isLoggedIn ? (
              <>
                <div className="small text-muted">Connecté</div>
                <div className="fw-semibold text-truncate mb-3">{user?.email}</div>
                <button className="btn btn-outline-danger w-100" onClick={logout}>
                  Déconnexion
                </button>
              </>
            ) : (
              <Link className="btn btn-primary w-100" href="/login">
                Se connecter
              </Link>
            )}
          </div>
        </aside>

        <div className="flex-grow-1">
          <main className="container-fluid py-4">{children}</main>
        </div>
      </div>
    </div>
  );
}
