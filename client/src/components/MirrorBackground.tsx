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
          className="relative w-[900px] h-[1100px] md:w-[1000px] md:h-[1200px]"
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

      {/* Ambient particles - BRIGHT */}
      <motion.div
        className="absolute top-[20%] left-[15%] w-48 h-48 rounded-full"
        style={{
          background: `radial-gradient(circle, hsl(var(--mirror-glow)) 0%, hsl(var(--mirror-glow)) 40%, transparent 85%)`,
          filter: "blur(35px)",
        }}
        animate={{
          y: [0, -20, 0],
          x: [0, 10, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      
      <motion.div
        className="absolute bottom-[25%] right-[12%] w-56 h-56 rounded-full"
        style={{
          background: `radial-gradient(circle, hsl(var(--mirror-glow-secondary)) 0%, hsl(var(--mirror-glow-secondary)) 40%, transparent 85%)`,
          filter: "blur(40px)",
        }}
        animate={{
          y: [0, 20, 0],
          x: [0, -15, 0],
          scale: [1, 1.15, 1],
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
