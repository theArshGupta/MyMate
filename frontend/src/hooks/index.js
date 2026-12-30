import { useDispatch } from "react-redux";
import { useRead, useWriteMutation } from "../app-store/api";
import { message } from "../app-store/slices/ui";
export function useAccount() {
  const { data: user } = useRead("auth/session");
  const { data: mentor } = useRead("mentors/me", { skip: !user });
  return {
    user,
    mentor: user ? mentor : null,
    zone: user?.zone || "Asia/Kolkata",
  };
}
export function useAction() {
  const dispatch = useDispatch();
  const [mutate, { isLoading }] = useWriteMutation();
  const toast = (text, error = false) => dispatch(message({ text, error }));
  async function run(url, body, method = "POST", success) {
    try {
      const value = await mutate({ url, method, body }).unwrap();
      if (success) toast(success);
      return value;
    } catch (e) {
      toast(
        e.data?.message || e.message || "Check your connection and try again",
        true,
      );
      return undefined;
    }
  }
  return { run, busy: isLoading, toast };
}
