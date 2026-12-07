// Define o endereço da API conforme o ambiente de execução.
const API_BASE_URL = import.meta.env.DEV
  ? ""
  : import.meta.env.VITE_API_URL || "https://portugues-back.vercel.app";

// Monta a URL completa para acessar a API.
export function apiUrl(path) {
  return `${API_BASE_URL}${path}`;
}
