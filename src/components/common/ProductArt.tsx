export type ArtColor = "blue" | "silver" | "gray" | "dark" | "violet" | "navy" | "cream" | "rose" | "mint";

export default function ProductArt({
  color = "mint",
  large,
  hero,
}: {
  color?: ArtColor;
  large?: boolean;
  hero?: boolean;
}) {
  return (
    <div className={`product-art ${color} ${large ? "large" : ""} ${hero ? "hero-art" : ""}`} aria-hidden="true">
      <span />
      <i />
    </div>
  );
}
