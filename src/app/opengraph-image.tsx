import { ImageResponse } from "next/og";
import { flavours } from "@/catalogue";

export const alt = "Zestora sparkling fruit soda in five flavours";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Preview() {
  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", width: "100%", height: "100%", color: "#082e24",
      background: "linear-gradient(125deg, #ffdfa9, #fff9ec, #b7f2e6)",
    }}>
      <div style={{ display: "flex", marginBottom: 22 }}>
        {flavours.map(({ name, juice }) => (
          <div key={name} style={{
            width: 74, height: 74, margin: 8, background: juice,
            border: "6px solid #fff9ec", borderRadius: 74,
          }} />
        ))}
      </div>
      <div style={{ fontSize: 192, fontWeight: 900, letterSpacing: -10 }}>Zestora</div>
      <div style={{ fontSize: 38, letterSpacing: 10 }}>SPARKLING FRUIT SODA</div>
    </div>,
    size,
  );
}
