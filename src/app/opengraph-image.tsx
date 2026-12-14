import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #FFFBF2 0%, #FFF4DC 100%)",
          color: "#0B1F3A",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "28px",
              background: "linear-gradient(135deg, #FF9F2E 0%, #E8369B 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              fontSize: "28px",
              fontWeight: 700,
            }}
          >
            ₹
          </div>
          <div style={{ fontSize: "28px", fontWeight: 700, color: "#0B1F3A" }}>
            {siteConfig.brandName}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.15,
              color: "#0B1F3A",
            }}
          >
            {siteConfig.subTagline}
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#1F2A3D",
              maxWidth: "900px",
            }}
          >
            Mutual Funds • Share Market • Gold & Silver • Insurance • CSC • Sahara Refund Help
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #F3D58A",
            paddingTop: "24px",
            fontSize: "24px",
            color: "#1E8E3E",
            fontWeight: 700,
          }}
        >
          <div style={{ display: "flex" }}>{siteConfig.address.full}</div>
          <div style={{ display: "flex" }}>
            {`WhatsApp: ${siteConfig.contact.phoneDisplay}`}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
