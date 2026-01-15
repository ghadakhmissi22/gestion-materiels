"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import ProtectedPage from "../components/ProtectedPage";
import { apiFetch } from "../lib/api";
import { statusBadgeClass, statusLabel } from "../lib/ui";

export default function Home() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    apiFetch("/stats")
      .then((data) => mounted && setStats(data))
      .catch((e) => mounted && setError(e.message));
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <ProtectedPage>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">Tableau de bord</h1>
          <div className="text-muted">Vue d’ensemble du parc matériel</div>
        </div>
        <div className="d-flex gap-2">
          <Link className="btn btn-outline-primary" href="/scan">
            Scanner un code-barres
          </Link>
          <Link className="btn btn-primary" href="/materials/new">
            Ajouter un matériel
          </Link>
        </div>
      </div>

      {error ? <div className="alert alert-danger">{error}</div> : null}

      <div className="row g-3">
        <div className="col-12 col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="text-muted">Total matériels</div>
              <div className="display-6 fw-semibold">{stats?.total ?? "—"}</div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-8">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex align-items-center justify-content-between">
                <h2 className="h6 mb-0">Répartition par état</h2>
                <Link className="btn btn-sm btn-outline-secondary" href="/materials">
                  Voir la liste
                </Link>
              </div>
              <hr />
              <div className="row g-2">
                {Object.entries(stats?.byStatus || {}).map(([status, count]) => (
                  <div className="col-12 col-sm-6 col-lg-3" key={status}>
                    <div className="border rounded p-3 bg-body">
                      <div className="d-flex align-items-center justify-content-between">
                        <span className={`badge ${statusBadgeClass(status)}`}>{statusLabel(status)}</span>
                        <span className="h4 mb-0">{count}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {!stats ? <div className="text-muted">Chargement…</div> : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedPage>
  );
}
