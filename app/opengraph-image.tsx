import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Nox APIS — NEXUS OF XPERIENCE";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        position: "relative",
        overflow: "hidden",
        background: "linear-gradient(135deg, #080a0b 0%, #14191a 55%, #080a0b 100%)",
        color: "#f4f6f4",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ position: "absolute", inset: 0, display: "flex", opacity: 0.18, backgroundImage: "linear-gradient(rgba(180,255,55,.2) 1px, transparent 1px), linear-gradient(90deg, rgba(180,255,55,.2) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
      <div style={{ position: "absolute", width: 780, height: 780, border: "1px solid rgba(190,255,60,.22)", borderRadius: 999, display: "flex", top: -420, right: -180 }} />
      <div style={{ position: "absolute", width: 620, height: 620, border: "1px solid rgba(190,255,60,.16)", borderRadius: 999, display: "flex", bottom: -430, left: -100 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24 }}>
        <div style={{ width: 94, height: 94, borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(145deg, #d7ff58, #82bd19)", color: "#10130c", fontSize: 68, fontWeight: 900 }}>N</div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 800, letterSpacing: -3 }}>NOX <span style={{ color: "#c8f34c", marginLeft: 20 }}>APIS</span></div>
      </div>
      <div style={{ display: "flex", fontSize: 30, letterSpacing: 11, color: "#c8d0c4", marginBottom: 42 }}>NEXUS OF XPERIENCE</div>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 38px", border: "2px solid #b9ef3e", borderRadius: 18, color: "#f2f6ec", fontSize: 30 }}>
        <span style={{ color: "#c8f34c", fontWeight: 800 }}>{"</>"}</span>
        <span>Developer API Platform</span>
      </div>
      <div style={{ position: "absolute", bottom: 28, display: "flex", fontSize: 18, color: "#89928a" }}>Bmg, Inc. · Developer infrastructure</div>
    </div>,
    { ...size },
  );
}
