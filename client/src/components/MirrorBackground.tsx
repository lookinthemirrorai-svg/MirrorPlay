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
          className="relative w-[600px] h-[800px] md:w-[700px] md:h-[900px]"
          style={{
            animation: "mirror-pulse 8s ease-in-out infinite",
          }}
        >
          {/* Outer glow */}
          <div
            className="absolute inset-0 rounded-[50%]"
            style={{
              background: `radial-gradient(ellipse at center, hsl(var(--mirror-glow)) 0%, hsl(var(--mirror-glow-secondary)) 40%, transparent 70%)`,
              animation: "mirror-glow 6s ease-in-out infinite",
              opacity: 0.2,
            }}
          />
          
          {/* Main mirror surface */}
          <div
            className="absolute inset-0 rounded-[50%]"
            style={{
              background: `radial-gradient(ellipse at center, hsl(var(--mirror-glow)) 0%, hsl(var(--mirror-glow-secondary)) 30%, transparent 60%)`,
              filter: "blur(60px)",
              opacity: 0.15,
            }}
          />
          
          {/* Inner highlight */}
          <motion.div
            className="absolute top-[20%] left-[30%] w-[40%] h-[30%] rounded-[50%]"
            style={{
              background: `radial-gradient(ellipse at center, hsl(var(--mirror-glow)) 0%, transparent 60%)`,
              filter: "blur(40px)",
            }}
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.25, 0.35, 0.25],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>
      </motion.div>

      {/* Ambient particles */}
      <motion.div
        className="absolute top-[25%] left-[20%] w-32 h-32 rounded-full"
        style={{
          background: `radial-gradient(circle, hsl(var(--mirror-glow)) 0%, transparent 70%)`,
          filter: "blur(30px)",
          opacity: 0.1,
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
        className="absolute bottom-[30%] right-[15%] w-40 h-40 rounded-full"
        style={{
          background: `radial-gradient(circle, hsl(var(--mirror-glow-secondary)) 0%, transparent 70%)`,
          filter: "blur(35px)",
          opacity: 0.1,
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
