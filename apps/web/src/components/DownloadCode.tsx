"use client";

/** Saves the learner's own code as a .py file, made in the browser. */
export function DownloadCode({ code, fileName, label }: { code: string; fileName: string; label: string }) {
  function save() {
    const url = URL.createObjectURL(new Blob([code], { type: "text/x-python" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  }
  return <button type="button" className="btn btn-secondary btn-sm" onClick={save}>{label}</button>;
}
