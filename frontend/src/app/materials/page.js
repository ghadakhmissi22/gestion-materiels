"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import ProtectedPage from "../../components/ProtectedPage";
import { apiFetch } from "../../lib/api";
import { statusBadgeClass, statusLabel } from "../../lib/ui";

export default function MaterialsPage() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  function formatDate(value) {
    if (!value) return "—";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleString("fr-FR");
  }

  function shortId(id) {
    if (!id) return "—";
    return String(id).slice(0, 8);
  }

  const queryString = useMemo(() => {
    const s = q.trim();
    return s ? `?q=${encodeURIComponent(s)}` : "";
  }, [q]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    apiFetch(`/materials${queryString}`)
      .then((data) => mounted && setItems(data))
      .catch((e) => mounted && setError(e.message))
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, [queryString]);

  async function deleteMaterial(id, e) {
    e.preventDefault();
    if (!confirm("Supprimer ce matériel ?")) return;
    try {
      await apiFetch(`/materials/${id}`, { method: "DELETE" });
      setItems(items.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message || "Suppression impossible");
    }
  }

  return (
    <ProtectedPage>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h1 className="h3 mb-0">Matériels</h1>
          <div className="text-muted">Inventaire et suivi</div>
        </div>
        <div className="d-flex gap-2">
          <Link className="btn btn-outline-secondary" href="/scan">
            Scan
          </Link>
          <Link className="btn btn-primary" href="/materials/new">
            Nouveau
          </Link>
        </div>
      </div>

      {error ? <div className="alert alert-danger">{error}</div> : null}

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="row g-2 align-items-center mb-3">
            <div className="col-12 col-md-6">
              <div className="input-group">
                <span className="input-group-text">Recherche</span>
                <input
                  className="form-control"
                  placeholder="Nom, catégorie, localisation, code‑barres"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
            </div>
            <div className="col-12 col-md-6 text-md-end small text-muted">
              {loading ? "Chargement…" : `${items.length} élément(s)`}
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nom</th>
                  <th>Catégorie</th>
                  <th>Code série</th>
                  <th>État</th>
                  <th>Utilisateur</th>
                  <th>Code‑barres</th>
                  <th>Date de prise</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((m) => (
                  <tr key={m.id}>
                    <td className="text-muted small">{shortId(m.id)}</td>
                    <td className="fw-semibold">{m.name}</td>
                    <td>{m.category}</td>
                    <td className="text-muted small">{m.serialNumber || "—"}</td>
                    <td>
                      <span className={`badge ${statusBadgeClass(m.status)}`}>{statusLabel(m.status)}</span>
                    </td>
                    <td className="small">{m.assignedTo?.email || "—"}</td>
                    <td className="text-muted small">{m.barcodeValue}</td>
                    <td className="text-muted small">{formatDate(m.takenAt)}</td>
                    <td className="text-end">
                      <div className="btn-group" role="group">
                        <Link className="btn btn-sm btn-outline-primary" href={`/materials/${m.id}`}>
                          Ouvrir
                        </Link>
                        <Link className="btn btn-sm btn-outline-secondary" href={`/materials/${m.id}/edit`}>
                          Modifier
                        </Link>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={(e) => deleteMaterial(m.id, e)}
                        >
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && items.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center text-muted py-4">
                      Aucun matériel
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ProtectedPage>
  );
}
