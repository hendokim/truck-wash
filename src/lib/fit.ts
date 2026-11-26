// 내 차가 세차장에 들어갈 수 있는지 판단해요. 규칙: docs/data-schema.md 5번
import { TON_CLASSES, type Fit, type MyTruck, type TonClass, type Wash } from '@/types/wash';

const rank = (t: TonClass) => TON_CLASSES.indexOf(t);

export function checkFit(wash: Pick<Wash, 'max_ton_class' | 'body_types_allowed'>, truck: MyTruck): Fit {
  // 받는 톤급보다 내 차가 크면 안 돼요.
  if (wash.max_ton_class && rank(truck.tonClass) > rank(wash.max_ton_class)) return 'no';
  // 가능한 적재함 목록이 있는데 내 적재함이 없으면 안 돼요.
  if (wash.body_types_allowed.length > 0 && !wash.body_types_allowed.includes(truck.bodyType)) return 'no';
  // 받는 톤급을 모르면 "모름"
  if (!wash.max_ton_class) return 'unknown';
  return 'ok';
}
