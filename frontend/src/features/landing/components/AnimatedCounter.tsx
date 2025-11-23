"use client";

import { useEffect, useState } from "react";

interface AnimatedCounterProps {
  value: string;
  suffix?: string;
  duration?: number;
}

export function AnimatedCounter({
  value,
  suffix = "",
  duration = 2,
}: AnimatedCounterProps) {
  const [count, setCount] = useState(0);
  const numericValue = parseFloat(value.replace(/[^0-9.]/g, ""));

  useEffect(() => {
    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min(
        (currentTime - startTime) / (duration * 1000),
        1
      );
      setCount(numericValue * progress);
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(numericValue);
      }
    };
    requestAnimationFrame(animate);
  }, [numericValue, duration]);

  if (value.includes("+")) {
    return (
      <>
        {Math.floor(count).toLocaleString()}+{suffix}
      </>
    );
  }
  if (value.includes("%")) {
    return (
      <>
        {count.toFixed(1)}%{suffix}
      </>
    );
  }
  return <>{value}</>;
}

