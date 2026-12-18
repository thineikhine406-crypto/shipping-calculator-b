import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Package,
  RotateCcw,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import {
  calculateShippingAndPayment,
  formatWon,
  type CalculationInputStrings,
  type CalculationResult,
  type ShippingJudgment,
} from './utils/shippingCalculator';

const INITIAL_INPUTS: CalculationInputStrings = {
  originalPrice: '',
  discountAmount: '',
  freeShippingThreshold: '',
};

const QUICK_EXAMPLES: Array<{
  label: string;
  values: CalculationInputStrings;
}> = [
  {
    label: '무료배송 예시',
    values: {
      originalPrice: '45000',
      discountAmount: '5000',
      freeShippingThreshold: '30000',
    },
  },
  {
    label: '추가 구매 안내 예시',
    values: {
      originalPrice: '32000',
      discountAmount: '4000',
      freeShippingThreshold: '30000',
    },
  },
  {
    label: '배송비 부과 예시',
    values: {
      originalPrice: '20000',
      discountAmount: '3000',
      freeShippingThreshold: '30000',
    },
  },
];

function getJudgmentPresentation(judgment: ShippingJudgment) {
  switch (judgment) {
    case '무료배송':
      return {
        containerClass: 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
        labelClass: 'text-emerald-700',
        barClass: 'bg-emerald-600',
        icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />,
        description: '무료배송 기준 금액을 충족하여 배송비가 부과되지 않습니다.',
      };
    case '추가 구매 안내':
      return {
        containerClass: 'border-amber-200 bg-amber-50/70 text-amber-950',
        labelClass: 'text-amber-800',
        barClass: 'bg-amber-500',
        icon: <ShoppingBag className="h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />,
        description: '무료배송 기준까지 5,000원 이하로 남았습니다.',
      };
    case '배송비 부과':
      return {
        containerClass: 'border-rose-200 bg-rose-50/70 text-rose-950',
        labelClass: 'text-rose-700',
        barClass: 'bg-rose-600',
        icon: <Truck className="h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />,
        description: '무료배송 기준에 미달하여 배송비가 부과됩니다.',
      };
  }
}

export default function App() {
  const [inputs, setInputs] = useState<CalculationInputStrings>(INITIAL_INPUTS);
  const [result, setResult] = useState<CalculationResult | null>(null);

  const handleInputChange = (
    field: keyof CalculationInputStrings,
    value: string
  ) => {
    setInputs((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResult(calculateShippingAndPayment(inputs));
  };

  const handleReset = () => {
    setInputs(INITIAL_INPUTS);
    setResult(null);
  };

  const handleApplyExample = (values: CalculationInputStrings) => {
    setInputs(values);
    setResult(calculateShippingAndPayment(values));
  };

  const progressPercentage =
    result?.status === 'success'
      ? result.freeShippingThreshold === 0
        ? 100
        : Math.min(
            100,
            Math.max(
              0,
              Math.round(
                (result.paymentAmount / result.freeShippingThreshold) * 100
              )
            )
          )
      : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Header: Title on left, Creator on right end of the same line */}
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <h1 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-xl">
            무료배송·결제 금액 계산기 (B형)
          </h1>
          <span className="shrink-0 whitespace-nowrap text-sm font-medium text-slate-600">
            제작자: 내 한국어띤잇카인
          </span>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Input Form */}
          <section
            aria-labelledby="input-section-heading"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-6"
          >
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2
                  id="input-section-heading"
                  className="text-lg font-semibold text-slate-900"
                >
                  금액 입력
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  정가와 할인 금액, 무료배송 기준 금액을 입력하세요.
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                초기화
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="originalPrice"
                  className="mb-2 block text-sm font-medium text-slate-800"
                >
                  상품 정가
                </label>
                <div className="relative">
                  <input
                    id="originalPrice"
                    name="originalPrice"
                    type="number"
                    inputMode="numeric"
                    step="1"
                    placeholder="예: 35000"
                    value={inputs.originalPrice}
                    onChange={(e) =>
                      handleInputChange('originalPrice', e.target.value)
                    }
                    className="font-numeric block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-4 pr-10 text-base text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-slate-500">
                    원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="discountAmount"
                  className="mb-2 block text-sm font-medium text-slate-800"
                >
                  할인 금액
                </label>
                <div className="relative">
                  <input
                    id="discountAmount"
                    name="discountAmount"
                    type="number"
                    inputMode="numeric"
                    step="1"
                    placeholder="예: 5000"
                    value={inputs.discountAmount}
                    onChange={(e) =>
                      handleInputChange('discountAmount', e.target.value)
                    }
                    className="font-numeric block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-4 pr-10 text-base text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-slate-500">
                    원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="freeShippingThreshold"
                  className="mb-2 block text-sm font-medium text-slate-800"
                >
                  무료배송 기준
                </label>
                <div className="relative">
                  <input
                    id="freeShippingThreshold"
                    name="freeShippingThreshold"
                    type="number"
                    inputMode="numeric"
                    step="1"
                    placeholder="예: 30000"
                    value={inputs.freeShippingThreshold}
                    onChange={(e) =>
                      handleInputChange('freeShippingThreshold', e.target.value)
                    }
                    className="font-numeric block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-4 pr-10 text-base text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-slate-500">
                    원
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="min-h-[48px] w-full whitespace-nowrap rounded-lg bg-slate-900 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-slate-800 active:bg-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  계산하기
                </button>
              </div>
            </form>

            {/* Quick Interactive Example Presets */}
            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="mb-2.5 text-xs font-medium text-slate-500">
                빠른 예시 적용
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_EXAMPLES.map((example) => (
                  <button
                    key={example.label}
                    type="button"
                    onClick={() => handleApplyExample(example.values)}
                    className="min-h-[40px] whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                  >
                    {example.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Right Column: Result Display Area */}
          <section
            aria-labelledby="result-section-heading"
            aria-live="polite"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-6"
          >
            <div className="mb-6 border-b border-slate-100 pb-4">
              <h2
                id="result-section-heading"
                className="text-lg font-semibold text-slate-900"
              >
                계산 결과
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                결제 금액, 배송 판정 및 무료배송 부족분 안내가 표시됩니다.
              </p>
            </div>

            {result === null && (
              <div className="py-6">
                <div className="flex flex-col items-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-6 py-10 text-center">
                  <Package
                    className="mb-3 h-8 w-8 text-slate-400"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-medium text-slate-700">
                    왼쪽 입력칸에 금액을 입력하고 &lsquo;계산하기&rsquo; 버튼을 눌러주세요.
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    결제 금액과 무료배송 판정 결과를 즉시 확인할 수 있습니다.
                  </p>
                </div>

                <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-600">
                  <p className="font-semibold text-slate-700">판정 기준 안내</p>
                  <div className="flex items-center justify-between gap-4">
                    <span>무료배송</span>
                    <span className="font-numeric text-slate-500">
                      결제 금액 ≥ 무료배송 기준
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span>추가 구매 안내</span>
                    <span className="font-numeric text-slate-500">
                      기준 - 5,000원 ≤ 결제 금액 &lt; 기준
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span>배송비 부과</span>
                    <span className="font-numeric text-slate-500">
                      결제 금액 &lt; 기준 - 5,000원
                    </span>
                  </div>
                </div>
              </div>
            )}

            {result?.status === 'error' && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50/80 p-5"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-base font-semibold text-rose-800">
                      {result.message}
                    </p>
                    <p className="mt-1 text-sm text-rose-700">{result.reason}</p>
                  </div>
                </div>
              </div>
            )}

            {result?.status === 'success' && (() => {
              const presentation = getJudgmentPresentation(result.judgment);

              return (
                <div className="space-y-6">
                  {/* Primary Payment Amount */}
                  <div className="border-b border-slate-100 pb-5">
                    <p className="text-sm font-medium text-slate-500">
                      결제 금액
                    </p>
                    <p className="font-numeric mt-1.5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                      {formatWon(result.paymentAmount)}
                    </p>
                    <p className="font-numeric mt-2 text-xs text-slate-500">
                      상품 정가 {formatWon(result.originalPrice)} − 할인 금액{' '}
                      {formatWon(result.discountAmount)}
                    </p>
                  </div>

                  {/* Judgment Banner */}
                  <div
                    className={`rounded-lg border p-4 ${presentation.containerClass}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-medium text-slate-700">
                        판정
                      </span>
                      <div className="flex items-center gap-2">
                        {presentation.icon}
                        <span
                          className={`text-lg font-bold ${presentation.labelClass}`}
                        >
                          {result.judgment}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-slate-600">
                      {presentation.description}
                    </p>
                  </div>

                  {/* Shortfall Guidance (Rendered ONLY when NOT 무료배송) */}
                  {result.shortfallMessage !== null && (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-medium text-slate-500">
                        부족분 안내
                      </p>
                      <p className="font-numeric mt-1 text-base font-semibold text-slate-900">
                        {result.shortfallMessage}
                      </p>
                    </div>
                  )}

                  {/* Free Shipping Progress Gauge */}
                  <div className="space-y-2 border-t border-slate-100 pt-5">
                    <div className="flex items-center justify-between gap-4 text-xs">
                      <span className="font-medium text-slate-600">
                        무료배송 기준 달성률
                      </span>
                      <span className="font-numeric font-semibold text-slate-800">
                        {formatWon(result.paymentAmount)} /{' '}
                        {formatWon(result.freeShippingThreshold)} ({progressPercentage}
                        %)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full transition-all duration-200 ${presentation.barClass}`}
                        style={{ width: `${progressPercentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })()}
          </section>
        </div>
      </main>
    </div>
  );
}
