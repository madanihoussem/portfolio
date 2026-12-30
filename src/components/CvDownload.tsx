"use client";
import { useRef, useState, type FormEvent } from "react";
import { CircleCheck, Download, X } from "lucide-react";

type Etat = "formulaire" | "envoi" | "termine";

export default function CvDownload() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [etat, setEtat] = useState<Etat>("formulaire");
  const [erreur, setErreur] = useState("");

  function ouvrir() {
    setEtat("formulaire");
    setErreur("");
    dialogRef.current?.showModal();
  }

  async function telecharger(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const champs = Object.fromEntries(new FormData(event.currentTarget));
    setEtat("envoi");
    setErreur("");

    try {
      const reponse = await fetch("/cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(champs),
      });
      if (!reponse.ok) {
        const corps = await reponse.json().catch(() => null);
        setErreur(corps?.error ?? "Le téléchargement a échoué. Réessayez.");
        setEtat("formulaire");
        return;
      }

      const url = URL.createObjectURL(await reponse.blob());
      const lien = document.createElement("a");
      lien.href = url;
      lien.download = "cv-houssem-madani.pdf";
      lien.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setEtat("termine");
    } catch {
      setErreur("Connexion impossible. Réessayez.");
      setEtat("formulaire");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={ouvrir}
        className="inline-flex items-center gap-2 self-start sm:self-auto px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-full hover:bg-indigo-700 transition-colors shrink-0 cursor-pointer"
      >
        Télécharger mon CV
        <Download className="h-4 w-4" aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="cv-titre"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 text-gray-900 shadow-xl backdrop:bg-gray-900/50"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="cv-titre" className="text-xl font-bold">
            {etat === "termine" ? "Téléchargement lancé" : "Télécharger mon CV"}
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Fermer"
            className="-m-2 p-2 rounded-md text-gray-500 hover:bg-gray-100 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {etat === "termine" ? (
          <div role="status" className="mt-4 flex items-start gap-3 text-sm text-gray-600">
            <CircleCheck className="h-5 w-5 shrink-0 text-green-600" aria-hidden="true" />
            <p>Merci pour votre intérêt ! Le téléchargement du CV a démarré.</p>
          </div>
        ) : (
          <form onSubmit={telecharger} className="mt-4">
            <label htmlFor="cv-email" className="block text-sm font-medium text-gray-700">
              Votre adresse e-mail
            </label>
            <input
              id="cv-email"
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              placeholder="prenom.nom@entreprise.fr"
              aria-describedby="cv-info"
              className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base placeholder:text-gray-400 focus:outline-2 focus:outline-indigo-600"
            />

            {/* Piège à bots : invisible pour les visiteurs. */}
            <div aria-hidden="true" className="absolute -left-[9999px]">
              <input name="site_web" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <p id="cv-info" className="mt-2 text-xs text-gray-500">
              Votre adresse m’est envoyée par e-mail pour savoir qui consulte
              mon CV. Elle n’est ni publiée ni transmise à d’autres personnes.
            </p>

            {erreur && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {erreur}
              </p>
            )}

            <button
              type="submit"
              disabled={etat === "envoi"}
              className="mt-5 w-full rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {etat === "envoi" ? "Préparation…" : "Confirmer et télécharger"}
            </button>
          </form>
        )}
      </dialog>
    </>
  );
}
