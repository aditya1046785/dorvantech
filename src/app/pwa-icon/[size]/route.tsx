import { ImageResponse } from "next/og";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ size: string }> },
) {
  const { size } = await context.params;
  const px = size === "192" ? 192 : 512;
  const radius = Math.round(px * 0.22);
  const fontSize = Math.round(px * 0.44);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0A1930",
          borderRadius: `${radius}px`,
          color: "#FAFBFC",
          fontSize: `${fontSize}px`,
          fontWeight: 700,
          letterSpacing: "-0.05em",
        }}
      >
        <span>D</span>
        <span style={{ color: "#3157D5" }}>.</span>
      </div>
    ),
    { width: px, height: px },
  );
}
