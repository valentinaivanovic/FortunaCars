import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await signIn(email, password);
      navigate("/admin", { replace: true });
    } catch (error) {
  console.error("Supabase login greška:", error);
  setError("Pogrešna email adresa ili lozinka.");
} finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <p className="eyebrow">FORTUNA CARS</p>

        <h1>
          Administracija<span>.</span>
        </h1>

        <p className="login-description">
          Prijavite se da biste pristupili administraciji.
        </p>

        <form onSubmit={handleSubmit}>
          <label>
            Email adresa
            <input
              type="email"
              placeholder="Unesite email adresu"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label>
            Lozinka
            <input
              type="password"
              placeholder="Unesite lozinku"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "PRIJAVLJIVANJE..." : "PRIJAVI SE"}
          </button>
        </form>

        <button
          type="button"
          className="login-back"
          onClick={() => navigate("/")}
        >
          ← NAZAD NA SAJT
        </button>
      </section>
    </main>
  );
}

export default Login;