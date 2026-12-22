export type GalleryItem = {
  src: string;
  label: string;
  portrait?: boolean;
  position: string;
  previewSrc?: string;
  videoSrc?: string;
};

// The horizontal focal point keeps the subject visible in the narrow previews.
export const carPhotos: GalleryItem[] = [
  {
    src: "/images/car1.webp",
    label: "Silver Genesis Coupe beneath storm clouds",
    position: "68%",
  },
  {
    src: "/images/car2.webp",
    label: "Silver Genesis Coupe parked near UCF",
    portrait: true,
    position: "67%",
  },
  {
    src: "/images/genesis-coupe/taillight.webp",
    label: "Rear spoiler and rain-speckled taillight",
    position: "47%",
  },
  {
    src: "/images/genesis-coupe/in-the-garage.webp",
    label: "The coupe in the garage with its hood open",
    portrait: true,
    position: "44%",
  },
  {
    src: "/images/car3.webp",
    label: "Genesis Coupe on a rooftop beneath blue skies",
    portrait: true,
    position: "40%",
  },
  {
    src: "/images/genesis-coupe/downtown-at-night.webp",
    label: "Headlights on under the city lights at night",
    portrait: true,
    position: "24%",
  },
  {
    src: "/images/genesis-coupe/rooftop-close-up.webp",
    label: "A low-angle view of the coupe on a parking deck",
    portrait: true,
    position: "56%",
  },
];

function clip(file: string, label: string, position: string): GalleryItem {
  return {
    label,
    position,
    src: `/images/geometry-dash/${file}.webp`,
    previewSrc: `/videos/geometry-dash/previews/${file}.mp4`,
    videoSrc: `/videos/geometry-dash/${file}.mp4`,
  };
}

export const geometryDashClips = [
  clip("jump", "Jump • 2025", "39%"),
  clip("cerberus", "Cerberus • 2024", "23%"),
  clip("never-make-it", "Never Make It • 2023", "17%"),
  clip("dontreplaytheboredom", "退屈を再演しないで • 2022", "17%"),
  clip("darkheart", "Darkheart • 2021", "17%"),
  clip("secretvortex", "Secret Vortex • 2020", "17%"),
  clip("instinct", "Instinct • 2019", "17%"),
  clip("nostalgicprocess", "Nostalgic Process • 2018", "17%"),
  clip("silentfunkredux", "Silent Funk Redux • 2017", "17%"),
  clip("lunarabyss", "Lunar Abyss • 2016", "17%"),
];
