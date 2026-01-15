"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import ProtectedPage from "../../components/ProtectedPage";
import { apiFetch } from "../../lib/api";

export default function ScanPage() {
  const router = useRouter();
  const qrRef = useRef(null);
  const scannerRef = useRef(null);

  const [manual, setManual] = useState("");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(null);

  async function openByBarcode(barcodeValue) {
    const value = String(barcodeValue || "").trim();
    if (!value) return;

    try {
      setError(null);
      const material = await apiFetch(`/materials/by-barcode/${encodeURIComponent(value)}`);
      router.push(`/materials/${material.id}`);
    } catch (e) {
      setError(e.message || "Introuvable");
    }
  }

  useEffect(() => {
    return () => {
      try {
        if (scannerRef.current) {
          scannerRef.current.stop().catch(() => {});
          scannerRef.current.clear().catch(() => {});
        }
      } catch {}
    };
  }, []);

  async function start() {
    setError(null);

    const elId = "qr-reader";
    if (!qrRef.current) return;

    const { Html5Qrcode } = await import("html5-qrcode");
    const scanner = new Html5Qrcode(elId);
    scannerRef.current = scanner;

    try {
      setRunning(true);
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          // stop as soon as we get a hit
          try {
            await scanner.stop();
          } catch {}
          setRunning(false);
          await openByBarcode(decodedText);
        },
        () => {}
      );
    } catch (e) {
      setRunning(false);
      setError(
        "Impossible de démarrer la caméra. Vérifie les autorisations navigateur et utilise HTTPS si nécessaire."
      );
    }
  }

  async function stop() {
    try {
      await scannerRef.current?.stop();
      await scannerRef.current?.clear();
    } catch {}
    setRunning(false);
  }

  return (
    <ProtectedPage>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h1 className="h3 mb-0">Scan code‑barres</h1>
          <div className="text-muted">Caméra ou saisie manuelle</div>
        </div>
      </div>

      {error ? <div className="alert alert-danger">{error}</div> : null}

      <div className="row g-3">
        <div className="col-12 col-lg-6">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h6">Caméra</h2>
              <hr />
              <div className="bg-body border rounded p-2">
                <div id="qr-reader" ref={qrRef} />
              </div>

              <div className="d-flex gap-2 mt-3">
                {!running ? (
                  <button className="btn btn-primary" onClick={start}>
                    Démarrer
                  </button>
                ) : (
                  <button className="btn btn-outline-secondary" onClick={stop}>
                    Arrêter
                  </button>
                )}
              </div>

              <div className="small text-muted mt-2">
                Selon le navigateur, le scan peut nécessiter HTTPS.
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h6">Saisie manuelle</h2>
              <hr />
              <div className="input-group">
                <input
                  className="form-control"
                  placeholder="Ex: MAT-DEMO-0001"
                  value={manual}
                  onChange={(e) => setManual(e.target.value)}
                />
                <button className="btn btn-outline-primary" onClick={() => openByBarcode(manual)}>
                  Ouvrir
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedPage>
  );
}
