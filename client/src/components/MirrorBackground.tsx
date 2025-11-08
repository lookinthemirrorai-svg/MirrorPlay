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
          {/* Outer glow - extended gradient */}
          <div
            className="absolute inset-0 rounded-[50%]"
            style={{
              background: `radial-gradient(ellipse at center, 
                hsl(var(--mirror-glow)) 0%, 
                hsl(var(--mirror-glow)) 15%,
                hsl(var(--mirror-glow-secondary)) 35%, 
                hsl(var(--mirror-glow-secondary)) 50%,
                transparent 85%)`,
              animation: "mirror-glow 6s ease-in-out infinite",
              opacity: 0.8,
            }}
          />
          
          {/* Main mirror surface - less blur, more visible */}
          <div
            className="absolute inset-0 rounded-[50%]"
            style={{
              background: `radial-gradient(ellipse at center, 
                hsl(var(--mirror-glow)) 0%, 
                hsl(var(--mirror-glow)) 20%,
                hsl(var(--mirror-glow-secondary)) 40%, 
                transparent 75%)`,
              filter: "blur(40px)",
              opacity: 0.7,
            }}
          />
          
          {/* Solid center core - most visible */}
          <div
            className="absolute inset-0 rounded-[50%]"
            style={{
              background: `radial-gradient(ellipse at center, 
                hsl(var(--mirror-glow)) 0%, 
                hsl(var(--mirror-glow)) 10%,
                transparent 40%)`,
              filter: "blur(20px)",
              opacity: 0.9,
            }}
          />
          
          {/* Inner highlight */}
          <motion.div
            className="absolute top-[20%] left-[30%] w-[40%] h-[30%] rounded-[50%]"
            style={{
              background: `radial-gradient(ellipse at center, hsl(var(--mirror-glow)) 0%, transparent 70%)`,
              filter: "blur(30px)",
            }}
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.6, 0.8, 0.6],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>
      </motion.div>

      {/* Ambient particles - larger and more visible */}
      <motion.div
        className="absolute top-[20%] left-[15%] w-48 h-48 rounded-full"
        style={{
          background: `radial-gradient(circle, hsl(var(--mirror-glow)) 0%, hsl(var(--mirror-glow)) 30%, transparent 80%)`,
          filter: "blur(40px)",
          opacity: 0.6,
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
          background: `radial-gradient(circle, hsl(var(--mirror-glow-secondary)) 0%, hsl(var(--mirror-glow-secondary)) 30%, transparent 80%)`,
          filter: "blur(45px)",
          opacity: 0.6,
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
