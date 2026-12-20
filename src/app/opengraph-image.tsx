import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Lapau 10.000 - Pusat kuliner serba Rp10.000";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#FBF4E6",
          color: "#3E2716",
          fontFamily: "Georgia, serif",
          padding: 72,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -120,
            width: 420,
            height: 420,
            borderRadius: 9999,
            background: "#E8621D",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: -100,
            bottom: -140,
            width: 360,
            height: 360,
            borderRadius: 9999,
            background: "#DCE8CF",
            display: "flex",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div
              style={{
                width: 88,
                height: 88,
                borderRadius: 9999,
                background: "#B0470D",
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 30,
                fontWeight: 700,
              }}
            >
              10K
            </div>
            <div style={{ fontSize: 40, fontWeight: 700 }}>Lapau 10.000</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.1 }}>
              Semua Rp10.000,
            </div>
            <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.1 }}>
              dari dapur UMKM Padang.
            </div>
            <div
              style={{
                marginTop: 28,
                fontSize: 30,
                color: "#6B4A2F",
                fontFamily: "Arial, sans-serif",
              }}
            >
              Katalog dan pemesanan produk titipan mitra UMKM
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
