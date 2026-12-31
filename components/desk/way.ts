/**
 * Where the road runs, and what stands beside it.
 *
 * Everything is measured in strokes (`--t`), from the top left corner of the
 * stretch. There are two layouts: `desk`, 27.6 strokes wide, and `phone`, 14.45.
 * Between two straights stands one row of works, on a phone one work. A name
 * hangs above its own toy, so the road never runs between the two.
 *
 * The toys are the same size in both layouts; only the road between them differs.
 * Some toys are a piece of the road themselves (the ring, the week, the arch), so
 * their position has to meet the ends of the paths below. They are drawn here,
 * and the toy only adds what moves.
 */

import {
  archAt,
  DESK_PIECE,
  markings,
  PHONE_FIRST,
  PHONE_LANES,
  PHONE_TOP,
  PHONE_WAY,
  ringAt,
  type Road,
  road,
  type Stretch,
  weekAt,
} from "@/lib/toys/road";

type At = readonly [x: number, y: number];
export interface Spot {
  /** Top left corner of the toy. */
  toy: At;
  /** Bottom left corner of the name, which grows upwards from there. */
  plate: At;
}
export interface Stop {
  slug: string;
  toy: string;
  /** What stands under the name, where the toy asks for other words than the list of works. */
  words?: string;
  desk: Spot;
  phone: Spot;
}

/**
 * Height of each straight, by the row of works that stands on it. On a phone there is room
 * for a second line under a name.
 */
const DESK = { a: 11.5, b: 22.2, c: 35.9, d: 46.5, end: 62.9 };
const PHONE = {
  a: 11.4,
  b: 20.2,
  c: 28.3,
  d: 39.8,
  week: 55.2,
  e: 69.3,
  f: 81.2,
  g: 92.7,
  end: 126.3,
};
/** The left edge of whatever stands on a straight. */
const LEFT = 3.2;
const LEFT_PHONE = 2.45;

/**
 * The works after the first five, along the road: a row that the road takes from
 * right to left is listed from right to left.
 */
export const STOPS: Stop[] = [
  {
    slug: "fmb-monitoring",
    toy: "shift",
    words: "Are the machines working?",
    desk: { toy: [17.7, DESK.a - 8.5], plate: [17.9, DESK.a - 8.9] },
    phone: { toy: [2.7, PHONE.a - 8.5], plate: [LEFT_PHONE, PHONE.a - 9] },
  },
  {
    slug: "vengeance-strength",
    toy: "barbell",
    desk: { toy: [LEFT, DESK.a - 5.1], plate: [LEFT, DESK.a - 5.6] },
    phone: { toy: [LEFT_PHONE, PHONE.b - 3.95], plate: [LEFT_PHONE, PHONE.b - 4.5] },
  },
  {
    slug: "spbe-maturity-thesis",
    toy: "thesis",
    words: "How well do assessors agree?",
    desk: { toy: [LEFT, DESK.b - 4.8], plate: [LEFT, DESK.b - 5.3] },
    phone: { toy: [LEFT_PHONE, PHONE.c - 3.7], plate: [LEFT_PHONE, PHONE.c - 4.2] },
  },
  {
    slug: "juragan-properti-xai",
    toy: "drivers",
    desk: { toy: [18.2, DESK.b - 7.2], plate: [18.2, DESK.b - 7.65] },
    phone: { toy: [LEFT_PHONE, PHONE.d - 7.1], plate: [LEFT_PHONE, PHONE.d - 7.6] },
  },
  {
    slug: "asisten-akademik-next-gen",
    toy: "week",
    desk: { toy: [17.7, DESK.c - 10.2], plate: [17.7, DESK.c - 10.65] },
    phone: { toy: [5, PHONE.week - 10.2], plate: [LEFT_PHONE, PHONE.week - 10.7] },
  },
  {
    slug: "in-jabar-auditor",
    toy: "report",
    desk: { toy: [LEFT, DESK.c - 8.9], plate: [LEFT, DESK.c - 9.35] },
    phone: { toy: [LEFT_PHONE, PHONE.e - 8.9], plate: [LEFT_PHONE, PHONE.e - 9.4] },
  },
  {
    slug: "elephant-robot-krai",
    toy: "rings",
    desk: { toy: [3, DESK.d - 8.1], plate: [LEFT, DESK.d - 6.2] },
    phone: { toy: [2.6, PHONE.f - 8.1], plate: [LEFT_PHONE, PHONE.f - 8] },
  },
  {
    slug: "paragon-planner",
    toy: "degrees",
    desk: { toy: [13.6, DESK.d - 6.85], plate: [14.3, DESK.d - 7.6] },
    phone: { toy: [2.47, PHONE.g - 6.85], plate: [LEFT_PHONE, PHONE.g - 7.6] },
  },
];

/** The first five on a phone. On a desk they are placed by the edges of the screen, in `desk.css`. */
const L = PHONE_LANES;
export const FIRST_ON_PHONE: Record<string, Spot> = {
  road: { toy: [0, PHONE_TOP], plate: [LEFT_PHONE, PHONE_TOP - 0.65] },
  cards: { toy: [2.85, L.cards - 6.75], plate: [LEFT_PHONE, L.cards - 7.4] },
  scale: { toy: [2.3, L.scale - 3.6], plate: [LEFT_PHONE, L.scale - 4.25] },
  coins: { toy: [LEFT_PHONE, L.coins - 8.6], plate: [LEFT_PHONE, L.coins - 9.2] },
  arm: { toy: [-6.15, L.arm - 13.5], plate: [LEFT_PHONE, L.arm - 6.8] },
};

/** The toys that are part of the road, in the line of the layout. */
const pieces = (layout: "desk" | "phone", top = 0) =>
  (
    [
      ["shift", ringAt],
      ["week", weekAt],
      ["degrees", archAt],
    ] as const
  ).map(([toy, piece]) => {
    const [x, y] = STOPS.find((s) => s.toy === toy)![layout].toy;
    return piece([x, top + y]);
  });

/** Distances along a road, up to where it reaches `x` or `y` on a straight of its own. */
const upTo = (r: Road, stretches: number, rest: number) =>
  road(r.from, r.stretches.slice(0, stretches)).length + rest;

/** Height of the ground of the first screen, which lies just above this stretch. */
const GROUND = -0.6;
/**
 * That ground is Ritase's last straight, going on to the edge of the screen. It
 * starts a hair before the end of the toy, and its markings do not.
 */
const onwards = (hair = 0) => road({ ...DESK_PIECE.at(DESK_PIECE.length - hair), y: GROUND }, [60]);
export const ground = { d: onwards(0.02).d, marks: onwards().d, end: onwards().at(60) };

/** A wide bend and a narrow one: from a straight down, and from the way down to a straight. */
const D = 2;
const P = 1.5;
/** Half of what the ring of the heavy equipment covers of a straight that touches it. */
const RING = 2.07;

/** The branch off the first screen's road, down the right side of the ring. */
const branch = road({ x: 24.2, y: GROUND, angle: 0 }, [[D, 90], DESK.a - 5.4]);
/** Its other side, for whoever comes from the right. */
const merge = road({ x: 28.2, y: GROUND, angle: 180 }, [[D, -90]]);
const acrossDesk = [
  ...[19.25, [D, -90], DESK.b - DESK.a - 2 * D, [D, -90]],
  ...[21.25, [D, 90], DESK.c - 10.2 - DESK.b - D],
] as Stretch[];
/** Out of the ring, past the barbell, back across, and down into Friday. */
const down = road({ x: 22.2, y: DESK.a, angle: 180 }, acrossDesk);
/** Out of Monday, back to the left, and across to the arch. */
const back = road({ x: 18.2, y: DESK.c - D - 0.1, angle: 90 }, [
  ...[0.1, [D, 90], 13.25, [D, -90], DESK.d - DESK.c - 2 * D, [D, -90], 10.67],
] as Stretch[]);
/** The way to the end. */
const toDeskEnd = [...[1.12, [D, 90], DESK.end - DESK.d - 2 * D, [D, 90], 22.75]] as Stretch[];
const last = road({ x: 23.08, y: DESK.d, angle: 0 }, toDeskEnd);

/** Friday down, Thursday up, and so on to Monday. And over the arch. */
const throughWeek = [
  ...[9.2, [1, 180], 7.7, [1, -180], 7.7, [1, 180], 7.7, [1, -180]],
] as Stretch[];
const overArch = [[1.2, -90], 1.6, [3.55, 180], 1.6, [1.2, -90]] as Stretch[];
/** How far before the end of the road a truck parks. */
const PARKED = 0.75;

/** What a truck needs to follow a road. Only this much can go from the server to the browser. */
const route = ({ from, stretches }: Road) => ({ from, stretches });

export const deskRoad = {
  d: [...[branch, merge, down, back, last].map((r) => r.d), ...pieces("desk")].join(""),
  marks: [
    markings(branch, [
      [0, upTo(branch, 1, 0)],
      [upTo(branch, 1, 4.1), branch.length],
    ]),
    // Nothing is painted under the scale of the thesis.
    markings(down, [
      [0, RING],
      [upTo(down, 4, 0.3), upTo(down, 4, 13.9)],
    ]),
    markings(back),
    markings(last),
  ].join(""),
  end: last.at(last.length),
  route: route(
    road({ x: 26.2, y: GROUND + D, angle: 90 }, [
      ...[DESK.a - 5.4, [4, 90] as const, ...acrossDesk, ...throughWeek],
      ...[6.7, [D, 90] as const, 13.25, [D, -90] as const, DESK.d - DESK.c - 2 * D],
      ...[[D, -90] as const, 10.65, ...overArch, 1.1, ...toDeskEnd.slice(1, -1), 22.75 - PARKED],
    ]),
  ),
};
export const deskHeight = DESK.end + 3.3;
export const deskList: At = [0.95, DESK.d + 1.7];
export const deskEnd: At = [0.95, DESK.end];

const across = 9.55;
const side = (from: number, to: number) => to - from - 2 * P;
const below = (y: number) => PHONE_FIRST + y;
/** From the end of the first five works to the timetable. */
const intoFriday = [
  ...[PHONE.a - P, [P, 90], across, [P, -90], side(PHONE.a, PHONE.b), [P, -90], across, [P, 90]],
  ...[side(PHONE.b, PHONE.c), [P, 90], across, [P, -90], side(PHONE.c, PHONE.d), [P, -90]],
  ...[across, [P, 90], PHONE.week - 10.2 - PHONE.d - P],
] as Stretch[];
/** One piece from Ritase's first straight on, so its markings never break. */
const toFriday = road(PHONE_WAY.from, [...PHONE_WAY.stretches, ...intoFriday]);
const intoArch = [
  ...[[P, 90], 1.55, [P, -90], side(PHONE.week, PHONE.e), [P, -90], across],
  ...[[P, 90], side(PHONE.e, PHONE.f), [P, 90], across, [P, -90], side(PHONE.f, PHONE.g)],
  ...[[P, -90], 0.05],
] as Stretch[];
const toArch = road({ x: 5.5, y: below(PHONE.week - P - 0.7), angle: 90 }, [0.7, ...intoArch]);
const toPhoneEnd = [...[0.05, [P, 90], side(PHONE.g, PHONE.end), [P, 90], 10.45]] as Stretch[];
const toEnd = road({ x: 11.95, y: below(PHONE.g), angle: 0 }, toPhoneEnd);
const first = PHONE_WAY.stretches.length;

export const phoneRoad = {
  d: [...[toFriday, toArch, toEnd].map((r) => r.d), ...pieces("phone", PHONE_FIRST)].join(""),
  marks: [
    markings(toFriday, [
      [upTo(toFriday, first + 2, 4.8 - RING), upTo(toFriday, first + 2, 4.8 + RING)],
      [upTo(toFriday, first + 10, 0), upTo(toFriday, first + 11, 0)],
    ]),
    markings(toArch),
    markings(toEnd),
  ].join(""),
  end: toEnd.at(toEnd.length),
  route: route(
    road({ x: 13.5, y: PHONE_FIRST, angle: 90 }, [
      ...[...intoFriday, ...throughWeek, 7.2, ...intoArch.slice(0, -1), 0.02, ...overArch],
      ...[0.03, ...toPhoneEnd.slice(1, -1), 10.45 - PARKED],
    ]),
  ),
};
export const phoneHeight = PHONE.end + 11.6;
/** The road is on the other side here, so these begin where it ends. */
export const phoneList: At = [1.15, PHONE.g + 1.9];
export const phoneEnd: At = [1.15, PHONE.end];
