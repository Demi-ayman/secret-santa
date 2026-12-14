"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { participantNames } from "../lib/names";

type Stage = "choose" | "cards" | "reveal";
const snowflakes = Array.from({ length: 32 }, (_, index) => ({ left: `${(index * 37) % 100}%`, delay: `${(index * 0.61) % 7}s`, duration: `${7 + (index % 6)}s`, size: `${10 + (index % 12)}px` }));

export default function SecretSantaGame() {
  const [stage, setStage] = useState<Stage>("choose");
  const [giver, setGiver] = useState("");
  const [receiver, setReceiver] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const cards = useMemo(() => [...participantNames].sort(() => Math.random() - 0.5), []);

  // Keep a device on its selected person if the page is refreshed or reopened
  // in the same browser session. This is a convenience lock, not authentication.
  useEffect(() => {
    const savedGiver = window.sessionStorage.getItem("secret-santa-giver");
    if (savedGiver && participantNames.some((name) => name === savedGiver)) void continueAs(savedGiver);
  // This should run once, when the game first opens.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function continueAs(name: string) {
    setBusy(true); setError(""); setGiver(name);
    try {
      const response = await fetch(`/api/result?giver=${encodeURIComponent(name)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (data.receiver) { setReceiver(data.receiver); setStage("reveal"); }
      else setStage("cards");
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  async function choose(name: string) {
    window.sessionStorage.setItem("secret-santa-giver", name);
    await continueAs(name);
  }

  async function draw() {
    if (busy) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/draw", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ giver }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setReceiver(data.receiver); setStage("reveal");
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  return <main className="min-h-screen overflow-hidden bg-holly text-snow">
    <div className="snow" aria-hidden="true">{snowflakes.map((flake, i) => <span key={i} style={{ left: flake.left, animationDelay: flake.delay, animationDuration: flake.duration, fontSize: flake.size }}>❄</span>)}</div>
    <div className="lights" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} className={`bulb bulb-${i % 4}`} />)}</div>
    <section className="relative mx-auto flex min-h-screen max-w-3xl flex-col items-center px-5 pb-12 pt-20 text-center">
      <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="santa" aria-label="Santa Claus">🎅</motion.div>
      <h1 className="font-christmas text-5xl font-bold text-gold drop-shadow md:text-7xl">Secret Santa</h1>
      <p className="mt-2 text-lg text-white/85">A little Christmas magic awaits. ✨</p>
      <AnimatePresence mode="wait">
        {stage === "choose" && <motion.div key="choose" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="panel mt-9 w-full max-w-xl">
          <h2 className="font-christmas text-3xl text-gold">Who are you?</h2><p className="mt-1 text-white/75">Choose your name, then keep your surprise private.</p>
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">{participantNames.map((name) => <button key={name} disabled={busy} onClick={() => choose(name)} className="name-button">{name}</button>)}</div>
        </motion.div>}
        {stage === "cards" && <motion.div key="cards" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8 w-full">
          <h2 className="font-christmas text-3xl text-gold">Pick a mystery card, {giver.split(" ")[0]}!</h2><p className="mt-1 text-white/75">Your secret is waiting behind one card.</p>
          <div className="card-grid mx-auto mt-7">{cards.map((_, index) => <motion.button key={index} disabled={busy} onClick={draw} initial={{ opacity: 0, y: -30, rotate: index % 2 ? 7 : -7 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: index * .06, type: "spring" }} whileHover={{ y: -8, rotate: index % 2 ? 3 : -3 }} whileTap={{ scale: .94 }} className="secret-card" aria-label="Pick this mystery card"><span>✦</span><span>❄</span><span>✦</span></motion.button>)}</div>
          {busy && <p className="mt-6 animate-pulse font-semibold text-gold">Shuffling Christmas magic…</p>}
        </motion.div>}
        {stage === "reveal" && <motion.div key="reveal" initial={{ opacity: 0, rotateY: 90 }} animate={{ opacity: 1, rotateY: 0 }} transition={{ type: "spring", stiffness: 100 }} className="reveal panel mt-8 w-full max-w-xl">
          <div className="text-6xl">🎅🎁</div><div className="confetti" aria-hidden="true">🎉 ✦ 🎊 ✦ 🎄</div>
          <p className="mt-4 text-lg">You are Secret Santa for</p><h2 className="font-christmas mt-1 text-5xl font-bold text-gold md:text-6xl">{receiver}</h2>
          <p className="mt-5 text-xl font-bold">Merry Christmas! 🎄</p><p className="mt-2 text-sm text-white/70">Remember to keep this a secret!</p>
        </motion.div>}
      </AnimatePresence>
      {error && <p role="alert" className="mt-5 rounded-xl bg-red-950/80 px-4 py-3 text-white">{error}</p>}
    </section>
  </main>;
}
