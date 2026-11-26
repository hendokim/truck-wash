// 세차장·톤급 데이터 모양. 기준 문서: docs/data-schema.md

/** 톤급 (작은 차 → 큰 차 순서) */
export const TON_CLASSES = ['t1', 't2_5', 't5', 't8_11', 't25', 'trailer'] as const;
export type TonClass = (typeof TON_CLASSES)[number];

export const TON_CLASS_LABEL: Record<TonClass, string> = {
  t1: '1톤',
  t2_5: '2.5~3.5톤',
  t5: '5톤',
  t8_11: '8~11톤',
  t25: '15~25톤',
  trailer: '트레일러',
};

/** 적재함 종류 */
export const BODY_TYPES = ['cargo', 'box', 'wing', 'dump', 'tank', 'other'] as const;
export type BodyType = (typeof BODY_TYPES)[number];

export const BODY_TYPE_LABEL: Record<BodyType, string> = {
  cargo: '카고',
  box: '탑차(내장·냉동)',
  wing: '윙바디',
  dump: '덤프',
  tank: '탱크로리',
  other: '기타',
};

/** 세차 방식 */
export type WashMethod = 'gate_auto' | 'self' | 'hand' | 'high_pressure';

/** 정보를 어떻게 확인했는지 */
export type Verification = 'visited' | 'phoned' | 'owner' | 'reported' | 'unverified';

/** 기사님 차 (처음 켤 때 등록) */
export type MyTruck = {
  tonClass: TonClass;
  bodyType: BodyType;
};

/** 세차장 한 곳 (DB washes 표와 같은 모양) */
export type Wash = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address: string | null;
  phone: string | null;
  kakao_place_id: string | null;
  kakao_place_url: string | null;
  max_ton_class: TonClass | null; // null = 모름
  entrance_height_m: number | null;
  entrance_width_m: number | null;
  body_types_allowed: BodyType[]; // 비어 있으면 모름
  wash_methods: WashMethod[];
  has_underbody: boolean | null;
  is_24h: boolean | null;
  verification: Verification;
  verified_at: string | null;
  is_partner: boolean;
};

/** 내 차가 들어갈 수 있는지 */
export type Fit = 'ok' | 'no' | 'unknown';
