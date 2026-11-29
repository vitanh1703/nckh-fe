import { useEffect, useState } from "react";
import { api } from "./api";

// Dung tam khi chua tai xong / API loi - danh sach that lay tu GET /products/platforms
// (cac san dang co du lieu, nhieu san pham nhat truoc) nen them san moi o scraper la tu hien.
export const FALLBACK_PLATFORMS = ["Tiki", "Lazada"];

export function usePlatforms(): string[] {
  const [platforms, setPlatforms] = useState<string[]>(FALLBACK_PLATFORMS);
  useEffect(() => {
    let cancelled = false;
    api
      .getPlatforms()
      .then((rows) => {
        if (!cancelled && rows.length > 0) setPlatforms(rows.map((row) => row.platform));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  return platforms;
}
