"use client";

import { useState } from "react";
import { GALLERY_FALLBACK_IMAGE } from "./galleryData";
import styles from "./PhotoPanel.module.css";

export default function PhotoPanel({ photo, slotRef, onSelect }) {
  const [imgSrc, setImgSrc] = useState(photo.src);

  return (
    <div
      ref={slotRef}
      className={`${styles.panelSlot} ${styles[`size_${photo.size}`]}`}
    >
      <button
        type="button"
        className={styles.panelButton}
        onClick={() => onSelect(photo.index)}
        aria-label={`View ${photo.title}`}
      >
        <span className={styles.panelFrame}>
          {/* eslint-disable-next-line @next/next/no-img-element -- preserves varied natural aspect ratios */}
          <img
            src={imgSrc}
            alt={photo.title}
            loading={photo.index < 6 ? "eager" : "lazy"}
            decoding="async"
            className={styles.panelImage}
            style={{ aspectRatio: photo.aspectRatio }}
            onError={() => {
              if (imgSrc !== GALLERY_FALLBACK_IMAGE) {
                setImgSrc(GALLERY_FALLBACK_IMAGE);
              }
            }}
          />
        </span>
      </button>
    </div>
  );
}

