import api from "./api";

export const fetchUserProfile = async () => {
  return api.get("/user/profile");
};
