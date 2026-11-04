import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Home from "./components/Home";
import Game from "./components/Game";

export default function App() {
  const [screen, setScreen] = useState<"home" | "game">("home");

  return (
    <AnimatePresence mode="wait">
      {screen === "home" ? (
        <motion.div
          key="home"
          className="h-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.35 }}
        >
          <Home onPlay={() => setScreen("game")} />
        </motion.div>
      ) : (
        <motion.div
          key="game"
          className="h-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <Game onHome={() => setScreen("home")} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
