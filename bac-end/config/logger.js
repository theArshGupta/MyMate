export function logError(error, id) {
  console.error(id, error.name, error.code || error.status || 500);
}
