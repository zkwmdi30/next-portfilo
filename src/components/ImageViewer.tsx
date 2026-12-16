"use client";

import Image from "next/image";
import { useId, useLayoutEffect, useRef, useState } from "react";
import type { CaseEvidence } from "@/content/case-studies";

type ViewerImage = Pick<CaseEvidence, "src" | "width" | "height" | "alt" | "previewRegion" | "label" | "title">;

function EvidenceImage({
  evidence,
  width,
  thumbnail = false,
}: {
  evidence: ViewerImage;
  width?: number | string;
  thumbnail?: boolean;
}) {
  const region = evidence.previewRegion;
  const image = (
    <Image
      src={evidence.src}
      width={evidence.width}
      height={evidence.height}
      alt={evidence.alt}
      draggable={false}
      unoptimized={!thumbnail}
      sizes={thumbnail ? "(max-width: 420px) 80vw, 340px" : undefined}
      style={
        region
          ? {
              width: `${(evidence.width / region.width) * 100}%`,
              left: `${(-region.x / region.width) * 100}%`,
              top: `${(-region.y / region.height) * 100}%`,
            }
          : width
            ? { width }
            : undefined
      }
    />
  );
  return region ? (
    <span
      className="evidence-image-crop"
      style={{ width, aspectRatio: `${region.width} / ${region.height}` }}
    >
      {image}
    </span>
  ) : (
    image
  );
}

export default function ImageViewer({
  evidence,
  documentPreview = false,
  personal = false,
}: {
  evidence: ViewerImage;
  documentPreview?: boolean;
  personal?: boolean;
}) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const dragged = useRef(false);
  const anchor = useRef({ x: 0.5, y: 0.5 });
  const [opened, setOpened] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [zoomWidth, setZoomWidth] = useState(0);
  const { width, height } = evidence.previewRegion ?? evidence;
  const fitWidth = `min(100%, ${100 * width / height}cqh, ${width}px)`;

  function toggleZoom(x?: number, y?: number) {
    const el = viewport.current;
    const rect = el?.firstElementChild?.getBoundingClientRect();
    if (!el || !rect) return;
    anchor.current = {
      x: x === undefined ? .5 : (x - rect.left) / rect.width,
      y: y === undefined ? .5 : (y - rect.top) / rect.height,
    };
    // A phone screenshot needs less magnification than a dense flowchart.
    setZoomWidth(personal ? Math.min(width, rect.width * 2.5) : Math.max(width, el.clientWidth * 2));
    setZoomed(!zoomed);
  }

  useLayoutEffect(() => {
    const el = viewport.current;
    if (!el || !zoomed) return;
    el.scrollTo(
      el.scrollWidth * anchor.current.x - el.clientWidth / 2,
      el.scrollHeight * anchor.current.y - el.clientHeight / 2,
    );
  }, [zoomed]);

  return (
    <>
      <button
        className={personal ? "personal-screen" : `evidence-preview${documentPreview ? " evidence-document-preview" : ""}`}
        onClick={() => {
          setOpened(true);
          dialog.current?.showModal();
        }}
        aria-haspopup="dialog"
        aria-label={personal ? `${evidence.label} 확대` : undefined}
      >
        {documentPreview ? (
          <>
            <strong>원본 실행 흐름도</strong>
            <span>세부 분기와 검증 과정, 예정 작업을 포함한 전체 자료입니다.</span>
          </>
        ) : (
          <EvidenceImage evidence={evidence} thumbnail={personal} />
        )}
        {!personal && (
          <span className="evidence-open-label">
            {evidence.label} 확대 <span aria-hidden="true">↗</span>
          </span>
        )}
      </button>
      <dialog
        ref={dialog}
        onClose={() => setZoomed(false)}
        className="flowchart-dialog"
        aria-labelledby={titleId}
      >
        <div className="flowchart-toolbar">
          <h2 id={titleId}>{evidence.title}</h2>
          <div>
            <button
              type="button"
              aria-pressed={zoomed}
              onClick={() => toggleZoom()}
            >
              {zoomed ? "화면에 맞추기" : "확대 보기"}
            </button>
            <a href={evidence.src} target="_blank" rel="noreferrer">
              원본 열기 ↗
            </a>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label={`${evidence.label} 닫기`}
            >
              닫기 ×
            </button>
          </div>
        </div>
        <div
          className="flowchart-viewport"
          ref={viewport}
          tabIndex={0}
          data-zoomed={zoomed}
          onClick={(event) => {
            if (!dragged.current && (zoomed || event.target !== event.currentTarget)) {
              toggleZoom(event.clientX, event.clientY);
            }
          }}
          onPointerDown={(event) => {
            dragged.current = false;
            drag.current = null;
            if (!zoomed || event.pointerType !== "mouse" || event.button !== 0) return;
            const el = event.currentTarget;
            drag.current = {
              x: event.clientX, y: event.clientY, left: el.scrollLeft, top: el.scrollTop,
            };
            el.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            const el = event.currentTarget;
            if (!el.hasPointerCapture(event.pointerId) || !drag.current) return;
            const { x, y, left, top } = drag.current;
            const dx = x - event.clientX;
            const dy = y - event.clientY;
            if (Math.abs(dx) + Math.abs(dy) > 4) dragged.current = true;
            if (dragged.current) el.scrollTo(left + dx, top + dy);
          }}
          onLostPointerCapture={() => { drag.current = null; }}
          aria-label={`${evidence.label} 스크롤 영역`}
        >
          {opened && (
            <EvidenceImage evidence={evidence} width={zoomed ? zoomWidth : fitWidth} />
          )}
        </div>
      </dialog>
    </>
  );
}
