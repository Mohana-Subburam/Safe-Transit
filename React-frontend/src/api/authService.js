import axiosInstance from "./axiosConfig";

export const loginAPI = async (data) => {
  const response = await axiosInstance.post("/auth/login", data);
  return response.data;
};