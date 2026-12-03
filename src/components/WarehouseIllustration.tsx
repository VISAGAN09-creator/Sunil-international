import { motion } from "framer-motion";

const WarehouseIllustration = () => {
  return (
    <div className="relative w-full h-full min-h-[400px]">
      {/* Main warehouse building */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <svg viewBox="0 0 600 400" className="w-full h-full max-w-lg" fill="none" aria-hidden="true">
          {/* Warehouse roof */}
          <motion.path
            d="M100 180 L300 80 L500 180"
            stroke="hsl(var(--primary))"
            strokeWidth="3"
            fill="hsl(var(--primary) / 0.05)"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, delay: 0.3 }}
          />
          {/* Warehouse body */}
          <motion.rect
            x="120" y="180" width="360" height="160"
            stroke="hsl(var(--primary))"
            strokeWidth="2"
            fill="hsl(var(--primary) / 0.03)"
            rx="4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          />
          {/* Door */}
          <motion.rect
            x="260" y="240" width="80" height="100"
            stroke="hsl(var(--secondary))"
            strokeWidth="2"
            fill="hsl(var(--secondary) / 0.08)"
            rx="4"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.6, delay: 1.2 }}
            style={{ transformOrigin: "center bottom" }}
          />
          {/* Windows */}
          {[160, 220, 380, 440].map((x, i) => (
            <motion.rect
              key={x}
              x={x} y="210" width="30" height="30"
              stroke="hsl(var(--primary))"
              strokeWidth="1.5"
              fill="hsl(var(--primary) / 0.06)"
              rx="2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 1.4 + i * 0.1 }}
            />
          ))}
          {/* Ground line */}
          <motion.line
            x1="60" y1="340" x2="540" y2="340"
            stroke="hsl(var(--border))"
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
          />
        </svg>
      </motion.div>

      {/* Floating boxes */}
      {[
        { x: "15%", y: "25%", size: 40, delay: 1.5 },
        { x: "78%", y: "20%", size: 35, delay: 1.8 },
        { x: "85%", y: "60%", size: 30, delay: 2.1 },
        { x: "8%", y: "65%", size: 28, delay: 2.4 },
      ].map((box, i) => (
        <motion.div
          key={i}
          className="absolute animate-float"
          style={{ left: box.x, top: box.y, animationDelay: `${i * 0.5}s` }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: box.delay }}
        >
          <svg width={box.size} height={box.size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <rect x="4" y="8" width="32" height="28" rx="3" stroke="hsl(var(--secondary))" strokeWidth="1.5" fill="hsl(var(--secondary) / 0.08)" />
            <path d="M4 16 L36 16" stroke="hsl(var(--secondary))" strokeWidth="1" />
            <path d="M20 16 L20 36" stroke="hsl(var(--secondary))" strokeWidth="1" />
            <path d="M12 4 L20 8 L28 4" stroke="hsl(var(--secondary))" strokeWidth="1.5" fill="none" />
          </svg>
        </motion.div>
      ))}

      {/* Conveyor belt animation */}
      <motion.div
        className="absolute bottom-[18%] left-[25%] w-[50%]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
      >
        <div className="h-1 bg-primary/10 rounded-full overflow-hidden">
          <div className="h-full w-8 bg-primary/30 rounded-full animate-conveyor" />
        </div>
      </motion.div>
    </div>
  );
};

export default WarehouseIllustration;
