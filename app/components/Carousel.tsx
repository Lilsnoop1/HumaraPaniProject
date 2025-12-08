"use client";
import React, { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Card from "./Card";


const Carousel: React.FC = () => {
  const [slidesToScroll, setSlidesToScroll] = useState(1);

  // Responsive slidesToScroll
  useEffect(() => {
    const handleResize = () => {
      setSlidesToScroll(window.innerWidth >= 768 ? 2 : 1);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    slidesToScroll,
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((i: number) => emblaApi?.scrollTo(i), [emblaApi]);

  useEffect(() => {
  if (!emblaApi) return;

  const onSelect = () => {
    setSelectedIndex(emblaApi.selectedScrollSnap());
  };

  emblaApi.on("select", onSelect);
  setScrollSnaps(emblaApi.scrollSnapList());
  onSelect();

  return () => {
    emblaApi.off("select", onSelect);
  };
}, [emblaApi, setSelectedIndex, setScrollSnaps]);


  const images = [
    "https://images.olx.com.pk/thumbnails/580044549-400x300.jpeg",
    "https://i.pinimg.com/736x/97/af/e6/97afe6c711901580786e8be91328bcfa.jpg",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQx7PmCaYYveUd2GgqH20K5Vx57mmLfiSOISA&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS4RzxrWH6prRrou6fy_kNp_a2yGLcYlPvSlg&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNhRzwB9dFrMGaAHDU37QoIJKODmvVN6fD4HnrO9NLUQV2QQtBm9KEKVjObQKe_4cYVww&usqp=CAU",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT4T5MQaO8DqacIu3wo9hVCKWcPtu8myh4RGg&s"
  ];

  const cards = images.map((image, i) => ({
    image,
    title: `Snack ${i + 1}`,
  }));
  return (
    <div className="relative w-full md:max-w-4xl lg:max-w-6xl py-5 mx-auto px-0 sm:px-8 mt-10 mb-10">
      {/* Carousel Viewport */}
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex justify-between">
          {cards.map((card, i) => (
            <Card key={i} {...card} />
          ))}
        </div>
      </div>

      {/* Arrows */}
      <button
        onClick={scrollPrev}
        className="hidden md:flex items-center justify-center absolute left-[0] top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-3 shadow transition"
      >
        <img src="./images/right-arrow.png" className="w-5 -scale-x-100"/>
      </button>

      <button
        onClick={scrollNext}
        className="hidden md:flex items-center justify-center absolute right-[0] top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-3 shadow transition"
      >
        <img src="./images/right-arrow.png" className="w-5 "/>
      </button>

      {/* Dots */}
      <div className="flex justify-center gap-3 mt-8">
        {scrollSnaps.map((_, i) => (
          <button
            key={i}
            onClick={() => scrollTo(i)}
            className={`w-2 h-2 rounded-full transition-all ${
              i === selectedIndex ? "bg-gray-800 w-5" : "bg-gray-400"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default Carousel;
