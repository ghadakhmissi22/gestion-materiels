"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { clearToken, clearUser, getUser } from "../lib/auth";

export default function AppNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUserState] = useState(null);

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

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand" href="/">
          Gestion Matériels
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMain"
          aria-controls="navbarMain"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="navbarMain">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className={`nav-link ${pathname === "/" ? "active" : ""}`} href="/">
                Dashboard
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${pathname?.startsWith("/materials") ? "active" : ""}`}
                href="/materials"
              >
                Matériels
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${pathname === "/scan" ? "active" : ""}`} href="/scan">
                Scan
              </Link>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-2">
            {isLoggedIn ? (
              <>
                <span className="navbar-text small text-light">{user?.email}</span>
                <button className="btn btn-outline-light btn-sm" onClick={logout}>
                  Déconnexion
                </button>
              </>
            ) : (
              <Link className="btn btn-outline-light btn-sm" href="/login">
                Connexion
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
