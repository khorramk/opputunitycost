import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type PayUnit = 'hourly' | 'monthly' | 'yearly'

export interface TimelineRow {
  month: number
  year: number
  lowJobTotal: number
  waitHighJobTotal: number
  switchLaterTotal: number
  bestChoice: 'Lower Job Now' | 'Wait for Higher Job' | 'Take Lower & Switch'
  bestAmount: number
}

export const useSimulatorStore = defineStore('simulator', () => {
  // 1. Everyday baseline
  const savings = ref<number>(5000)
  const monthlyLivingCost = ref<number>(1500)
  const hoursPerMonth = ref<number>(160)
  const horizonYears = ref<number>(5)

  // 2. Lower job (start right away)
  const lowerPayUnit = ref<PayUnit>('monthly')
  const lowerPayInput = ref<number>(2400)

  // 3. Higher job (wait without working)
  const waitMonths = ref<number>(4)
  const higherPayUnit = ref<PayUnit>('monthly')
  const higherPayInput = ref<number>(4200)
  const extraSearchCostPerMonth = ref<number>(100)

  // 4. "What Can Be Done" option: Take lower job now & keep looking on the side
  const includeSwitchOption = ref<boolean>(true)
  const sideSearchMonths = ref<number>(7) // usually takes a bit longer when working full-time

  function toMonthly(amount: number, unit: PayUnit): number {
    const safeAmount = Number.isFinite(amount) ? Math.max(0, amount) : 0
    if (unit === 'hourly') return safeAmount * Math.max(1, hoursPerMonth.value)
    if (unit === 'yearly') return safeAmount / 12
    return safeAmount
  }

  const lowerMonthlyPay = computed(() => toMonthly(lowerPayInput.value, lowerPayUnit.value))
  const higherMonthlyPay = computed(() => toMonthly(higherPayInput.value, higherPayUnit.value))

  const result = computed(() => {
    const totalMonths = Math.max(12, Math.min(120, Math.round(horizonYears.value * 12)))
    const wait = Math.max(0, Math.min(totalMonths - 1, Math.round(waitMonths.value)))
    const sideWait = Math.max(1, Math.min(totalMonths - 1, Math.round(sideSearchMonths.value)))

    let lowTotal = savings.value
    let waitHighTotal = savings.value
    let switchTotal = savings.value

    let catchUpMonthWait: number | null = null
    let savingsRunOutMonth: number | null = null

    const months: TimelineRow[] = []
    const years: TimelineRow[] = []

    for (let m = 1; m <= totalMonths; m++) {
      // Option 1: Take lower job and stay there
      lowTotal += lowerMonthlyPay.value - monthlyLivingCost.value

      // Option 2: Wait for higher job (no salary during wait months)
      if (m <= wait) {
        waitHighTotal += -monthlyLivingCost.value - Math.max(0, extraSearchCostPerMonth.value)
      } else {
        waitHighTotal += higherMonthlyPay.value - monthlyLivingCost.value
      }

      if (savingsRunOutMonth === null && waitHighTotal < 0) {
        savingsRunOutMonth = m
      }
      if (catchUpMonthWait === null && wait > 0 && waitHighTotal > lowTotal) {
        catchUpMonthWait = m
      }

      // Option 3: Take lower job now, keep searching on the side, switch at month sideWait + 1
      if (m <= sideWait) {
        switchTotal += lowerMonthlyPay.value - monthlyLivingCost.value - Math.max(0, extraSearchCostPerMonth.value)
      } else {
        switchTotal += higherMonthlyPay.value - monthlyLivingCost.value
      }

      const candidates: { name: TimelineRow['bestChoice']; value: number }[] = [
        { name: 'Lower Job Now', value: lowTotal },
        { name: 'Wait for Higher Job', value: waitHighTotal }
      ]
      if (includeSwitchOption.value) {
        candidates.push({ name: 'Take Lower & Switch', value: switchTotal })
      }
      candidates.sort((a, b) => b.value - a.value)

      const row: TimelineRow = {
        month: m,
        year: Math.ceil(m / 12),
        lowJobTotal: Math.round(lowTotal),
        waitHighJobTotal: Math.round(waitHighTotal),
        switchLaterTotal: Math.round(switchTotal),
        bestChoice: candidates[0].name,
        bestAmount: Math.round(candidates[0].value)
      }

      months.push(row)
      if (m % 12 === 0) {
        years.push(row)
      }
    }

    const finalRow = months[months.length - 1]
    const runnerUpDiff = (() => {
      if (!finalRow) return 0
      const vals = [finalRow.lowJobTotal, finalRow.waitHighJobTotal]
      if (includeSwitchOption.value) vals.push(finalRow.switchLaterTotal)
      vals.sort((a, b) => b - a)
      return vals[0] - (vals[1] ?? vals[0])
    })()

    const headline = finalRow
      ? `Best long-run move (${horizonYears.value} yrs): ${finalRow.bestChoice} — leaves you ${formatCurrency(runnerUpDiff)} ahead of the next-best option.`
      : ''

    const tips: string[] = []
    if (savingsRunOutMonth !== null) {
      tips.push(
        `Warning: Waiting ${wait} months without a job drains your ${formatCurrency(savings.value)} savings by Month ${savingsRunOutMonth}. Taking the lower job while searching avoids going negative.`
      )
    }
    if (includeSwitchOption.value && finalRow && finalRow.bestChoice === 'Take Lower & Switch') {
      tips.push(
        `Taking the lower job now and switching in Month ${sideWait + 1} gives you steady paychecks during the search and beats waiting unemployed by ${formatCurrency(finalRow.switchLaterTotal - finalRow.waitHighJobTotal)}.`
      )
    } else if (catchUpMonthWait !== null) {
      tips.push(
        `If you wait ${wait} months, the higher salary pays back the lost time by Month ${catchUpMonthWait} (Year ${Math.ceil(catchUpMonthWait / 12)}).`
      )
    }

    return {
      months,
      years,
      finalRow,
      runnerUpDiff,
      headline,
      tips
    }
  })

  function formatCurrency(value: number): string {
    const sign = value < 0 ? '-' : ''
    return `${sign}$${Math.abs(Math.round(value)).toLocaleString()}`
  }

  return {
    savings,
    monthlyLivingCost,
    hoursPerMonth,
    horizonYears,
    lowerPayUnit,
    lowerPayInput,
    waitMonths,
    higherPayUnit,
    higherPayInput,
    extraSearchCostPerMonth,
    includeSwitchOption,
    sideSearchMonths,
    lowerMonthlyPay,
    higherMonthlyPay,
    result,
    formatCurrency
  }
})