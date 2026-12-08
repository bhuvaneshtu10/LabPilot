import { useEffect, useState } from "react";
export function QrImage({ url, size = 96 }: { url: string; size?: number }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let live = true;
    import("qrcode").then((m) => m.default.toDataURL(url, { margin: 1, width: size * 2 })).then((d) => live && setSrc(d)).catch(() => setSrc(""));
    return () => { live = false; };
  }, [url, size]);
  return src ? <img src={src} alt={`QR code for ${url}`} width={size} height={size} className="mx-auto block" /> : <div style={{ width: size, height: size }} className="mx-auto" />;
}
