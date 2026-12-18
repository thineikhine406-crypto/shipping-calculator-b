export type ShippingJudgment = '무료배송' | '추가 구매 안내' | '배송비 부과';

export interface CalculationInputStrings {
  originalPrice: string;
  discountAmount: string;
  freeShippingThreshold: string;
}

export interface CalculationSuccess {
  status: 'success';
  originalPrice: number;
  discountAmount: number;
  freeShippingThreshold: number;
  paymentAmount: number;
  judgment: ShippingJudgment;
  shortfallAmount: number | null;
  shortfallMessage: string | null;
}

export interface CalculationError {
  status: 'error';
  message: '값을 확인해 주세요';
  reason: string;
}

export type CalculationResult = CalculationSuccess | CalculationError;

function parseAmount(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return null;
  }
  return parsed;
}

export function formatWon(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`;
}

export function calculateShippingAndPayment(
  inputs: CalculationInputStrings
): CalculationResult {
  const originalPrice = parseAmount(inputs.originalPrice);
  const discountAmount = parseAmount(inputs.discountAmount);
  const freeShippingThreshold = parseAmount(inputs.freeShippingThreshold);

  if (
    originalPrice === null ||
    discountAmount === null ||
    freeShippingThreshold === null
  ) {
    return {
      status: 'error',
      message: '값을 확인해 주세요',
      reason: '상품 정가, 할인 금액, 무료배송 기준을 모두 입력해 주세요.',
    };
  }

  if (
    originalPrice < 0 ||
    discountAmount < 0 ||
    freeShippingThreshold < 0
  ) {
    return {
      status: 'error',
      message: '값을 확인해 주세요',
      reason: '입력 금액은 0원 이상이어야 합니다.',
    };
  }

  if (discountAmount > originalPrice) {
    return {
      status: 'error',
      message: '값을 확인해 주세요',
      reason: '할인 금액은 상품 정가보다 클 수 없습니다.',
    };
  }

  const paymentAmount = originalPrice - discountAmount;

  let judgment: ShippingJudgment;
  if (paymentAmount >= freeShippingThreshold) {
    judgment = '무료배송';
  } else if (paymentAmount >= freeShippingThreshold - 5000) {
    judgment = '추가 구매 안내';
  } else {
    judgment = '배송비 부과';
  }

  const isFreeShipping = judgment === '무료배송';
  const shortfallAmount = isFreeShipping
    ? null
    : freeShippingThreshold - paymentAmount;
  const shortfallMessage =
    shortfallAmount !== null
      ? `${shortfallAmount.toLocaleString('ko-KR')}원 더 구매하면 무료배송`
      : null;

  return {
    status: 'success',
    originalPrice,
    discountAmount,
    freeShippingThreshold,
    paymentAmount,
    judgment,
    shortfallAmount,
    shortfallMessage,
  };
}
