import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Workspace() {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  const name = user.name || user.email || "there";

  const onSignOut = () => {
    signOut();
    navigate("/login", { replace: true });
  };

  return (
    <section className="min-h-dvh bg-white px-6 py-10 text-gray-900">
      <div className="mx-auto flex max-w-4xl items-start justify-between gap-6">
        <div>
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <p className="mt-2 text-gray-600">Login successful. Welcome, {name}.</p>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          Sign out
        </button>
      </div>
    </section>
  );
}
