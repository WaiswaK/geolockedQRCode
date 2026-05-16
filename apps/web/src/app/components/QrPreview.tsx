import { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QrPreviewProps {
  value: string;
  filename: string;
}

export function QrPreview({ value, filename }: QrPreviewProps) {
  const [svgMarkup, setSvgMarkup] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");

  useEffect(() => {
    let active = true;

    void Promise.all([
      QRCode.toString(value, {
        type: "svg",
        margin: 1,
        color: {
          dark: "#042433",
          light: "#0000"
        }
      }),
      QRCode.toDataURL(value, {
        width: 1200,
        margin: 1,
        color: {
          dark: "#042433",
          light: "#ffffff"
        }
      })
    ]).then(([svg, dataUrl]) => {
      if (!active) {
        return;
      }

      setSvgMarkup(svg);
      setDownloadUrl(dataUrl);
    });

    return () => {
      active = false;
    };
  }, [value]);

  return (
    <div className="qr-block">
      <div
        className="qr-frame"
        dangerouslySetInnerHTML={{ __html: svgMarkup }}
      />
      <a
        className="ghost-button"
        download={filename}
        href={downloadUrl}
      >
        Download QR
      </a>
    </div>
  );
}
