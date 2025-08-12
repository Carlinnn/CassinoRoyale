"use client";
import React, { useState } from "react";
import DiceSpinner from "./DiceSpinner";

export default function DiceGameInline({ onBalanceChange }: { onBalanceChange?: (balance: number) => void }) {
  const [bet, setBet] = useState(0);
  const [choice, setChoice] = useState<"H" | "L">("H");
  const [result, setResult] = useState<null | { dice: number; win: boolean; payout: number; newBalance: number }>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [spinning, setSpinning] = useState(false);

  const handlePlay = async () => {
    setError("");
    setResult(null);
    setSpinning(true);
    setLoading(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      window.location.href = "/login";
      return;
    }
    // Simula rotação do dado antes de mostrar resultado
    setTimeout(async () => {
      try {
        const res = await fetch("http://localhost:4000/api/game/dice", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ bet, choice }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Erro ao jogar");
        setResult(data);
        if (onBalanceChange && typeof data.newBalance === 'number') {
          onBalanceChange(data.newBalance);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
        setTimeout(() => setSpinning(false), 700); // tempo igual ao da animação
      }
    }, 500);
  };

  return (
    <div style={{ background: "#232323", padding: 32, borderRadius: 12, boxShadow: "0 2px 12px #0008", minWidth: 340, display: "flex", flexDirection: "column", gap: 18, alignItems: 'center' }}>
      <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 18 }}>Jogo do Dado H ou L</h2>
      <label style={{ fontWeight: 600 }}>Valor da aposta:</label>
      <input
        type="number"
        min={1}
        value={bet}
        onChange={e => setBet(Number(e.target.value))}
        style={{ padding: 8, borderRadius: 6, border: "1px solid #FFD700", background: "#18141A", color: "#FFD700", fontSize: 18, marginBottom: 12 }}
      />
      <label style={{ fontWeight: 600 }}>Escolha:</label>
      <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
        <button
          style={{ padding: "10px 24px", borderRadius: 6, border: choice === "H" ? "2px solid #39FF14" : "1px solid #FFD700", background: choice === "H" ? "#39FF1422" : "#18141A", color: "#FFD700", fontWeight: 700, fontSize: 18, cursor: "pointer" }}
          onClick={() => setChoice("H")}
        >
          Alto (4, 5, 6)
        </button>
        <button
          style={{ padding: "10px 24px", borderRadius: 6, border: choice === "L" ? "2px solid #39FF14" : "1px solid #FFD700", background: choice === "L" ? "#39FF1422" : "#18141A", color: "#FFD700", fontWeight: 700, fontSize: 18, cursor: "pointer" }}
          onClick={() => setChoice("L")}
        >
          Baixo (1, 2, 3)
        </button>
      </div>
      <button
        onClick={handlePlay}
        disabled={loading || bet <= 0}
        style={{ background: "#FFD700", color: "#18141A", fontWeight: 700, fontSize: 20, border: "none", borderRadius: 8, padding: "12px 0", marginTop: 8, cursor: loading ? "not-allowed" : "pointer", width: 180 }}
      >
        {loading ? "Jogando..." : "Jogar"}
      </button>
      {error && <div style={{ color: "#B80028", fontWeight: 600, marginTop: 10 }}>{error}</div>}
      <div style={{ margin: '24px 0 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: 120 }}>
        <DiceSpinner value={result ? result.dice : Math.floor(Math.random() * 6) + 1} spinning={spinning || loading} />
      </div>
      {result && !spinning && (
        <div style={{ marginTop: 18, background: result.win ? "#39FF1422" : "#B8002822", padding: 16, borderRadius: 8, textAlign: "center", width: '100%' }}>
          <div style={{ fontSize: 22, fontWeight: 700 }}>
            Dado: <span style={{ color: result.win ? "#39FF14" : "#FFD700" }}>{result.dice}</span>
          </div>
          <div style={{ fontSize: 20, margin: "10px 0" }}>
            {result.win ? `Você ganhou R$ ${result.payout.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}!` : "Você perdeu!"}
          </div>
          <div style={{ fontSize: 18 }}>Saldo atualizado: <span style={{ color: "#39FF14" }}>R$ {result.newBalance.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span></div>
          <button style={{ marginTop: 14, background: "#FFD700", color: "#18141A", border: "none", borderRadius: 6, padding: "8px 18px", fontWeight: 600, cursor: "pointer", fontSize: 15 }} onClick={() => setResult(null)}>
            Jogar novamente
          </button>
        </div>
      )}
    </div>
  );
}
