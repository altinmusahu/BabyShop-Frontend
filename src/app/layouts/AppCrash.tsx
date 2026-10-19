/**
 * Last-resort screen when even the translations could not load (e.g. offline on first visit).
 * It is the only text not taken from the message files, so it carries the two main languages.
 */
export function AppCrash() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-4 px-4">
      <h1 className="text-title">Oups, la page a trébuché.</h1>
      <p lang="de">Hoppla, die Seite ist gestolpert.</p>
      <button
        type="button"
        onClick={() => {
          window.location.reload();
        }}
        className="min-h-12 cursor-pointer rounded-full bg-deep px-6 font-bold text-white"
      >
        Recharger · Neu laden
      </button>
    </main>
  );
}
