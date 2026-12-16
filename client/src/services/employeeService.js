const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api/employees"
});
export const getEmployees = async () => {
  const response = await API.get("/");
  return response.data;
};

export const addEmployee = async (employee) => {
  const response = await API.post("/", employee);
  return response.data;
};

export const updateEmployee = async (id, employee) => {
  const response = await API.put(`/${id}`, employee);
  return response.data;
};

export const deleteEmployee = async (id) => {
  const response = await API.delete(`/${id}`);
  return response.data;
};
