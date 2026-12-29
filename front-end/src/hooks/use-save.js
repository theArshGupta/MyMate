import { useSaveMutation } from "../app-store/api";
export function useSave() {
  const [submit, { isLoading, error }] = useSaveMutation();
  async function save(path, body, done) {
    const result = await submit({ path, body });
    if (result.data) done?.();
  }
  return { save, busy: isLoading, error: error?.message };
}
