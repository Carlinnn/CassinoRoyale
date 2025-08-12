"use client";
import React, { useState, useRef } from "react";
import { motion } from "framer-motion";

const symbols = ["🍒", "🍋", "🔔", "7️⃣", "🍀", "🃏"];

export default function SlotsGameInline({ onBalanceChange }: { onBalanceChange?: (balance: number) => void }) {
  const spinAudioRef = useRef<HTMLAudioElement | null>(null);
  const [bet, setBet] = useState(0);
  const [reels, setReels] = useState<string[]>(["🍒", "🍋", "🔔"]);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<null | { payout: number; win: boolean; newBalance: number }>(null);
  const [error, setError] = useState("");

  const handleSpin = async () => {
    setError("");
    setResult(null);
    setSpinning(true);
    // Toca o som ao girar
    if (spinAudioRef.current) {
      spinAudioRef.current.currentTime = 0;
      spinAudioRef.current.play();
    }
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      window.location.href = "/login";
      return;
    }
    // Animação fake de rolagem
    let anim = 0;
    const interval = setInterval(() => {
      setReels([
        symbols[Math.floor(Math.random() * symbols.length)],
        symbols[Math.floor(Math.random() * symbols.length)],
        symbols[Math.floor(Math.random() * symbols.length)]
      ]);
      anim++;
      if (anim > 12) clearInterval(interval);
    }, 60);
    setTimeout(async () => {
      try {
        const res = await fetch("http://localhost:4000/api/game/slots", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ bet }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Erro ao jogar");
        setReels(data.reels);
        setResult(data);
        if (onBalanceChange && typeof data.newBalance === 'number') {
          onBalanceChange(data.newBalance);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setSpinning(false);
      }
    }, 900);
  };

  return (
    <div style={{ background: "#232323", padding: 32, borderRadius: 12, boxShadow: "0 2px 12px #0008", minWidth: 340, display: "flex", flexDirection: "column", gap: 18, alignItems: 'center' }}>
      <audio ref={spinAudioRef} src="/slot-spin.mp3" preload="auto" />
      <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 18 }}>Caça-níqueis (Slots)</h2>
      <label style={{ fontWeight: 600 }}>Valor da aposta:</label>
      <input
        type="number"
        min={1}
        value={bet}
        onChange={e => setBet(Number(e.target.value))}
        style={{ padding: 8, borderRadius: 6, border: "1px solid #FFD700", background: "#18141A", color: "#FFD700", fontSize: 18, marginBottom: 12 }}
      />
      <div style={{ display: "flex", gap: 18, margin: "24px 0 12px 0" }}>
        {reels.map((symbol, i) => (
          <motion.div
            key={i}
            animate={{ rotate: spinning ? 360 : 0 }}
            transition={{ duration: 0.5, repeat: spinning ? Infinity : 0, ease: "linear" }}
            style={{ fontSize: 48, width: 64, height: 64, background: "#fff", borderRadius: 12, border: "3px solid #FFD700", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 12px #0006" }}
          >
            {symbol}
          </motion.div>
        ))}
      </div>
      <button
        onClick={handleSpin}
        disabled={spinning || bet <= 0}
        style={{ background: "#FFD700", color: "#18141A", fontWeight: 700, fontSize: 20, border: "none", borderRadius: 8, padding: "12px 0", marginTop: 8, cursor: spinning ? "not-allowed" : "pointer", width: 180 }}
      >
        {spinning ? "Girando..." : "Girar"}
      </button>
      {error && <div style={{ color: "#B80028", fontWeight: 600, marginTop: 10 }}>{error}</div>}
      {result && (
        <div style={{ marginTop: 18, background: result.win ? "#39FF1422" : "#B8002822", padding: 16, borderRadius: 8, textAlign: "center", width: '100%' }}>
          <div style={{ fontSize: 22, fontWeight: 700 }}>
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
