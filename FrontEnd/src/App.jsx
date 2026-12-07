// Importação das ferramentas de navegação, páginas e estilos.
import {
  Navigate,
  Route,
  BrowserRouter as Router,
  Routes,
} from "react-router-dom";
import "./index.css";
import "./App.css";
import Gramatica from "./pages/gramatica/Gramatica";
import Home from "./pages/home/Home";
import Literatura from "./pages/literatura/Literatura";
import Login from "./pages/login/Login";

// Procura o token salvo no localStorage, sóe não existir, direciona para o login
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("jwtToken");
  return token ? children : <Navigate to="/login" />;
}

// Define as rotas e páginas do sistema.
function App() {
  return (
    <Router>
      <Routes>
        {/* Rota de acesso ao login. */}
        <Route path="/login" element={<Login />} />
        {/* Rotas protegidas, acessíveis apenas com login. */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/literatura"
          element={
            <ProtectedRoute>
              <Literatura />
            </ProtectedRoute>
          }
        />
        <Route
          path="/gramatica"
          element={
            <ProtectedRoute>
              <Gramatica />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
