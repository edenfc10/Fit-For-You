import type { ReactNode } from "react";
import type { Garment } from "@/lib/look/schema";

/**
 * Flat drawings on one shared 320-wide body grid, so any combination lines up:
 * neck at y 62, waist at y 220, ankle at y 470. Classes g-fill, g-shade and
 * g-line take their colour from --garment (see globals.css).
 */

function Mirrored({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <g transform="translate(320 0) scale(-1 1)">{children}</g>
    </>
  );
}

const SLEEVED_BODY =
  "M136 62 C146 72 174 72 184 62 L220 75 C236 82 241 98 244 120 L258 232 C250 238 241 240 232 239 L213 140 L214 238 C180 245 140 245 106 238 L107 140 L88 239 C79 240 70 238 62 232 L76 120 C79 98 84 82 100 75 Z";

export const GARMENT_ART: Record<Garment, ReactNode> = {
  tshirt: (
    <>
      <path
        className="g-fill"
        d="M132 64 C142 82 178 82 188 64 L222 76 C234 92 246 116 254 142 L224 156 L213 134 L214 236 C180 243 140 243 106 236 L107 134 L96 156 L66 142 C74 116 86 92 98 76 Z"
      />
      <path className="g-line" d="M126 66 C138 91 182 91 194 66" />
      <Mirrored>
        <path className="g-line" d="M71 136 L98 149" />
        <path className="g-line" d="M107 134 C107 122 104 110 101 102" />
      </Mirrored>
    </>
  ),
  tank: (
    <>
      <path
        className="g-fill"
        d="M127 62 C128 106 192 106 193 62 L208 64 C205 98 208 118 216 132 L213 236 C180 243 140 243 107 236 L104 132 C112 118 115 98 112 64 Z"
      />
      <path className="g-line" d="M108 228 C140 235 180 235 212 228" />
    </>
  ),
  shirt: (
    <>
      <path className="g-fill" d={SLEEVED_BODY} />
      <Mirrored>
        <path
          className="g-shade"
          d="M107 140 L106 238 C112 240 118 241 124 241 C118 205 114 170 107 140 Z"
        />
        <path className="g-line" d="M64 216 C73 222 82 224 91 223" />
        <path className="g-fill" d="M138 58 L160 84 L144 101 L126 67 Z" />
      </Mirrored>
      <path className="g-line" d="M160 84 L160 242" />
      {[112, 142, 172, 202].map((y) => (
        <circle key={y} className="g-dot" cx="166" cy={y} r="2.2" />
      ))}
      <path className="g-line" d="M180 124 L202 124 L202 148 L191 154 L180 148 Z" />
    </>
  ),
  knit: (
    <>
      <path className="g-fill" d={SLEEVED_BODY} />
      <path className="g-line" d="M129 65 C140 88 180 88 191 65" />
      <path className="g-line" d="M107 222 C140 229 180 229 213 222" />
      {[118, 130, 142, 154, 166, 178, 190, 202].map((x) => (
        <path key={x} className="g-line g-fine" d={`M${x} 226 L${x} 239`} />
      ))}
      {[126, 143, 160, 177, 194].map((x) => (
        <path key={x} className="g-line g-fine" d={`M${x} 104 L${x} 212`} />
      ))}
      <Mirrored>
        <path className="g-line" d="M64 218 C73 224 82 226 91 225" />
        <path className="g-line" d="M107 140 C107 126 104 112 100 102" />
      </Mirrored>
    </>
  ),
  blazer: (
    <Mirrored>
      <path
        className="g-fill"
        d="M132 58 L98 74 C82 82 77 98 74 122 L58 244 C67 250 78 252 88 250 L104 150 L100 268 C116 274 132 275 146 271 L152 184 L134 118 Z"
      />
      <path
        className="g-shade"
        d="M132 58 L116 78 L108 106 L122 110 L116 122 L152 184 L139 122 Z"
      />
      <path className="g-line" d="M110 218 L136 221" />
      <path className="g-line" d="M61 230 C70 236 81 238 91 236" />
      <circle className="g-dot" cx="146" cy="200" r="2.6" />
    </Mirrored>
  ),
  coat: (
    <Mirrored>
      <path
        className="g-fill"
        d="M132 56 L97 73 C80 82 75 99 72 124 L56 250 C66 256 78 258 88 256 L103 156 L92 392 C110 400 130 402 146 398 L152 178 L134 112 Z"
      />
      <path
        className="g-shade"
        d="M132 56 L112 74 L104 112 L120 112 L114 126 L152 178 L138 118 Z"
      />
      <path className="g-line" d="M104 262 L132 268 L131 280 L103 274 Z" />
      <circle className="g-dot" cx="143" cy="206" r="3" />
      <circle className="g-dot" cx="142" cy="244" r="3" />
      <path className="g-line" d="M59 236 C69 242 80 244 90 242" />
    </Mirrored>
  ),
  jacket: (
    <Mirrored>
      <path
        className="g-fill"
        d="M134 58 L98 74 C82 82 77 98 74 120 L60 228 C69 235 81 237 92 234 L105 148 L104 236 C120 241 136 242 150 240 L152 130 L134 74 Z"
      />
      <path
        className="g-shade"
        d="M104 222 C120 227 136 228 150 226 L150 240 C136 242 120 241 104 236 Z"
      />
      <path className="g-shade" d="M62 214 C71 220 83 222 94 220 L92 234 C81 237 69 235 60 228 Z" />
      <path className="g-line" d="M134 58 C126 68 128 82 140 92" />
      <path className="g-line" d="M116 176 L130 200" />
    </Mirrored>
  ),
  cardigan: (
    <Mirrored>
      <path
        className="g-fill"
        d="M132 60 L99 75 C83 83 78 98 75 121 L61 240 C70 247 81 248 91 246 L105 146 L103 256 C118 262 134 263 148 260 L152 176 Z"
      />
      <path className="g-line" d="M124 64 L142 178 L139 261" />
      <path className="g-line" d="M103 244 C114 248 126 250 139 249" />
      <circle className="g-dot" cx="146" cy="192" r="2.6" />
      <circle className="g-dot" cx="145" cy="218" r="2.6" />
      <circle className="g-dot" cx="144" cy="244" r="2.6" />
    </Mirrored>
  ),
  trousers: (
    <>
      <path
        className="g-fill"
        d="M114 216 L206 216 C213 244 217 270 217 296 L211 470 L171 472 L163 312 L157 312 L149 472 L109 470 L103 296 C103 270 107 244 114 216 Z"
      />
      <Mirrored>
        <path className="g-shade" d="M157 312 L149 472 L140 472 C146 420 150 360 157 312 Z" />
        <path className="g-line g-fine" d="M131 250 L129 466" />
        <path className="g-line" d="M112 244 L124 262" />
      </Mirrored>
      <path className="g-line" d="M111 230 L209 230 M160 230 L160 312" />
    </>
  ),
  jeans: (
    <>
      <path
        className="g-fill"
        d="M114 216 L206 216 C213 244 215 268 214 294 L203 470 L172 472 L163 314 L157 314 L148 472 L117 470 L106 294 C105 268 107 244 114 216 Z"
      />
      <Mirrored>
        <path className="g-line" d="M116 231 C118 248 128 256 140 254 L140 231" />
        <path className="g-line" d="M116 456 L149 458" />
        <path
          className="g-shade"
          d="M118 306 C126 330 138 350 146 372 C142 340 134 318 118 306 Z"
        />
      </Mirrored>
      <path
        className="g-line"
        d="M111 230 L209 230 M160 230 L160 314 M160 274 C168 270 171 252 171 231"
      />
      <circle className="g-dot" cx="160" cy="223" r="3" />
    </>
  ),
  shorts: (
    <>
      <path
        className="g-fill"
        d="M114 216 L206 216 C214 244 220 276 224 334 C206 342 186 344 168 342 L162 304 L158 304 L152 342 C134 344 114 342 96 334 C100 276 106 244 114 216 Z"
      />
      <path className="g-line" d="M111 230 L209 230 M160 230 L160 304" />
      <Mirrored>
        <path className="g-line" d="M112 244 L122 264" />
        <path className="g-line" d="M97 323 C114 331 134 333 153 331" />
      </Mirrored>
    </>
  ),
  skirt: (
    <>
      <path
        className="g-fill"
        d="M116 216 L204 216 C212 280 232 344 246 398 C192 416 128 416 74 398 C88 344 108 280 116 216 Z"
      />
      <path
        className="g-shade"
        d="M150 232 C146 296 136 356 124 409 C134 411 146 412 156 412 C160 350 158 290 150 232 Z"
      />
      <path className="g-line" d="M114 230 L206 230" />
      <path
        className="g-line g-fine"
        d="M178 232 C184 300 196 356 208 407 M130 232 C122 300 110 350 98 404"
      />
    </>
  ),
  dress: (
    <>
      <path
        className="g-fill"
        d="M128 62 C132 110 188 110 192 62 L207 64 C204 98 208 118 215 132 C212 168 203 190 202 210 C214 280 238 350 252 412 C194 432 126 432 68 412 C82 350 106 280 118 210 C117 190 108 168 105 132 C112 118 116 98 113 64 Z"
      />
      <path
        className="g-shade"
        d="M148 214 C146 290 134 360 120 423 C134 426 148 427 160 427 C164 350 160 280 148 214 Z"
      />
      <path className="g-line" d="M118 210 C144 217 176 217 202 210" />
      <path className="g-line g-fine" d="M182 216 C190 300 204 360 218 421" />
    </>
  ),
  sneakers: (
    <Mirrored>
      <path
        className="g-fill"
        d="M149 482 L122 480 C116 494 103 500 90 504 C80 507 77 514 78 522 L150 522 Z"
      />
      <path className="g-sole" d="M77 519 L150 519 L150 529 L84 529 C78 529 76 524 77 519 Z" />
      <path className="g-line" d="M114 493 L123 502 M106 498 L114 507" />
    </Mirrored>
  ),
  loafers: (
    <Mirrored>
      <path
        className="g-fill"
        d="M149 490 C138 496 128 496 119 491 C110 499 96 504 86 508 C77 512 76 519 79 525 L150 525 Z"
      />
      <path className="g-sole" d="M79 523 L150 523 L150 529 L80 529 Z" />
      <path className="g-line" d="M106 499 C110 508 116 512 124 512 L130 495" />
    </Mirrored>
  ),
  boots: (
    <Mirrored>
      <path
        className="g-fill"
        d="M150 430 L114 430 L117 484 C110 496 98 501 88 505 C78 509 76 516 78 523 L150 523 Z"
      />
      <path className="g-sole" d="M77 521 L150 521 L150 530 L79 530 Z" />
      <path className="g-line" d="M114 442 L150 442 M128 452 C126 466 126 474 130 484" />
    </Mirrored>
  ),
  sandals: (
    <Mirrored>
      <path className="g-sole" d="M80 520 C100 514 128 520 150 516 L150 528 L82 528 Z" />
      <path className="g-fill" d="M94 519 C98 506 110 502 122 506 L128 519 Z" />
      <path className="g-fill" d="M134 518 L132 488 L148 486 L149 517 L142 518 L141 496 Z" />
    </Mirrored>
  ),
  heels: (
    <Mirrored>
      <path
        className="g-fill"
        d="M149 480 C138 486 130 494 122 503 C110 513 94 515 80 520 C78 525 80 528 84 528 L112 528 C126 526 134 516 143 508 L144 528 L149 528 Z"
      />
      <path className="g-line" d="M122 503 C126 508 132 510 140 510" />
    </Mirrored>
  ),
  bag: (
    <>
      <path className="g-line g-strap" d="M256 292 C256 254 292 254 292 292" />
      <path className="g-fill" d="M244 290 L304 290 L311 352 C288 358 260 358 237 352 Z" />
      <path className="g-line" d="M242 308 L306 308" />
      <circle className="g-dot" cx="274" cy="308" r="3.4" />
    </>
  ),
  hat: (
    <>
      <path className="g-fill" d="M130 34 C131 8 189 8 190 34 L192 40 L128 40 Z" />
      <path className="g-fill" d="M102 42 C128 32 192 32 218 42 C194 54 126 54 102 42 Z" />
      <path className="g-line" d="M130 34 C148 29 172 29 190 34" />
    </>
  ),
  sunglasses: (
    <>
      <path className="g-fill" d="M24 36 L56 36 C57 54 50 60 41 60 C31 60 24 54 24 36 Z" />
      <path className="g-fill" d="M66 36 L98 36 C98 54 91 60 82 60 C72 60 65 54 66 36 Z" />
      <path className="g-line g-strap" d="M56 40 C59 36 63 36 66 40" />
    </>
  ),
};
