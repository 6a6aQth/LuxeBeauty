import type { SlideKey, SlideTone } from "./types"

export type ToolMaterial = "chrome" | "glass" | "faux"

export type ToolItemKey =
  | "polishBottle"
  | "curingLamp"
  | "clippers"
  | "nippers"
  | "hairBrush"
  | "hairDryer"
  | "scissors"
  | "sprayer"

export interface ToolAsset {
  item: ToolItemKey
  material: ToolMaterial
  src: string
  alt: string
  landscape?: boolean
}

const BASE = "/WrappedAssetSheet/Actual Items"

/**
 * Discovered manifest of /public/WrappedAssetSheet/Actual Items/.
 * Missing combinations (e.g. scissors.glass) are intentionally null so callers degrade silently.
 */
export const objects: Record<ToolItemKey, Partial<Record<ToolMaterial, ToolAsset>>> = {
  polishBottle: {
    chrome: {
      item: "polishBottle",
      material: "chrome",
      src: `${BASE}/nail polish bottle liquid chrome.png`,
      alt: "Liquid chrome nail polish bottle",
    },
    glass: {
      item: "polishBottle",
      material: "glass",
      src: `${BASE}/nail polish bottle Glass.png`,
      alt: "Pink glass nail polish bottle",
    },
    faux: {
      item: "polishBottle",
      material: "faux",
      src: `${BASE}/nail polish bottle Faux.png`,
      alt: "Pink faux-fur nail polish bottle",
    },
  },
  curingLamp: {
    chrome: {
      item: "curingLamp",
      material: "chrome",
      src: `${BASE}/nail curing lamp liquid chrome.png`,
      alt: "Liquid chrome UV nail curing lamp",
    },
    glass: {
      item: "curingLamp",
      material: "glass",
      src: `${BASE}/nail curing lamp glass.png`,
      alt: "Pink glass UV nail curing lamp",
    },
    faux: {
      item: "curingLamp",
      material: "faux",
      src: `${BASE}/nail curing lamp Faux.png`,
      alt: "Pink faux-fur UV nail curing lamp",
    },
  },
  clippers: {
    chrome: {
      item: "clippers",
      material: "chrome",
      src: `${BASE}/acrylic nail clippers liquid chrome.png`,
      alt: "Liquid chrome acrylic nail clippers",
    },
    glass: {
      item: "clippers",
      material: "glass",
      src: `${BASE}/acrylic nail clippers Glass.png`,
      alt: "Pink glass acrylic nail clippers",
    },
    faux: {
      item: "clippers",
      material: "faux",
      src: `${BASE}/acrylic nail clippers faux.png`,
      alt: "Pink faux-fur acrylic nail clippers",
    },
  },
  nippers: {
    chrome: {
      item: "nippers",
      material: "chrome",
      src: `${BASE}/cuticle nippers liquid chrome.png`,
      alt: "Liquid chrome cuticle nippers",
    },
    glass: {
      item: "nippers",
      material: "glass",
      src: `${BASE}/cuticle nippers Glass.png`,
      alt: "Pink glass cuticle nippers",
    },
    faux: {
      item: "nippers",
      material: "faux",
      src: `${BASE}/cuticle nippers Faux.png`,
      alt: "Pink faux-fur cuticle nippers",
    },
  },
  hairBrush: {
    chrome: {
      item: "hairBrush",
      material: "chrome",
      src: `${BASE}/Hair Brush Liquid Chrome.png`,
      alt: "Liquid chrome hair brush",
      landscape: true,
    },
    glass: {
      item: "hairBrush",
      material: "glass",
      src: `${BASE}/Hair Brush Glass.png`,
      alt: "Pink glass hair brush",
    },
    faux: {
      item: "hairBrush",
      material: "faux",
      src: `${BASE}/Hair Brush Faux II.png`,
      alt: "Pink faux-fur hair brush",
    },
  },
  hairDryer: {
    chrome: {
      item: "hairDryer",
      material: "chrome",
      src: `${BASE}/Hair Dryer Liquid chrome III.png`,
      alt: "Liquid chrome hair dryer",
    },
    glass: {
      item: "hairDryer",
      material: "glass",
      src: `${BASE}/Hair Dryer Glass.png`,
      alt: "Pink glass hair dryer",
    },
    faux: {
      item: "hairDryer",
      material: "faux",
      src: `${BASE}/Hair Dryer Faux.png`,
      alt: "Pink faux-fur hair dryer",
    },
  },
  scissors: {
    chrome: {
      item: "scissors",
      material: "chrome",
      src: `${BASE}/Scissors Liquid Chrome.png`,
      alt: "Liquid chrome salon scissors",
    },
    // Note: No Glass variant exists for Scissors in WrappedAssetSheet/Actual Items/
    faux: {
      item: "scissors",
      material: "faux",
      src: `${BASE}/Scissors Faux.png`,
      alt: "Pink faux-fur salon scissors",
    },
  },
  sprayer: {
    chrome: {
      item: "sprayer",
      material: "chrome",
      src: `${BASE}/Sprayer Bottle Liquid Chrome.png`,
      alt: "Liquid chrome mist sprayer",
    },
    glass: {
      item: "sprayer",
      material: "glass",
      src: `${BASE}/Sprayer Bottle Glass.png`,
      alt: "Pink glass mist sprayer",
    },
    faux: {
      item: "sprayer",
      material: "faux",
      src: `${BASE}/Sprayer Bottle Faux.png`,
      alt: "Pink faux-fur mist sprayer",
    },
  },
}

export const WRAPPED_MEDIA = {
  openingImage: "/Opening Image.jpg",
  spilledPolish: "/Opps Jokey Apology page Spilled Nail Bottle Image.png",
  logo: "/Llogo.png",
  loadingMark: "/llogo-mark.png",
  midasCreedLogo: "/VECTOR REMOVED MIDAS.png",
} as const

export function materialForTone(tone: SlideTone): ToolMaterial {
  if (tone === "black") return "chrome"
  if (tone === "silver") return "glass"
  return "faux"
}

/** Editable keyword mapping for service-aware hero object selection (4.5). */
const SERVICE_TOOL_KEYWORDS: { keywords: string[]; items: ToolItemKey[] }[] = [
  {
    keywords: ["nail", "polish", "gel", "acrylic", "manicure", "pedicure", "biab", "soak", "tips", "french", "cuticle"],
    items: ["polishBottle", "curingLamp", "clippers", "nippers"],
  },
  {
    keywords: ["hair", "braid", "wig", "silk", "blow", "install", "weave", "loc", "twist", "trim", "cut"],
    items: ["hairBrush", "hairDryer", "scissors", "sprayer"],
  },
]

export function heroObjectForService(
  serviceName: string,
  category: string,
  material: ToolMaterial,
): ToolAsset | null {
  const haystack = `${serviceName} ${category}`.toLowerCase()
  for (const rule of SERVICE_TOOL_KEYWORDS) {
    if (rule.keywords.some((kw) => haystack.includes(kw))) {
      for (const item of rule.items) {
        const candidate = objects[item]?.[material]
        if (candidate) return candidate
      }
    }
  }
  return objects.polishBottle[material] ?? objects.sprayer[material] ?? null
}

const SLIDE_TOOL_SEQUENCE: Record<SlideKey, ToolItemKey[]> = {
  intro: ["polishBottle", "curingLamp", "scissors"],
  count: ["polishBottle", "nippers"],
  began: ["curingLamp", "clippers"],
  years: ["sprayer", "hairBrush", "polishBottle"],
  favourite: ["polishBottle", "curingLamp"],
  lineup: ["nippers", "scissors", "sprayer"],
  hours: ["curingLamp", "hairDryer"],
  month: ["polishBottle", "clippers"],
  glowhour: ["sprayer", "polishBottle"],
  rhythm: ["hairBrush", "nippers"],
  inspiration: ["polishBottle", "sprayer"],
  oops: ["polishBottle"],
  invested: ["curingLamp", "polishBottle"],
  persona: ["hairDryer", "polishBottle", "sprayer"],
  poweredby: ["polishBottle", "scissors"],
  thanks: ["polishBottle", "curingLamp", "hairBrush"],
}

export function getSlideTools(
  key: SlideKey,
  tone: SlideTone,
  favourite?: { name: string; category: string } | null,
): ToolAsset[] {
  const material = materialForTone(tone)
  const items = SLIDE_TOOL_SEQUENCE[key] ?? ["polishBottle"]
  const resolved: ToolAsset[] = []

  if (key === "favourite" && favourite) {
    const hero = heroObjectForService(favourite.name, favourite.category, material)
    if (hero) resolved.push(hero)
  }

  for (const item of items) {
    const asset = objects[item]?.[material]
    if (asset && !resolved.some((r) => r.src === asset.src)) {
      resolved.push(asset)
    }
  }
  return resolved.slice(0, 3)
}

export function preloadUrlsForSlide(
  key: SlideKey,
  tone: SlideTone,
  favourite?: { name: string; category: string } | null,
): string[] {
  const urls = getSlideTools(key, tone, favourite).map((t) => t.src)
  if (key === "intro") urls.push(WRAPPED_MEDIA.openingImage)
  if (key === "oops") urls.push(WRAPPED_MEDIA.spilledPolish)
  return urls
}
