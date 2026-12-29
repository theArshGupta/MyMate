export function fee(expert, kind) {
  return Math.round(expert.fee / 2 ** kind);
}
export const day = (n) =>
  new Date(Date.now() + 19800000 + 86400000 * n).toISOString().slice(0, 10);
export function formData(event) {
  event.preventDefault();
  return Object.fromEntries(new FormData(event.currentTarget));
}
export function download(content) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
  const link = document.createElement("a");
  link.download = "MyAnatomy-report.txt";
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
