import type { Look, Piece, StylistReply } from "./schema";

/** Sample looks: shown on the landing page, and used by the chat until the real stylist is wired in. */
const piece = (
  slot: Piece["slot"],
  garment: Piece["garment"],
  name: string,
  colorName: string,
  colorHex: string,
  reason: string,
  searchQuery: string,
): Piece => ({ slot, garment, name, colorName, colorHex, reason, searchQuery });

export const BEACH_WEDDING: Look = {
  title: "חגיגי, קליל ולא נדבק לגוף",
  rationale: "ערב קיץ ליד הים מבקש בדים נושמים. הצבעים בהירים, והנעליים סגורות אבל גמישות לחול.",
  tip: "גלגלו את השרוולים פעמיים. זה נראה רגוע, ומחזיק גם כשמתחילים לרקוד.",
  pieces: [
    piece(
      "top",
      "shirt",
      "חולצת פשתן",
      "תכלת",
      "#A9CBE8",
      "נושמת, ונראית חגיגית גם בלי ז'קט",
      "linen shirt light blue",
    ),
    piece(
      "bottom",
      "trousers",
      "מכנסי צ'ינו",
      "חול",
      "#D9C3A0",
      "קלילים יותר ממכנסי חליפה",
      "lightweight chino trousers sand",
    ),
    piece(
      "shoes",
      "loafers",
      "מוקסינים",
      "חום אגוז",
      "#8A5A3C",
      "נוחים לחול ולרחבה",
      "brown suede loafers",
    ),
    piece(
      "accessory",
      "sunglasses",
      "משקפי שמש",
      "שחור",
      "#2B2D33",
      "החופה בשקיעה, מול השמש",
      "black sunglasses",
    ),
  ],
};

export const TECH_INTERVIEW: Look = {
  title: "מסודר, בלי להתחפש לעורך דין",
  rationale:
    "בהייטק חליפה מלאה מרגישה זרה. בלייזר מעל חולצה חלקה משדר שהתכוננתם, והג'ינס שומר על זה טבעי.",
  tip: "ללבוש את הכול פעם אחת בבית, בישיבה. שם מגלים מה לוחץ.",
  pieces: [
    piece(
      "outer",
      "blazer",
      "בלייזר רך",
      "כחול כהה",
      "#2E4272",
      "מחדד את הכתפיים בלי נוקשות",
      "unstructured blazer navy",
    ),
    piece(
      "top",
      "tshirt",
      "חולצת טי עבה",
      "לבן",
      "#F7F7F5",
      "נקייה, ולא שקופה מתחת לבלייזר",
      "heavyweight white t-shirt",
    ),
    piece(
      "bottom",
      "jeans",
      "ג'ינס ישר",
      "כחול עמוק",
      "#4A6796",
      "בלי קרעים ובלי שפשופים",
      "straight leg dark jeans",
    ),
    piece(
      "shoes",
      "sneakers",
      "סניקרס עור",
      "לבן",
      "#F1F0EC",
      "נקיות וחלקות",
      "white leather sneakers",
    ),
  ],
};

export const COLD_WEEKEND: Look = {
  title: "שכבות שאפשר להוריד בבית קפה",
  rationale: "בירושלים קר ברחוב וחם בפנים. המעיל עושה את העבודה בחוץ, והסריג מספיק ליד השולחן.",
  tip: "גרביים מצמר יעזרו יותר מעוד שכבה למעלה.",
  pieces: [
    piece(
      "outer",
      "coat",
      "מעיל צמר",
      "ירוק יער",
      "#3F6656",
      "ארוך מספיק נגד הרוח",
      "long wool coat forest green",
    ),
    piece(
      "top",
      "knit",
      "סריג עבה",
      "שמנת",
      "#EFE3CB",
      "מחמם גם בלי המעיל",
      "chunky knit sweater cream",
    ),
    piece(
      "bottom",
      "skirt",
      "חצאית מידי",
      "בורדו",
      "#8C3047",
      "מעל גרביונים עבים",
      "wool midi skirt burgundy",
    ),
    piece(
      "shoes",
      "boots",
      "מגפיים",
      "חום כהה",
      "#5A4034",
      "סוליה שלא מחליקה על אבן רטובה",
      "brown leather ankle boots",
    ),
    piece(
      "accessory",
      "hat",
      "כובע צמר",
      "חרדל",
      "#D79A2B",
      "מוסיף צבע ליד הפנים",
      "wool fedora hat mustard",
    ),
  ],
};

const EVENING_DRESS: Look = {
  title: "שמלה אחת ונגמר הסיפור",
  rationale: "גזרה נקייה בצבע עמוק נראית אלגנטית בלי הרבה תוספות.",
  tip: "תיק קטן משאיר את תשומת הלב על השמלה.",
  pieces: [
    piece(
      "onepiece",
      "dress",
      "שמלת מידי",
      "סגול שזיף",
      "#6B3A67",
      "נופלת ישר ולא דורשת סידורים",
      "midi dress plum",
    ),
    piece(
      "shoes",
      "heels",
      "נעלי עקב נמוך",
      "ורוד עתיק",
      "#D8A7A0",
      "גובה שאפשר לעמוד בו ערב שלם",
      "low block heels blush",
    ),
    piece(
      "accessory",
      "bag",
      "תיק קטן",
      "זהב עתיק",
      "#C2A15A",
      "מספיק לטלפון ולמפתחות",
      "small gold evening bag",
    ),
  ],
};

const RELAXED: Look = {
  title: "נוח מהבוקר עד הלילה",
  rationale: "גזרות רפויות ובדים רכים, עם צבע אחד שמחזיק את הלוק.",
  tip: "חולצה מעט ארוכה מהקרדיגן שוברת את הגזרה יפה.",
  pieces: [
    piece(
      "outer",
      "cardigan",
      "קרדיגן רך",
      "אפרסק",
      "#EFA98A",
      "במקום ז'קט",
      "soft cardigan peach",
    ),
    piece(
      "top",
      "tank",
      "גופייה עבה",
      "לבן",
      "#F7F7F5",
      "שכבה נקייה מתחת",
      "ribbed tank top white",
    ),
    piece(
      "bottom",
      "shorts",
      "מכנסיים קצרים",
      "ג'ינס בהיר",
      "#A5BFD9",
      "גזרה רחבה שלא לוחצת בישיבה",
      "relaxed denim shorts light wash",
    ),
    piece(
      "shoes",
      "sandals",
      "סנדלים",
      "קאמל",
      "#B98250",
      "רצועות רחבות, בלי שפשופים",
      "flat leather sandals camel",
    ),
  ],
};

const ALTERNATIVES: Partial<Record<Piece["slot"], Piece[]>> = {
  outer: [
    piece(
      "outer",
      "jacket",
      "ז'קט קצר",
      "ירוק זית",
      "#7C8455",
      "קליל יותר, ומקצר את הגזרה",
      "cropped jacket olive",
    ),
  ],
  top: [
    piece(
      "top",
      "knit",
      "סריג דק",
      "אדום רימון",
      "#B23A48",
      "צבע אחד חזק במרכז",
      "fine knit sweater red",
    ),
  ],
  bottom: [
    piece(
      "bottom",
      "trousers",
      "מכנסיים רחבים",
      "שחור פחם",
      "#3A3D46",
      "מאזנים חלק עליון בהיר",
      "wide leg trousers charcoal",
    ),
  ],
  shoes: [
    piece(
      "shoes",
      "sneakers",
      "סניקרס",
      "לבן",
      "#F1F0EC",
      "נוחות יותר לעמידה ממושכת",
      "white leather sneakers",
    ),
    piece(
      "shoes",
      "sandals",
      "סנדלי עור",
      "קאמל",
      "#B98250",
      "פתוחות ומתאימות לחום",
      "leather sandals camel",
    ),
  ],
  accessory: [
    piece("accessory", "bag", "תיק צד", "אדום", "#C2483F", "נקודת צבע אחת", "red shoulder bag"),
  ],
};

const SWAPS: [string, Piece["slot"]][] = [
  ["השכבה העליונה", "outer"],
  ["החלק העליון", "top"],
  ["החלק התחתון", "bottom"],
  ["הנעליים", "shoes"],
  ["האביזר", "accessory"],
];

export async function demoReply(request: string, previous: Look | null): Promise<StylistReply> {
  await new Promise((resolve) => setTimeout(resolve, 1100));

  const slot = SWAPS.find(([label]) => request.includes(label))?.[1];
  if (slot && previous) {
    const replacement = ALTERNATIVES[slot]?.find(
      (option) => !previous.pieces.some((item) => item.garment === option.garment),
    );
    if (replacement) {
      const pieces = previous.pieces.map((item) => (item.slot === slot ? replacement : item));
      return { type: "look", look: { ...previous, pieces } };
    }
  }
  if (/אלגנטי|ערב/.test(request)) return { type: "look", look: EVENING_DRESS };
  if (/נוח|צבעים/.test(request)) return { type: "look", look: RELAXED };
  if (/ראיון|עבודה/.test(request)) return { type: "look", look: TECH_INTERVIEW };
  if (/קר|חורף/.test(request)) return { type: "look", look: COLD_WEEKEND };
  if (/חתונה|חוף/.test(request)) return { type: "look", look: BEACH_WEDDING };
  return {
    type: "question",
    text: "איך יהיה בחוץ, ועד כמה חגיגי האירוע?",
    quickReplies: ["חם וחגיגי, כמו חתונה בחוף", "קר ויומיומי", "ערב אלגנטי"],
  };
}
