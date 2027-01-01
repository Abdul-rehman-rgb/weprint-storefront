"use client";

/**
 * The Konva canvas of the print editor. Loaded only in the browser (see EditorScreen).
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Group, Image as KImage, Layer as KLayer, Line, Rect, Stage, Text, Transformer } from "react-konva";
import type Konva from "konva";
import type { Layer, StudioImage, TextLayer } from "@/types/studio";
import { SampleArt } from "./SampleArt";

type Size = { w: number; h: number; bleed: number; safe: number };

function useSampleBitmap(image?: StudioImage) {
  const [bmp, setBmp] = useState<HTMLImageElement | null>(null);
  const src = useMemo(() => {
    if (!image) return null;
    const svg = renderToStaticMarkup(<SampleArt spec={image.sample} width={image.width} height={image.height} transparent={false} label />);
    const sized = svg.replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${Math.round((1200 * image.height) / image.width)}" `);
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sized)}`;
  }, [image]);
  useEffect(() => {
    if (!src) return;
    const el = new window.Image();
    el.onload = () => setBmp(el);
    el.src = src;
  }, [src]);
  return bmp;
}

function fontFor(f: TextLayer["fontFamily"]) {
  if (typeof window === "undefined") return f;
  const css = getComputedStyle(document.documentElement);
  if (f === "Bricolage Grotesque") return css.getPropertyValue("--font-bricolage") || f;
  if (f === "DM Sans") return css.getPropertyValue("--font-dm-sans") || f;
  if (f === "Space Grotesk") return css.getPropertyValue("--font-space-grotesk") || f;
  return f;
}

function ImageNode({ layer, image, onSelect, onChange, nodeRef }: { layer: Extract<Layer, { kind: "image" }>; image?: StudioImage; onSelect: () => void; onChange: (p: Partial<Layer>) => void; nodeRef: (n: Konva.Node | null) => void }) {
  const bmp = useSampleBitmap(image);
  if (!bmp) return <Rect x={layer.x} y={layer.y} width={layer.width} height={layer.height} fill="#e2d8c7" />;
  return (
    <KImage
      ref={nodeRef}
      image={bmp}
      x={layer.x}
      y={layer.y}
      width={layer.width}
      height={layer.height}
      rotation={layer.rotation}
      draggable
      onMouseDown={onSelect}
      onTap={onSelect}
      onDragEnd={(e) => onChange({ x: e.target.x(), y: e.target.y() })}
      onTransformEnd={(e) => {
        const n = e.target;
        onChange({ x: n.x(), y: n.y(), rotation: n.rotation(), width: Math.max(10, n.width() * n.scaleX()), height: Math.max(10, n.height() * n.scaleY()) } as Partial<Layer>);
        n.scaleX(1);
        n.scaleY(1);
      }}
    />
  );
}

export default function EditorCanvas({
  size,
  zoom,
  layers,
  images,
  selectedId,
  onSelect,
  onChange,
  showGuides,
}: {
  size: Size;
  zoom: number;
  layers: Layer[];
  images: StudioImage[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChange: (id: string, patch: Partial<Layer>) => void;
  showGuides: boolean;
}) {
  const nodes = useRef(new Map<string, Konva.Node>());
  const tr = useRef<Konva.Transformer>(null);

  useEffect(() => {
    const t = tr.current;
    if (!t) return;
    const n = selectedId ? nodes.current.get(selectedId) : null;
    t.nodes(n ? [n] : []);
    t.getLayer()?.batchDraw();
  }, [selectedId, layers]);

  const setRef = (id: string) => (n: Konva.Node | null) => {
    if (n) nodes.current.set(id, n);
    else nodes.current.delete(id);
  };
  const { w, h, bleed, safe } = size;

  return (
    <Stage
      width={w * zoom}
      height={h * zoom}
      scaleX={zoom}
      scaleY={zoom}
      onMouseDown={(e) => e.target === e.target.getStage() && onSelect(null)}
      onTouchStart={(e) => e.target === e.target.getStage() && onSelect(null)}
      style={{ background: "#fff", boxShadow: "0 10px 40px rgba(16,36,56,.35)" }}
    >
      <KLayer>
        <Rect x={0} y={0} width={w} height={h} fill="#fff" onMouseDown={() => onSelect(null)} />
        {layers.map((l) =>
          l.kind === "image" ? (
            <ImageNode key={l.id} layer={l} image={images.find((i) => i.id === l.imageId)} onSelect={() => onSelect(l.id)} onChange={(p) => onChange(l.id, p)} nodeRef={setRef(l.id)} />
          ) : (
            <Text
              key={l.id}
              ref={setRef(l.id)}
              text={l.text}
              x={l.x}
              y={l.y}
              width={l.width}
              rotation={l.rotation}
              fontSize={l.fontSize}
              fontFamily={fontFor(l.fontFamily)}
              fontStyle={l.fontStyle}
              fill={l.fill}
              draggable
              onMouseDown={() => onSelect(l.id)}
              onTap={() => onSelect(l.id)}
              onDragEnd={(e) => onChange(l.id, { x: e.target.x(), y: e.target.y() })}
              onTransformEnd={(e) => {
                const n = e.target;
                onChange(l.id, { x: n.x(), y: n.y(), rotation: n.rotation(), width: Math.max(20, n.width() * n.scaleX()), fontSize: Math.max(6, Math.round(l.fontSize * n.scaleY())) } as Partial<Layer>);
                n.scaleX(1);
                n.scaleY(1);
              }}
            />
          ),
        )}
        {showGuides && bleed > 0 && (
          <Group listening={false}>
            {/* bleed: everything outside this line is trimmed off */}
            <Rect x={bleed} y={bleed} width={w - 2 * bleed} height={h - 2 * bleed} stroke="#d71950" strokeWidth={1 / zoom} dash={[6 / zoom, 4 / zoom]} />
            {/* safe area: keep text inside this line */}
            <Rect x={safe + bleed} y={safe + bleed} width={w - 2 * (safe + bleed)} height={h - 2 * (safe + bleed)} stroke="#2f7d55" strokeWidth={1 / zoom} dash={[3 / zoom, 3 / zoom]} />
            <Line points={[w / 2, 0, w / 2, 6]} stroke="#586576" strokeWidth={1 / zoom} />
            <Line points={[0, h / 2, 6, h / 2]} stroke="#586576" strokeWidth={1 / zoom} />
          </Group>
        )}
        <Transformer ref={tr} rotateEnabled keepRatio={false} anchorSize={9} borderStroke="#ee573f" anchorStroke="#ee573f" anchorFill="#fff" boundBoxFunc={(o, n) => (n.width < 10 || n.height < 10 ? o : n)} />
      </KLayer>
    </Stage>
  );
}
