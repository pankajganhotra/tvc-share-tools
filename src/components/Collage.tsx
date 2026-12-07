"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LAYOUTS, drawCollage, loadPhoto, type Layout } from "@/lib/collage";
import { YEARS } from "@/lib/filters";

const MAX_PHOTOS = 9;

export function Collage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [photos, setPhotos] = useState<ImageBitmap[]>([]);
  const [year, setYear] = useState(2016);
  const [layout, setLayout] = useState<Layout>("grid");
  const [error, setError] = useState("");

  useEffect(() => {
    if (canvasRef.current && photos.length) drawCollage(canvasRef.current, photos, layout, year);
  }, [photos, year, layout]);

  const onFiles = useCallback(async (list: FileList | null) => {
    if (!list || !list.length) return;
    setError("");
    try {
      const files = Array.from(list).filter((f) => f.type.startsWith("image/")).slice(0, MAX_PHOTOS);
      if (!files.length) throw new Error("no images");
      const bitmaps = await Promise.all(files.map(loadPhoto));
      setPhotos((old) => {
        old.forEach((b) => b.close());
        return bitmaps;
      });
    } catch {
      setError("Could not read those photos. Try JPG or PNG files.");
    }
  }, []);

  const toBlob = () =>
    new Promise<Blob | null>((res) => {
      const c = canvasRef.current;
      if (c) c.toBlob(res, "image/png");
      else res(null);
    });

  const download = async () => {
    const blob = await toBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `throwback-${year}-${layout}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  const share = async () => {
    const blob = await toBlob();
    if (!blob) return;
    const file = new File([blob], `throwback-${year}.png`, { type: "image/png" });
    try {
      if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: `Throwback ${year}` });
      else await download();
    } catch {
      /* user cancelled the share sheet */
    }
  };

  const has = photos.length > 0;

  return (
    <section className="tool" aria-label="Throwback collage maker">
      <div className="controls">
        <label className="btn primary">
          {has ? "Change photos" : "Choose photos"}
          <input type="file" accept="image/*" multiple onChange={(e) => onFiles(e.target.files)} hidden />
        </label>
        <label>
          Year
          <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
        <label>
          Layout
          <select value={layout} onChange={(e) => setLayout(e.target.value as Layout)}>
            {Object.entries(LAYOUTS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="hint">Pick 1 to 9 photos. They stay on your device. Nothing is uploaded.</p>
      {error && <p role="alert" className="error">{error}</p>}
      <div className={`stage ${layout}`}>
        {!has && <p className="empty">Your collage shows up here.</p>}
        <canvas ref={canvasRef} className={has ? "" : "hidden"} aria-label="Collage preview" />
      </div>
      {has && (
        <div className="controls">
          <button className="btn primary" onClick={download}>Download PNG</button>
          <button className="btn" onClick={share}>Share</button>
        </div>
      )}
    </section>
  );
}
