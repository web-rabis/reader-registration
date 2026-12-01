
import axios from "axios";
import { toast } from "sonner";
import { getBasePath } from "@/lib/base-path";

// BASENAME/API_URL выводятся из getBasePath() (см. её комментарий) - путь
// деплоя определяется в рантайме по window.location, а не при сборке,
// т.к. один и тот же собранный фронт обслуживает сразу несколько
// библиотек/филиалов под разными внешними путями.
const BASENAME = getBasePath();
const API_URL = `${BASENAME === "/" ? "" : BASENAME}/api`;

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Добавляем JWT токен к запросам
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("librarian-token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Обрабатываем ошибки
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("librarian-token");
        window.location.href = `${BASENAME === "/" ? "" : BASENAME}/login`;
      toast.error("Сессия истекла. Пожалуйста, войдите снова.");
    }
    return Promise.reject(error);
  }
);

export default apiClient;
