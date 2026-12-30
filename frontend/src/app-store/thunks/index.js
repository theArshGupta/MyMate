import { api } from "../api";
export const logout = () => async (dispatch) => {
  await dispatch(api.endpoints.write.initiate({ url: "auth/logout" })).unwrap();
  dispatch(api.util.resetApiState());
};
