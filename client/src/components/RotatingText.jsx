import React from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function RotatingText({ texts = [], className = "", interval = 2000 }) {
    const [index, setIndex] = React.useState(0);

    React.useEffect(() => {
        const id = setInterval(() => {
            setIndex((prev) => (prev + 1) % texts.length);
        }, interval);

        return () => clearInterval(id);
    }, [texts, interval]);

    return (
        <div className={className} style={{ position: "relative" }}>
            <AnimatePresence mode="wait">
                <motion.p
                    key={texts[index]}   // 🔥 IMPORTANT (forces re-animation)
                    initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -20, filter: "blur(6px)" }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                >
                    {texts[index]}
                </motion.p>
            </AnimatePresence>
        </div>
    );
}
