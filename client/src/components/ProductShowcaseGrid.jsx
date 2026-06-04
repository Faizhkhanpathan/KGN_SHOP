import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const items = [
    {
        title: "Smart Farming",
        desc: "Advanced agricultural solutions",
        image: "/images/smartfarming.jpg",
    },
    {
        title: "Water Management",
        desc: "Efficient irrigation systems",
        image: "/images/water.webp",
    },
    {
        title: "Crop Care",
        desc: "Healthy crops with smart tools",
        image: "/images/CropCare.webp",
    },
    {
        title: "Agri Equipment",
        desc: "Reliable farming machinery",
        image: "/images/AgriEquipment.jpg",
    },
    {
        title: "Sustainability",
        desc: "Eco-friendly farming methods",
        image: "/images/Sustainability.jpg",
    },
    {
        title: "Farmer Support",
        desc: "Trusted agricultural services",
        image: "/images/support.png",
    },
];

const ProductShowcaseGrid = () => {
    const ref = useRef(null);

    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end start"],
    });

    const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);

    const heights = [
        "h-[260px]",
        "h-[520px]",
        "h-[320px]",
        "h-[450px]",
        "h-[280px]",
        "h-[380px]",
    ];

    return (
        <section
            ref={ref}
            className="py-24 bg-[#0b0b0b] text-white overflow-hidden"
        >
            <div className="max-w-7xl mx-auto px-6">

                <motion.div style={{ scale }}>

                    <h2 className="text-5xl font-bold text-center mb-16 text-green-400">
                        Product Showcase
                    </h2>

                    {/* MASONRY GRID */}
                    <div className="columns-1 sm:columns-2 md:columns-3 gap-6 space-y-6">

                        {items.map((item, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -8 }}
                                className={`
                                    relative overflow-hidden rounded-3xl
                                    ${heights[i]}
                                    break-inside-avoid
                                    group cursor-pointer
                                `}
                            >

                                {/* IMAGE */}
                                <img
                                    src={item.image}
                                    alt={item.title}
                                    className="
                                        absolute inset-0
                                        w-full h-full
                                        object-cover
                                        transition duration-700
                                        group-hover:scale-110
                                    "
                                />

                                {/* DARK OVERLAY */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                                {/* CONTENT */}
                                <div className="absolute bottom-0 left-0 p-6 z-10">

                                    <h3 className="text-2xl font-bold mb-2">
                                        {item.title}
                                    </h3>

                                    <p className="text-gray-300 text-sm max-w-[250px]">
                                        {item.desc}
                                    </p>

                                </div>

                            </motion.div>
                        ))}

                    </div>

                </motion.div>

            </div>
        </section>
    );
};

export default ProductShowcaseGrid;