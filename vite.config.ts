import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// base - решение пользователя, 2026-12-01: один собранный фронт теперь
// обслуживает все библиотеки/филиалы сразу, каждая под своим внешним
// путём, неизвестным на момент сборки (см. src/lib/base-path.ts) - поэтому
// раньше использованный build-time VITE_BASE_PATH тут не подходит.
// Относительный base ("./") делает ссылки на ассеты в index.html
// относительными ("./assets/..."), так что они резолвятся правильно под
// любым внешним префиксом, под которым браузер открыл страницу - без
// пересборки под каждый путь.
export default defineConfig(({ mode }) => ({
  base: mode === "production" ? "./" : "/",
  server: {
    host: "::",
    port: 8080,
    proxy: {
      '/api': {
        target: 'http://localhost:8017',
        changeOrigin: true,
        // В проде эти заголовки проставляет внешний nginx-location
        // конкретной библиотеки/филиала (см. nginx/nginx.conf,
        // reader-registration-api/internal/tenant.FromRequest). Для
        // локальной разработки их некому проставить - эмулируем тут,
        // поэтому dev-сервер Vite "прикидывается" одной конкретной
        // библиотекой/филиалом.
        headers: {
          'X-Library-Id': '1',
          'X-Branch-Id': '1',
        },
      }
    }
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
