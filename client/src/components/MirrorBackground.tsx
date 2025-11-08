import { motion } from "framer-motion";

export default function MirrorBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Main oval mirror */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      >
        <div
          className="relative w-[1200px] h-[1400px]"
          style={{
            animation: "mirror-pulse 8s ease-in-out infinite",
          }}
        >
          {/* Outer glow - VERY visible */}
          <div
            className="absolute inset-0 rounded-[50%]"
            style={{
              background: `radial-gradient(ellipse at center, 
                hsl(var(--mirror-glow)) 0%, 
                hsl(var(--mirror-glow)) 25%,
                hsl(var(--mirror-glow-secondary)) 45%, 
                hsl(var(--mirror-glow-secondary)) 60%,
                transparent 90%)`,
              animation: "mirror-glow 6s ease-in-out infinite",
            }}
          />
          
          {/* Main mirror surface - sharp and bright */}
          <div
            className="absolute inset-0 rounded-[50%]"
            style={{
              background: `radial-gradient(ellipse at center, 
                hsl(var(--mirror-glow)) 0%, 
                hsl(var(--mirror-glow)) 30%,
                hsl(var(--mirror-glow-secondary)) 50%, 
                transparent 80%)`,
              filter: "blur(25px)",
            }}
          />
          
          {/* Solid center core - BRIGHT */}
          <div
            className="absolute inset-0 rounded-[50%]"
            style={{
              background: `radial-gradient(ellipse at center, 
                hsl(var(--mirror-glow)) 0%, 
                hsl(var(--mirror-glow)) 20%,
                transparent 50%)`,
              filter: "blur(15px)",
            }}
          />
          
          {/* Inner highlight - BRIGHT */}
          <motion.div
            className="absolute top-[20%] left-[30%] w-[40%] h-[30%] rounded-[50%]"
            style={{
              background: `radial-gradient(ellipse at center, hsl(var(--mirror-glow)) 0%, hsl(var(--mirror-glow)) 30%, transparent 80%)`,
              filter: "blur(25px)",
            }}
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.8, 1, 0.8],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>
      </motion.div>

      {/* Additional glow layers near center for unified look */}
      <motion.div
        className="absolute top-[40%] left-[35%] w-64 h-64 rounded-full"
        style={{
          background: `radial-gradient(circle, hsl(var(--mirror-glow)) 0%, hsl(var(--mirror-glow)) 40%, transparent 85%)`,
          filter: "blur(50px)",
        }}
        animate={{
          y: [0, -15, 0],
          x: [0, 8, 0],
          scale: [1, 1.15, 1],
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      
      <motion.div
        className="absolute top-[45%] right-[35%] w-72 h-72 rounded-full"
        style={{
          background: `radial-gradient(circle, hsl(var(--mirror-glow-secondary)) 0%, hsl(var(--mirror-glow-secondary)) 40%, transparent 85%)`,
          filter: "blur(55px)",
        }}
        animate={{
          y: [0, 15, 0],
          x: [0, -8, 0],
          scale: [1, 1.12, 1],
        }}
        transition={{
          duration: 9,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </div>
  );
}
