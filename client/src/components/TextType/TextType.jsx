import { useEffect, useState, useRef } from "react";

const TextType = ({
    text = [],
    typingSpeed = 80,
    deletingSpeed = 40,
    pauseDuration = 1500,
    showCursor = true,
    cursorCharacter = "|",
}) => {
    const [index, setIndex] = useState(0);
    const [display, setDisplay] = useState("");
    const [deleting, setDeleting] = useState(false);

    const timeoutRef = useRef(null);

    useEffect(() => {
        if (!text.length) return;

        const current = text[index % text.length];

        const type = () => {
            if (!deleting) {
                const next = current.substring(0, display.length + 1);
                setDisplay(next);

                if (next === current) {
                    timeoutRef.current = setTimeout(() => {
                        setDeleting(true);
                    }, pauseDuration);
                    return;
                }
            } else {
                const next = current.substring(0, display.length - 1);
                setDisplay(next);

                if (next === "") {
                    setDeleting(false);
                    setIndex((prev) => prev + 1);
                }
            }

            timeoutRef.current = setTimeout(type, deleting ? deletingSpeed : typingSpeed);
        };

        timeoutRef.current = setTimeout(type, typingSpeed);

        return () => clearTimeout(timeoutRef.current);
    }, [display, deleting, index, text]);

    return (
        <span>
            {display}
            {showCursor && <span className="animate-pulse">{cursorCharacter}</span>}
        </span>
    );
};

export default TextType;