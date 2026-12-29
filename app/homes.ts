export const homes = [
  {
    name: "Ardmere",
    town: "Oliveto Lario",
    type: "Villa",
    beds: 7,
    baths: 6,
    area: 700,
    price: 0,
    photos: ["lake", "tour0", "tour1", "tour2"],
    code: "LC149",
    url: "villa-bellagio-fronte-lago-como-con-darsena",
    features: ["Private boathouse", "Pool", "Guest annexe"],
    description:
      "A lakeside estate set in roughly 5,000 m² of parkland. The living room opens onto a broad terrace above the pool, while a private boathouse sits along the 75-metre shoreline.",
  },
  {
    name: "Villa Bellavista",
    town: "Tremezzo",
    type: "Villa",
    beds: 3,
    baths: 3,
    area: 335,
    price: 2980000,
    photos: ["v0", "v6"],
    code: "MEC055",
    url: "villa-tremezzina-lago-como-con-giardino",
    features: ["Private garden", "Guest annexe", "Lake views"],
    description:
      "This late 19th-century home looks across the water toward Villa del Balbianello. A level garden wraps around the house and a separate annexe offers space for guests.",
  },
  {
    name: "Villa Lucente",
    town: "Menaggio",
    type: "Villa",
    beds: 5,
    baths: 6,
    area: 350,
    price: 2700000,
    photos: ["v1", "v7"],
    code: "257882",
    url: "https://www.prestigeproperty.co.uk/5-bed-villa-menaggio-tremezzina-como-lombardy-italy-257882/",
    features: ["Pool", "Wellness area", "Garden"],
    description:
      "A renovated hillside villa with views across the lake to the mountains. The house sits on a 1,500 m² plot with a swimming pool, landscaped garden and a dedicated wellness area.",
  },
  {
    name: "Casa del Porto",
    town: "Menaggio",
    type: "Apartment",
    beds: 2,
    baths: 1,
    area: 80,
    price: 820000,
    photos: ["v2", "v6"],
    code: "MA022",
    url: "menaggio-appartamento-fronte-lago-con-posto-barca",
    features: ["Boat berth", "Garage", "Lift"],
    description:
      "Three lake-facing openings bring light into the main living space. The balcony looks over the water, and a berth on the shared private pier comes with the apartment.",
  },
  {
    name: "Terrazza Lario",
    town: "Tremezzo",
    type: "Apartment",
    beds: 2,
    baths: 2,
    area: 100,
    price: 398000,
    photos: ["v4", "v7"],
    code: "MA056A",
    url: "tremezzo-lago-como-appartamento-con-terrazzo-e-garage",
    features: ["Shared pool", "Garage", "12 m² terrace"],
    description:
      "A furnished top-floor apartment with a lake-facing terrace and access to a shared pool. The listing describes two sleeping areas in a loft classified as non-habitable. Check permitted use with the listing agent.",
  },
  {
    name: "Villa Montara",
    town: "Menaggio",
    type: "Villa",
    beds: 5,
    baths: 6,
    area: 220,
    price: 1585000,
    photos: ["v5", "v7"],
    code: "MC038A",
    url: "lago-como-menaggio-villa-indipendente-con-vista-lago-e-monti",
    features: ["Indoor pool", "Terraces", "Garden"],
    description:
      "Large windows in the living room frame the mountains above the lake. Five bedrooms and the living spaces share the ground floor, with an indoor pool on the lower level.",
  },
];
export type Home = (typeof homes)[number];
export const euro = (h: Home) =>
  h.price ? "€" + h.price.toLocaleString("en-US") : "Price on request";
export const windows = [
  "Morning (9–12)",
  "Afternoon (12–16)",
  "Evening (16–19)",
];
export function day(offset = 0) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Rome",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(Date.now() + offset * 86400000);
}
