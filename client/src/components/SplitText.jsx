import React from "react";
import { motion } from "framer-motion";

const SplitText = ({
    text,
    className = "",
    delay = 40,
    duration = 0.6,
    from = {
        opacity: 0,
        y: 40,
        filter: "blur(10px)",
    },
    to = {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
    },
    textAlign = "left",
}) => {
    const letters = text.split("");

    return (
        <div
            className={className}
            style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent:
                    textAlign === "center"
                        ? "center"
                        : textAlign === "right"
                            ? "flex-end"
                            : "flex-start",
            }}
        >
            {letters.map((letter, index) => (
                <motion.span
                    key={index}
                    initial={from}
                    animate={to}
                    transition={{
                        duration,
                        delay: index * (delay / 1000),
                        ease: "easeOut",
                        repeat: Infinity,
                        repeatDelay: 2,
                        repeatType: "reverse",
                    }}
                    style={{
                        display: "inline-block",
                        whiteSpace: "pre",
                    }}
                >
                    {letter}
                </motion.span>
            ))}
        </div>
    );
};

export default SplitText;