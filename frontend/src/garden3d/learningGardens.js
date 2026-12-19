import fieldNotes from "../config/plantFieldNotes.json";

export const observationSources = [
  ["NC State Extension · Lotus", "https://plants.ces.ncsu.edu/plants/nelumbo-nucifera/common-name/water-lotus/"],
  ["NC State Extension · Coneflower", "https://plants.ces.ncsu.edu/plants/echinacea-purpurea/common-name/coneflower/"],
  ["NC State Extension · Aloe", "https://plants.ces.ncsu.edu/plants/aloe-vera/common-name/aloe-vera/"],
  ["NC State Extension · Lavender", "https://plants.ces.ncsu.edu/plants/lavandula-angustifolia/common-name/lavender/"],
  ["NC State Extension · Rosemary", "https://plants.ces.ncsu.edu/plants/salvia-rosmarinus/"],
  ["NC State Extension · Pothos", "https://plants.ces.ncsu.edu/plants/epipremnum-aureum/"],
];

const plants = {
  ficus_bonsai: ["Bonsai", "Ficus retusa", "Look for a thick trunk and a wide canopy. A canopy is the top part of a tree where its leaves spread out.", "Trace the trunk with your eyes. Where does it split?", "tree", 3.4],
  hibiscus: ["Hibiscus", "Hibiscus", "Look at the brightly colored petals and the long part that sticks out of the flower’s center.", "Count the petals you can see.", "flower", 3.0, "#e74872"],
  ficus_ginseng: ["Ginseng ficus", "Ficus microcarpa", "Some of this plant’s thick roots are easy to see above its pot.", "Compare its roots with the bonsai’s trunk. How are their shapes different?", "tree", 2.8],
  moringa: ["Moringa", "Moringa oleifera", "Look for many small leaflets along a stem. A leaflet is one part of a larger leaf.", "Find one row of leaflets and follow it to the tip.", "tree", 4],
  cactus: ["Cactus", "Cactaceae", "Compare its chunky shape with the plants around it. Many cacti have spines instead of ordinary leaves.", "Point out one place where you can see a spine.", "leaves", 2.5],
  dandelion: ["Dandelion", "Taraxacum", "Look closely at the flower head. It is made up of many smaller flowers.", "Does its center look smooth or made of lots of tiny pieces?", "flower", 2.0, "#f4ba38"],
  echinacea: ["Coneflower", "Echinacea", "A coneflower gets its name from the raised, cone-shaped center of its flower head.", "Find the center, then compare its color with the petals around it.", "flower", 2.5, "#e678ab"],
  pothos: ["Pothos", "Epipremnum aureum", "Pothos is a vine with glossy leaves that are often shaped like hearts.", "Find the pointed tip on a leaf, then look for its two rounded sides.", "leaves", 2.4],
  jasmine: ["Jasmine", "Jasminum", "Look for light-colored flowers against dark green leaves. A flower and a leaf are different parts of a plant.", "Name one way the flowers and leaves look different.", "flower", 2.7, "#fff3db"],
  lotus: ["Lotus", "Nelumbo", "Look at the broad, round leaves in the water garden. Compare them with the narrow leaves at the rosemary stop.", "Can you spot a round leaf before you spot a flower?", "water", 2.0, "#f696b9"],
  orchid: ["Orchid", "Orchidaceae", "Look at one orchid flower. The left and right sides have a similar shape, like a mirror image.", "Imagine a line down the middle of a bloom. What matches on both sides?", "flower", 2.6, "#b786e0"],
  lavender: ["Lavender", "Lavandula", "Lavender makes small flowers along tall stems. The flowers and leaves are often fragrant.", "Point to a whole flower spike, then find one little flower on it.", "flower", 2.4, "#9b76d8"],
  rhubarb: ["Rhubarb", "Rheum", "Look for wide leaves on sturdy stalks. A leaf’s stalk attaches it to the rest of the plant.", "Follow a leaf to the stalk that holds it up.", "leaves", 2.2],
  rosemary: ["Rosemary", "Salvia rosmarinus", "Rosemary has narrow leaves that look a little like needles.", "Compare one rosemary leaf with a broad lotus leaf.", "leaves", 2.3],
  tulsi: ["Tulsi", "Ocimum tenuiflorum", "Look at how its leaves sit along the stem. Look higher up for the smaller shapes on the flower spike.", "Find a pair of leaves on opposite sides of the stem.", "leaves", 2.5],
  neem: ["Neem", "Azadirachta indica", "A neem leaf is divided into smaller leaflets. Look for the repeating shapes along each leaf.", "Pick one branch and trace a leaf out toward its tip.", "tree", 5.7],
  willow: ["Willow", "Salix", "Look for branches that bend or hang. The shape made by the branches and leaves is called the tree’s outline.", "Draw the outline in the air with your finger.", "tree", 5.0],
  hawthorn: ["Hawthorn", "Crataegus", "Look at the way smaller branches grow out of larger ones.", "Find a fork where a branch splits into two.", "tree", 4.3],
  african_olive: ["African olive", "Olea", "Look at the trunk, branches, and leafy top. These are parts you can spot on many trees.", "Compare its shape with the willow. Which crown looks wider?", "tree", 5.2],
  pine: ["Pine", "Pinus", "Pines have needle-shaped leaves. Look how different a needle is from a broad leaf.", "Compare the pine’s needles with the neem’s leaflets.", "tree", 5.1],
  "aloe-vera": ["Aloe", "Aloe vera", "Aloe has thick, fleshy leaves that store water. The leaves grow out from the middle.", "Look down toward the base. Where do the leaves start?", "leaves", 2.8],
  "dock-brookmint": ["Dock and brookmint", "", "This mixed planting has more than one kind of leaf. Botanists can use leaf shape to tell plants apart.", "Find two leaves with different shapes.", "leaves", 2.3],
};

const newPlants = {
  turmeric: ["Turmeric", "Curcuma longa", "leaves", 2.8, "canes", "#d887a9"],
  "amla-indian-gooseberry": ["Amla", "Phyllanthus emblica", "tree", 4.7, "compound", "#b5c849"],
  coriander: ["Coriander", "Coriandrum sativum", "leaves", 2.1, "umbel", "#fff8ed"],
  fennel: ["Fennel", "Foeniculum vulgare", "leaves", 3, "umbel", "#f2d63b"],
  anise: ["Anise", "Pimpinella anisum", "leaves", 2.2, "umbel", "#e3e8c8"],
  "kalonji-black-cumin": ["Kalonji", "Nigella sativa", "flower", 2.2, "bloom", "#c6dbfe"],
  "bael-wood-apple": ["Bael", "Aegle marmelos", "tree", 4.6, "trifoliate", "#9ea84b"],
  arjuna: ["Arjuna", "Terminalia arjuna", "tree", 5.6, "canopy", "#88795b"],
  jamun: ["Jamun", "Syzygium cumini", "tree", 4.8, "canopy", "#4b305a"],
  palash: ["Palash", "Butea monosperma", "tree", 4.5, "trifoliate", "#f47720"],
  bakul: ["Bakul", "Mimusops elengi", "tree", 4.1, "canopy", "#fff3cd", "mimusops-eleng"],
  "ginger-root": ["Ginger", "Zingiber officinale", "leaves", 2.7, "canes", "#ead188"],
  brahmi: ["Brahmi", "Bacopa monnieri", "leaves", 1.05, "creeper", "#fff8f1"],
  "mandukaparni-gotu-kola": ["Gotu kola", "Centella asiatica", "leaves", 1.3, "round", null],
  chitrak: ["Chitrak", "Plumbago zeylanica", "flower", 2.3, "bloom", "#fff6df"],
  psyllium: ["Psyllium", "Plantago ovata", "leaves", 1.8, "spike", "#9d9860"],
  yarrow: ["Yarrow", "Achillea millefolium", "flower", 2.3, "umbel", "#fff5dc"],
  ashwagandha: ["Ashwagandha", "Withania somnifera", "leaves", 2.5, "berries", "#e0502c"],
};

function makeGarden(details) {
  return {
    ...details,
    stops: details.layout.map(([id, x, z], index) => {
      if (Object.hasOwn(newPlants, id)) {
        const [name, scientific, kind, height, form, color, photoKey = scientific.toLowerCase().replaceAll(" ", "-")] = newPlants[id];
        const [fact, prompt] = fieldNotes[photoKey];
        return { id, name, scientific, fact, prompt, kind, height, form, color, photoKey, x, z, number: index + 1 };
      }
      const [name, scientific, fact, prompt, kind, height, color] = plants[id];
      return { id, name, scientific, fact, prompt, kind, height, color, x, z, number: index + 1 };
    }),
  };
}

export const learningGardens = {
  "antioxidant-garden": makeGarden({
    title: "Antioxidant Garden",
    topic: "Plant Shapes",
    introduction: "Follow the terracotta arches and look for petals, trunks, and spines.",
    accent: "#d95a43",
    palette: ["#ffab61", "#e74d64", "#ffe388"],
    sky: "#efcead", lawn: "#9b9a5d", pathColor: "#d89e6d", edging: "#b95c3c",
    sunlight: "#ffe4bd", ambient: "#fff0d7", fog: [27, 72], grassScale: 20,
    view: { from: [0, -.08, 13.2], toward: [0, -1.8, .9] },
    path: [[0, 19], [0, 10], [0, 1], [-2.6, -5], [-2.5, -12], [0, -19]],
    feature: "arch",
    layout: [["hibiscus", -5, 10], ["ficus_bonsai", 6, 9], ["dandelion", -8, 2], ["cactus", 6, 1], ["echinacea", -7, -7], ["moringa", 9, -7], ["ficus_ginseng", -7, -15], ["pothos", 8, -16], ["turmeric", -12, -19], ["amla-indian-gooseberry", 12, -19]],
    quiz: { question: "Which plant has spines instead of ordinary leaves?", choices: ["Pothos", "Cactus", "Dandelion"], answer: 1, explanation: "Many cacti have spines. Pothos has broad leaves, and dandelion makes a bright flower head." },
  }),
  "aromatic-garden": makeGarden({
    title: "Aromatic Garden",
    topic: "Flowers & Fragrance",
    introduction: "Cross the stepping stones to the lotus pond and compare the flowers along the way.",
    accent: "#7356ba",
    palette: ["#ba9bf4", "#fff2dc", "#e687b8"],
    sky: "#ccd8ee", lawn: "#76a088", pathColor: "#a4a7b7", edging: "#8166ae",
    sunlight: "#dfe7ff", ambient: "#e4e3ff", fog: [23, 62], grassScale: 25,
    view: { from: [.5, -.08, 13.4], toward: [5.8, -1.85, -.1] },
    path: [[0, 19], [0, 11], [2.3, 4], [1.1, -3], [-3.2, -10], [-1, -18]],
    feature: "pond",
    layout: [["jasmine", -5, 10], ["lavender", 6, 10], ["orchid", -5, 1], ["lotus", 8, 0], ["rhubarb", -9, -7], ["rosemary", 6, -8], ["coriander", -8, -15], ["fennel", 6, -16], ["anise", -13, -18], ["kalonji-black-cumin", 12, -19]],
    quiz: { question: "Which plant did you find in the pond?", choices: ["Orchid", "Lavender", "Lotus"], answer: 2, explanation: "Lotus grows in water. Its broad leaves and flowers can rise above the surface." },
  }),
  "ancient-garden": makeGarden({
    title: "Ancient Garden",
    topic: "Woodland Trail",
    introduction: "Follow the shaded trail past fallen logs and compare needles with broad leaves.",
    accent: "#477044",
    palette: ["#ffd77b", "#e8edbc", "#d79aac"],
    sky: "#879f96", lawn: "#566a41", pathColor: "#9a795a", edging: "#657760",
    sunlight: "#ddd9a1", ambient: "#c4dbca", fog: [15, 43], grassScale: 36,
    view: { from: [.15, -.12, 12.6], toward: [-1.4, -1.62, -1] },
    path: [[0, 19], [0, 11], [-2.9, 4], [1.8, -2], [3.1, -9], [-1.1, -18]],
    feature: "logs",
    layout: [["neem", -6, 9], ["bael-wood-apple", 5, 10], ["arjuna", -8, 2], ["hawthorn", 6, 0], ["willow", -7, -7], ["pine", 9, -8], ["jamun", -7, -15], ["african_olive", 8, -16], ["palash", -13, -18], ["bakul", 13, -19]],
    quiz: { question: "Which tree has needle-shaped leaves?", choices: ["Pine", "Neem", "Willow"], answer: 0, explanation: "Pine needles are leaves. Their long, narrow shape is easy to compare with a broad leaf." },
  }),
  "therapeutic-herbs": makeGarden({
    title: "Therapeutic Herbs",
    topic: "Leaf Lab",
    introduction: "Explore the greenhouse and compare thick, thin, wide, and narrow leaves in the raised beds.",
    accent: "#a76027",
    palette: ["#f4a74c", "#ffcf63", "#d8799a"],
    sky: "#d0e8d7", lawn: "#88a76d", pathColor: "#bd9b79", edging: "#ac7041",
    sunlight: "#fff0da", ambient: "#e0f2d6", fog: [26, 70], grassScale: 23,
    view: { from: [0, -.08, 13.2], toward: [0, -1.5, -1.1] },
    path: [[0, 19], [0, 10], [0, 4], [0, -3], [0, -10], [0, -19]],
    feature: "raised",
    layout: [["tulsi", -5, 10], ["aloe-vera", 6, 10], ["brahmi", -6, 2], ["mandukaparni-gotu-kola", 7, 2], ["dock-brookmint", -7, -6], ["ginger-root", 6, -6], ["chitrak", -7, -15], ["psyllium", 7, -15], ["yarrow", -12, -19], ["ashwagandha", 12, -19]],
    quiz: { question: "Which plant has thick leaves that store water?", choices: ["Lavender", "Rosemary", "Aloe"], answer: 2, explanation: "Aloe stores water in its thick leaves. Rosemary and lavender have much thinner leaves." },
  }),
};
