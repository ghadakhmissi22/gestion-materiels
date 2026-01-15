"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import ProtectedPage from "../../../components/ProtectedPage";
import { apiFetch, apiFetchBlob } from "../../../lib/api";
import { statusBadgeClass, statusLabel } from "../../../lib/ui";

export default function MaterialDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const [material, setMaterial] = useState(null);
  const [history, setHistory] = useState([]);
  const [barcodeUrl, setBarcodeUrl] = useState(null);
  const [error, setError] = useState(null);

  const title = useMemo(() => material?.name || "Matériel", [material]);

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

  useEffect(() => {
    let mounted = true;
    setError(null);

    Promise.all([
      apiFetch(`/materials/${id}`),
      apiFetch(`/materials/${id}/history`),
      apiFetchBlob(`/materials/${id}/barcode.png`),
    ])
      .then(([m, h, blob]) => {
        if (!mounted) return;
        setMaterial(m);
        setHistory(h);
        const url = URL.createObjectURL(blob);
        setBarcodeUrl(url);
      })
      .catch((e) => mounted && setError(e.message))
      .finally(() => {});

    return () => {
      mounted = false;
      if (barcodeUrl) URL.revokeObjectURL(barcodeUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function deleteMaterial() {
    if (!confirm("Supprimer ce matériel ?")) return;
    try {
      await apiFetch(`/materials/${id}`, { method: "DELETE" });
      router.push("/materials");
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <ProtectedPage>
      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-3">
            <div className="flex-grow-1">
              <h1 className="h3 mb-2">{title}</h1>
              <div className="text-muted small mb-2">Code-barres: {material?.barcodeValue}</div>
              <div className="row g-3">
                <div className="col-12 col-md-4">
                  <div className="text-muted small">ID</div>
                  <div className="fw-semibold font-monospace">{shortId(material?.id)}</div>
                </div>
                <div className="col-12 col-md-4">
                  <div className="text-muted small">Utilisateur (email)</div>
                  <div className="fw-semibold">{material?.assignedTo?.email || "—"}</div>
                </div>
                <div className="col-12 col-md-4">
                  <div className="text-muted small">Date de prise (auto)</div>
                  <div className="fw-semibold">{formatDate(material?.takenAt)}</div>
                </div>
              </div>
            </div>
            <div className="d-flex gap-2 flex-wrap justify-content-end" style={{ minWidth: "250px" }}>
              <Link className="btn btn-outline-secondary" href="/materials">
                Retour
              </Link>
              <Link className="btn btn-outline-primary" href={`/materials/${id}/edit`}>
                Modifier
              </Link>
              <button className="btn btn-outline-danger" onClick={deleteMaterial}>
                Supprimer
              </button>
            </div>
          </div>
        </div>
      </div>

      {error ? <div className="alert alert-danger">{error}</div> : null}

      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h6">Détails du matériel</h2>
              <hr />
              <div className="row g-2">
                <div className="col-12 col-md-6">
                  <div className="text-muted small">Catégorie</div>
                  <div className="fw-semibold">{material?.category || "—"}</div>
                </div>
                <div className="col-12 col-md-6">
                  <div className="text-muted small">Code série</div>
                  <div className="fw-semibold">{material?.serialNumber || "—"}</div>
                </div>
                <div className="col-12 col-md-6">
                  <div className="text-muted small">État</div>
                  <div>
                    <span className={`badge ${statusBadgeClass(material?.status)}`}>
                      {statusLabel(material?.status)}
                    </span>
                  </div>
                </div>
                <div className="col-12 col-md-6">
                  <div className="text-muted small">Localisation</div>
                  <div className="fw-semibold">{material?.location || "—"}</div>
                </div>
                <div className="col-12 col-md-6">
                  <div className="text-muted small">Responsable</div>
                  <div className="fw-semibold">{material?.responsible || "—"}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="card shadow-sm mt-3">
            <div className="card-body">
              <h2 className="h6">Historique</h2>
              <hr />
              <div className="table-responsive">
                <table className="table table-sm align-middle">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Action</th>
                      <th>Auteur</th>
                      <th>Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((h) => (
                      <tr key={h.id}>
                        <td className="text-muted small">{new Date(h.createdAt).toLocaleString()}</td>
                        <td>
                          <span className="badge text-bg-light border">{h.action}</span>
                        </td>
                        <td className="small">{h.actor?.email || "—"}</td>
                        <td className="small">{h.note || ""}</td>
                      </tr>
                    ))}
                    {history.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center text-muted py-3">
                          Aucun historique
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h6">Code‑barres</h2>
              <hr />
              {barcodeUrl ? (
                <div className="bg-body border rounded p-3">
                  <img className="img-fluid" alt="Code-barres" src={barcodeUrl} />
                </div>
              ) : (
                <div className="text-muted">Chargement…</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedPage>
  );
}
