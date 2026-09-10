import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Nibras Itqon Ihsani — Software Engineer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";
export const runtime = "nodejs";

const portraitData = await readFile(
  join(process.cwd(), "public", "images", "nibras-potrait.png"),
  "base64",
);
const portraitSrc = `data:image/png;base64,${portraitData}`;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          backgroundColor: "#C8BFB4",
          color: "#24272D",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 0,
            bottom: 0,
            display: "flex",
            width: 460,
            height: 630,
            alignItems: "flex-end",
            justifyContent: "center",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={portraitSrc}
            alt=""
            width="420"
            height="630"
            style={{
              width: 420,
              height: 630,
              objectFit: "contain",
              objectPosition: "center bottom",
            }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: 76,
            top: 0,
            bottom: 0,
            display: "flex",
            width: 690,
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              marginBottom: 24,
              fontSize: 68,
              fontWeight: 500,
              letterSpacing: "-3px",
              lineHeight: 1,
            }}
          >
            Nibras Itqon Ihsani
          </div>
          <div
            style={{
              display: "flex",
              color: "#6E6961",
              fontSize: 30,
              fontWeight: 400,
              letterSpacing: "-0.5px",
              lineHeight: 1.15,
            }}
          >
            Software Engineer, Fullstack Developer
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 76,
            right: 76,
            bottom: 54,
            display: "flex",
            justifyContent: "space-between",
            color: "#6E6961",
            fontSize: 18,
            letterSpacing: "1px",
          }}
        >
          <span style={{ display: "flex" }}>NIBRAS ITQON IHSANI</span>
          <span style={{ display: "flex" }}>SOFTWARE ENGINEER</span>
        </div>
      </div>
    ),
    size,
  );
}
