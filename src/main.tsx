
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import './index.css'
import { getBasePath } from './lib/base-path'

// basename роутера и baseURL apiClient (api-client.ts) берут значение из
// одной и той же getBasePath() - см. её комментарий о том, почему путь
// деплоя теперь определяется в рантайме, а не при сборке.
const basename = getBasePath();

createRoot(document.getElementById("root")!).render(
  <BrowserRouter basename={basename}>
    <App />
  </BrowserRouter>
);
