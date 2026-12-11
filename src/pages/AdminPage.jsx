import { useEffect, useState } from "react";
import AdminLogin from "../components/AdminLogin";
import AdminDashboard from "../components/AdminDashboard";
import { adminLoginRequest, adminLogoutRequest, adminVerifyRequest } from "../api/admin";

function AdminPage() {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;

    adminVerifyRequest()
      .then((res) => {
        if (active && res.data) setAdmin(res.data);
      })
      .catch(() => {
        if (active) setAdmin(null);
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (data) => {
    const res = await adminLoginRequest(data);
    setAdmin(res.data);
  };

  const handleLogout = async () => {
    await adminLogoutRequest();
    setAdmin(null);
  };

  if (checking) {
    return (
      <div className="grid min-h-screen place-items-center bg-violet-50">
        <p className="text-sm text-slate-500">Verificando sesión…</p>
      </div>
    );
  }

  if (!admin) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  return <AdminDashboard admin={admin} onLogout={handleLogout} />;
}

export default AdminPage;
