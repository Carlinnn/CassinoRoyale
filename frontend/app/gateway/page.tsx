"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import styles from "./gateway.module.css";

export default function GatewayPage() {
  const router = useRouter();
  const [amount, setAmount] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      setError("Faça login para adicionar saldo.");
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("http://localhost:4000/api/user/add-balance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount: parseFloat(amount) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erro ao adicionar saldo");
        setLoading(false);
        return;
      }
      setSuccess("Saldo adicionado com sucesso!");
      setAmount("");
      setTimeout(() => router.push("/dashboard"), 1500);
    } catch (err) {
      setError("Erro de conexão com o servidor");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.background}>
      <form className={styles.gatewayBox} onSubmit={handleSubmit}>
        <h1 className={styles.title}>Adicionar Saldo</h1>
        <p className={styles.subtitle}>Simule um pagamento para adicionar saldo à sua conta.</p>
        <div className={styles.inputGroup}>
          <label htmlFor="amount">Valor (R$)</label>
          <input
            type="number"
            id="amount"
            name="amount"
            placeholder="Digite o valor"
            min="1"
            step="0.01"
            required
            value={amount}
            onChange={e => setAmount(e.target.value)}
          />
        </div>
        {error && <div style={{ color: "#FF1744", marginBottom: 8 }}>{error}</div>}
        {success && <div style={{ color: "#39FF14", marginBottom: 8 }}>{success}</div>}
        <button className={styles.gatewayButton} type="submit" disabled={loading}>
          {loading ? "Processando..." : "Adicionar saldo"}
        </button>
      </form>
    </div>
  );
}
