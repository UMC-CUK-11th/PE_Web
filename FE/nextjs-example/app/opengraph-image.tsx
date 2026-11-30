import { ImageResponse } from "next/og";

export const alt = "Next.js App Router 실습";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", background: "#0f172a", color: "white", fontSize: 64, fontWeight: 700 }}>
      Next.js App Router 실습
    </div>, size,
  );
}
