"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import ProtectedPage from "../../../components/ProtectedPage";
import { apiFetch } from "../../../lib/api";

export default function NewMaterialPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [status, setStatus] = useState("IN_SERVICE");
  const [location, setLocation] = useState("");
  const [responsible, setResponsible] = useState("");
  const [assignedToEmail, setAssignedToEmail] = useState("");
  const [takenAt, setTakenAt] = useState("");
  const [note, setNote] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const created = await apiFetch("/materials", {
        method: "POST",
        body: JSON.stringify({
          name,
          category,
          serialNumber: serialNumber || undefined,
          status,
          location,
          responsible: responsible || undefined,
          assignedToEmail: assignedToEmail || undefined,
          takenAt: takenAt ? new Date(takenAt).toISOString() : undefined,
          note: note || undefined,
        }),
      });
      router.push(`/materials/${created.id}`);
    } catch (err) {
      setError(err.message || "Création impossible");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ProtectedPage>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h1 className="h3 mb-0">Nouveau matériel</h1>
          <div className="text-muted">Créer une fiche et générer un code‑barres</div>
        </div>
      </div>

      {error ? <div className="alert alert-danger">{error}</div> : null}

      <div className="card">
        <div className="card-body">
          <form onSubmit={onSubmit} className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label">Nom</label>
              <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label">Catégorie</label>
              <input
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label">Code série (optionnel)</label>
              <input
                className="form-control"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                placeholder="Ex: SN-2026-0001"
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label">État</label>
              <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="IN_SERVICE">IN_SERVICE</option>
                <option value="IN_MAINTENANCE">IN_MAINTENANCE</option>
                <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
                <option value="LOST">LOST</option>
              </select>
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label">Localisation</label>
              <input
                className="form-control"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label">Responsable (optionnel)</label>
              <input
                className="form-control"
                value={responsible}
                onChange={(e) => setResponsible(e.target.value)}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label">Utilisateur (email) (optionnel)</label>
              <input
                className="form-control"
                type="email"
                value={assignedToEmail}
                onChange={(e) => {
                  setAssignedToEmail(e.target.value);
                  // Auto-fill takenAt with current date if email is provided
                  if (e.target.value && !takenAt) {
                    const now = new Date().toISOString().slice(0, 16);
                    setTakenAt(now);
                  }
                }}
                placeholder="user@local.test"
              />
              <div className="form-text">L’email doit exister dans la base.</div>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label">Date de prise (optionnel)</label>
              <input
                className="form-control"
                type="datetime-local"
                value={takenAt}
                onChange={(e) => setTakenAt(e.target.value)}
              />
              {assignedToEmail && takenAt && (
                <div className="form-text text-success">Défini automatiquement</div>
              )}
            </div>

            <div className="col-12">
              <label className="form-label">Note (optionnel)</label>
              <textarea className="form-control" value={note} onChange={(e) => setNote(e.target.value)} rows={3} />
            </div>

            <div className="col-12 d-flex gap-2">
              <button className="btn btn-primary" disabled={loading}>
                {loading ? "Création…" : "Créer"}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => router.push("/materials")}
                disabled={loading}
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      </div>
    </ProtectedPage>
  );
}
