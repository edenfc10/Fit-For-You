import type { Look, Piece } from "./schema";

/** The sample looks on the landing page. */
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
