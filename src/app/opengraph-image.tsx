import { ImageResponse } from "next/og";

export const alt = "Daffa Raihan · Links — Untangle it. Then ship it.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#f2f0e8",
          padding: 36,
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            background: "#3157ff",
            color: "#ffffff",
            border: "4px solid #161713",
            borderRadius: 40,
            padding: 56,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 100,
                height: 100,
                background: "#dfff4f",
                color: "#161713",
                border: "4px solid #161713",
                borderRadius: 26,
                fontSize: 44,
                fontWeight: 800,
                transform: "rotate(-6deg)",
              }}
            >
              DR
            </div>
            <div
              style={{
                display: "flex",
                border: "2px solid #ffffff80",
                borderRadius: 99,
                padding: "12px 24px",
                fontSize: 24,
              }}
            >
              JOGJA, ID
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 112,
              fontWeight: 800,
              letterSpacing: -5,
              lineHeight: 1.05,
            }}
          >
            <div style={{ display: "flex" }}>Untangle it.</div>
            <div
              style={{
                display: "flex",
                alignSelf: "flex-start",
                background: "#dfff4f",
                color: "#161713",
                padding: "4px 22px 12px",
                borderRadius: 22,
                marginTop: 12,
                transform: "rotate(-2deg)",
              }}
            >
              Then ship it.
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28 }}>
            <div style={{ display: "flex" }}>Daffa Raihan · Full-stack developer</div>
            <div style={{ display: "flex" }}>linktree.daffaraihan.my.id</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
