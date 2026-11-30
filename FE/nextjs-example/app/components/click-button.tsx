"use client";

import { useState } from "react";

export default function ClickButton() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount((value) => value + 1)} className="mt-6 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white">
    클릭 횟수: {count}
  </button>;
}
