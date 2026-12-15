import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { NotifyProvider } from "./context/NotifyContext";

import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import DocumentationPage from "./pages/DocumentationPage";
import DocumentacionPerfilesPage from "./pages/DocumentacionPerfilesPage";
import PlansPage from "./pages/PlansPage";
import AdminPage from "./pages/AdminPage";

import ProtectedRoute from "./ProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <NotifyProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<LoginPage />} />
            <Route path="/Admin-GlobalCod27" element={<AdminPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/home" element={<HomePage />} />
              <Route path="/planes" element={<PlansPage />} />
              <Route path="/documentacion" element={<DocumentationPage />} />
              <Route path="/documentacion-perfiles" element={<DocumentacionPerfilesPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </NotifyProvider>
    </AuthProvider>
  );
}

export default App;
