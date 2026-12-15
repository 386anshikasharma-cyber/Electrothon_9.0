# Electrothon 9.0 — Events Gallery Images

## Where to Put Your Photographs

1. Place your original, full-resolution event photographs inside:
   ```text
   public/events/original/
   ```
   Supported formats: `.jpg`, `.jpeg`, `.png`, `.webp`.

2. Run the optimization script:
   ```bash
   npm run optimize-images
   ```

## What Happens

- All supported images in `public/events/original/` are converted to `.webp` (max `1000×1000`, ~`80%` quality, aspect ratio preserved) and saved to `public/events/optimized/`.
- Your original photographs in `public/events/original/` are **never modified or deleted**.
- The Events Gallery automatically discovers and displays all optimized `.webp` images from `public/events/optimized/`. If no optimized images exist yet, it falls back to the temporary SVG placeholders.
