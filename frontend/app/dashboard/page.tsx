


"use client";
import React, { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
const DiceGameInline = dynamic(() => import("./DiceGameInline"), { ssr: false });
const SlotsGameInline = dynamic(() => import("./SlotsGameInline"), { ssr: false });
import { useRouter } from "next/navigation";
import styles from "./accordionMenu.module.css";

// AccordionMenu component
interface AccordionMenuProps {
  user: { name: string; email: string } | null;
  onLogout: () => void;
}

function AccordionMenu({ user, onLogout }: AccordionMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div className={`${styles.accordionMenu}${open ? " " + styles.open : ""}`} ref={ref}>
      <button className={styles.accordionButton} onClick={() => setOpen((v) => !v)}>
        <div style={{ background: "#FFD700", color: "#18141A", borderRadius: "50%", width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 18 }}>
          {user?.name?.[0]?.toUpperCase() || "U"}
        </div>
        <span>{user?.name}</span>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 8L10 13L15 8" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </button>
      <div className={styles.menuContent} style={open ? { display: "flex" } : {}}>
        <button className={styles.menuItem} onClick={() => { setOpen(false); window.location.href = "/gateway"; }}>
          Adicionar saldo
        </button>
        <button className={styles.menuItem} onClick={() => { setOpen(false); onLogout(); }}>
          Sair
        </button>
      </div>
    </div>
  );
}

function isValidJWT(token: string | null): boolean {
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    if (!payload || !payload.exp) return false;
    const now = Math.floor(Date.now() / 1000);
    return payload.exp > now;
  } catch {
    return false;
  }
}

export default function DashboardPage() {

  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [activeGame, setActiveGame] = useState<string | null>(null);

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!isValidJWT(token)) {
      if (typeof window !== "undefined") localStorage.removeItem("token");
      router.replace("/login");
      return;
    }
    // Buscar dados reais do usuário
    fetch("http://localhost:4000/api/user/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Não autorizado");
        const data = await res.json();
        setUser({ name: data.name, email: data.email });
        setBalance(data.balance);
        setLoading(false);
      })
      .catch(() => {
        localStorage.removeItem("token");
        router.replace("/login");
      });
  }, [router]);

  if (loading) {
    return null;
  }

  return (
    <div style={{ minHeight: "100vh", background: "#18141A", display: "flex", flexDirection: "row" }}>
      {/* Sidebar (futuro) */}
      <aside style={{ width: 220, background: "#212121", color: "#FFD700", display: "flex", flexDirection: "column", alignItems: "center", padding: 32, borderRight: "2px solid #FFD700", minHeight: "100vh" }}>
        <h2 style={{ fontSize: 24, fontWeight: "bold", marginBottom: 32 }}>Cassino Royale</h2>
        <div style={{ width: "100%", marginTop: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16, textAlign: "left", width: "100%" }}>Jogos</div>
          <button
            style={{ width: "100%", background: activeGame === "dice" ? "#FFD70022" : "#18141A", color: "#FFD700", border: "1px solid #FFD700", borderRadius: 8, padding: "12px 0", fontWeight: 600, fontSize: 17, marginBottom: 12, cursor: "pointer", transition: "background 0.2s" }}
            onClick={() => setActiveGame("dice")}
            onMouseOver={e => (e.currentTarget.style.background = "#FFD70022")}
            onMouseOut={e => (e.currentTarget.style.background = activeGame === "dice" ? "#FFD70022" : "#18141A")}
          >
            🎲 Dado H ou L
          </button>
          <button
            style={{ width: "100%", background: activeGame === "slots" ? "#FFD70022" : "#18141A", color: "#FFD700", border: "1px solid #FFD700", borderRadius: 8, padding: "12px 0", fontWeight: 600, fontSize: 17, marginBottom: 12, cursor: "pointer", transition: "background 0.2s" }}
            onClick={() => setActiveGame("slots")}
            onMouseOver={e => (e.currentTarget.style.background = "#FFD70022")}
            onMouseOut={e => (e.currentTarget.style.background = activeGame === "slots" ? "#FFD70022" : "#18141A")}
          >
            🎰 Caça-níqueis
          </button>
        </div>
      </aside>
      {/* Main content */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        {/* Header */}
        <header style={{ width: "100%", background: "#18141A", borderBottom: "2px solid #FFD700", display: "flex", justifyContent: "flex-end", alignItems: "center", padding: "18px 36px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
            <div style={{ color: "#FFD700", fontWeight: 600, fontSize: 18 }}>
              Saldo: <span style={{ color: "#39FF14", fontWeight: 700 }}>R$ {balance.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
            </div>
            <AccordionMenu user={user} onLogout={() => {
              localStorage.removeItem("token");
              router.replace("/login");
            }} />
          </div>
        </header>
        {/* Conteúdo principal */}
        <section style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {activeGame === "dice" ? (
            <DiceGameInline onBalanceChange={setBalance} />
          ) : activeGame === "slots" ? (
            <SlotsGameInline onBalanceChange={setBalance} />
          ) : (
            <div style={{ color: "#FFD700", fontSize: 28, fontWeight: 700, textAlign: "center" }}>
              Bem-vindo ao seu painel!
              <div style={{ color: "#A7A9AC", fontSize: 18, fontWeight: 400, marginTop: 12 }}>
                Aqui você terá acesso a todas as funcionalidades do cassino.
              </div>
              <button
                style={{ marginTop: 32, background: "#FFD700", color: "#18141A", border: "none", borderRadius: 8, padding: "16px 32px", fontWeight: 700, fontSize: 22, cursor: "pointer", boxShadow: "0 2px 8px #0006" }}
                onClick={() => setActiveGame("dice")}
              >
                Jogar Dado H ou L
              </button>
              <button
                style={{ marginTop: 18, background: "#FFD700", color: "#18141A", border: "none", borderRadius: 8, padding: "16px 32px", fontWeight: 700, fontSize: 22, cursor: "pointer", boxShadow: "0 2px 8px #0006", marginLeft: 16 }}
                onClick={() => setActiveGame("slots")}
              >
                Jogar Caça-níqueis
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
  
