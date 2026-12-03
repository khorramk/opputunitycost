<script setup lang="ts">
import { ref } from 'vue'
import { useSimulatorStore, type PayUnit } from '@renderer/stores/simulatorStore'

const store = useSimulatorStore()
const viewMode = ref<'yearly' | 'monthly'>('yearly')

const unitOptions: { label: string; value: PayUnit }[] = [
  { label: 'Per Hour', value: 'hourly' },
  { label: 'Per Month', value: 'monthly' },
  { label: 'Per Year', value: 'yearly' }
]
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
    <header class="mb-6">
      <h1 class="text-2xl font-bold">Should I Take a Job Now or Wait for a Higher-Paying One?</h1>
      <p class="text-sm text-slate-400 mt-1">
        Compare starting lower pay now, waiting for higher pay, or taking the lower job while searching on the side.
      </p>
    </header>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <!-- Left: Plain-English Inputs -->
      <aside class="lg:col-span-5 space-y-4">
        <!-- 1. Savings & Bills -->
        <div class="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-3">
          <h2 class="text-sm font-semibold uppercase tracking-wide text-slate-300">
            1. Your Savings &amp; Monthly Bills
          </h2>
          <div class="grid grid-cols-2 gap-3">
            <label class="block text-xs text-slate-400">
              Your Current Savings ($)
              <input
                v-model.number="store.savings"
                type="number"
                step="500"
                class="mt-1 w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white"
              />
            </label>
            <label class="block text-xs text-slate-400">
              Monthly Living Cost ($)
              <input
                v-model.number="store.monthlyLivingCost"
                type="number"
                step="100"
                class="mt-1 w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white"
              />
            </label>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <label class="block text-xs text-slate-400">
              Work Hours / Month
              <input
                v-model.number="store.hoursPerMonth"
                type="number"
                step="10"
                class="mt-1 w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white"
              />
            </label>
            <label class="block text-xs text-slate-400">
              Years to Compare
              <select
                v-model.number="store.horizonYears"
                class="mt-1 w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white"
              >
                <option :value="1">1 Year</option>
                <option :value="2">2 Years</option>
                <option :value="3">3 Years</option>
                <option :value="5">5 Years</option>
                <option :value="10">10 Years</option>
              </select>
            </label>
          </div>
        </div>

        <!-- 2. Lower Job Now -->
        <div class="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-sm font-semibold uppercase tracking-wide text-sky-400">
              2. Lower Job (Start Now)
            </h2>
            <div class="inline-flex rounded-lg bg-slate-800 p-0.5 text-xs">
              <button
                v-for="u in unitOptions"
                :key="u.value"
                type="button"
                class="px-2.5 py-1 rounded-md cursor-pointer transition"
                :class="store.lowerPayUnit === u.value ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'"
                @click="store.lowerPayUnit = u.value"
              >
                {{ u.label }}
              </button>
            </div>
          </div>

          <label class="block text-xs text-slate-400">
            Lower Job Pay ({{ unitOptions.find((x) => x.value === store.lowerPayUnit)?.label }})
            <input
              v-model.number="store.lowerPayInput"
              type="number"
              step="1"
              class="mt-1 w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white"
            />
          </label>
          <p class="text-xs text-slate-400">
            = <strong class="text-slate-200">{{ store.formatCurrency(store.lowerMonthlyPay) }}</strong> / month
            ({{ store.formatCurrency(store.lowerMonthlyPay * 12) }} / year)
          </p>
        </div>

        <!-- 3. Wait for Higher Job -->
        <div class="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-sm font-semibold uppercase tracking-wide text-emerald-400">
              3. Higher Job (After Waiting)
            </h2>
            <div class="inline-flex rounded-lg bg-slate-800 p-0.5 text-xs">
              <button
                v-for="u in unitOptions"
                :key="u.value"
                type="button"
                class="px-2.5 py-1 rounded-md cursor-pointer transition"
                :class="store.higherPayUnit === u.value ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'"
                @click="store.higherPayUnit = u.value"
              >
                {{ u.label }}
              </button>
            </div>
          </div>

          <label class="block text-xs text-slate-400">
            Months Spent Waiting Without Work:
            <span class="text-white font-semibold ml-1">{{ store.waitMonths }} months</span>
            <input v-model.number="store.waitMonths" type="range" min="0" max="24" class="w-full mt-1.5" />
          </label>

          <div class="grid grid-cols-2 gap-3">
            <label class="block text-xs text-slate-400">
              Higher Job Pay ({{ unitOptions.find((x) => x.value === store.higherPayUnit)?.label }})
              <input
                v-model.number="store.higherPayInput"
                type="number"
                step="1"
                class="mt-1 w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white"
              />
            </label>
            <label class="block text-xs text-slate-400">
              Extra Search Cost / Mo ($)
              <input
                v-model.number="store.extraSearchCostPerMonth"
                type="number"
                step="25"
                class="mt-1 w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white"
              />
            </label>
          </div>

          <p class="text-xs text-slate-400">
            = <strong class="text-slate-200">{{ store.formatCurrency(store.higherMonthlyPay) }}</strong> / month
            ({{ store.formatCurrency(store.higherMonthlyPay * 12) }} / year)
          </p>
        </div>

        <!-- 4. Middle-Ground Option -->
        <div class="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-sm font-semibold uppercase tracking-wide text-amber-400">
              4. Take Lower Job &amp; Switch Later
            </h2>
            <label class="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
              <input v-model="store.includeSwitchOption" type="checkbox" class="rounded" />
              Compare this
            </label>
          </div>

          <template v-if="store.includeSwitchOption">
            <label class="block text-xs text-slate-400">
              Months to Land Higher Job While Working:
              <span class="text-white font-semibold ml-1">{{ store.sideSearchMonths }} months</span>
              <input v-model.number="store.sideSearchMonths" type="range" min="1" max="36" class="w-full mt-1.5" />
            </label>
            <p class="text-xs text-slate-400">
              You earn the lower pay right away instead of draining savings, then move to the higher pay in Month
              {{ store.sideSearchMonths + 1 }}.
            </p>
          </template>
        </div>
      </aside>

      <!-- Right: Verdict, Action Tips & Yearly/Monthly Table -->
      <main class="lg:col-span-7 space-y-4">
        <div class="rounded-xl bg-slate-900 border border-slate-800 p-5 space-y-2.5">
          <div class="text-xs uppercase tracking-wider text-slate-400">What Is Better in the Long Run?</div>
          <h2 class="text-xl font-bold text-white">{{ store.result.headline }}</h2>

          <ul v-if="store.result.tips.length" class="space-y-1.5 pt-1">
            <li
              v-for="(tip, idx) in store.result.tips"
              :key="idx"
              class="text-sm rounded-lg bg-slate-800/80 border border-slate-700/70 px-3 py-2 text-slate-200"
            >
              {{ tip }}
            </li>
          </ul>
        </div>

        <div class="rounded-xl bg-slate-900 border border-slate-800 p-4">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-semibold text-slate-100">
              {{ viewMode === 'yearly' ? 'Year-by-Year Savings Balance' : 'Month-by-Month Savings Balance' }}
            </h3>
            <div class="inline-flex rounded-lg bg-slate-800 p-0.5 text-xs">
              <button
                type="button"
                class="px-3 py-1 rounded-md cursor-pointer"
                :class="viewMode === 'yearly' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'"
                @click="viewMode = 'yearly'"
              >
                Yearly
              </button>
              <button
                type="button"
                class="px-3 py-1 rounded-md cursor-pointer"
                :class="viewMode === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'"
                @click="viewMode = 'monthly'"
              >
                Monthly
              </button>
            </div>
          </div>

          <div class="overflow-x-auto max-h-[460px] overflow-y-auto">
            <table class="w-full text-left border-collapse text-sm">
              <thead class="sticky top-0 bg-slate-900 text-xs uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th class="py-2 pr-3">{{ viewMode === 'yearly' ? 'Year' : 'Month' }}</th>
                  <th class="py-2 px-3 text-sky-400">Lower Job Now</th>
                  <th class="py-2 px-3 text-emerald-400">Wait for Higher</th>
                  <th v-if="store.includeSwitchOption" class="py-2 px-3 text-amber-400">Lower &amp; Switch</th>
                  <th class="py-2 pl-3 text-right">Best Option</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/70">
                <tr
                  v-for="row in viewMode === 'yearly' ? store.result.years : store.result.months"
                  :key="row.month"
                >
                  <td class="py-2.5 pr-3 font-medium">
                    <template v-if="viewMode === 'yearly'">Year {{ row.year }}</template>
                    <template v-else>
                      Month {{ row.month }} <span class="text-xs text-slate-500">(Yr {{ row.year }})</span>
                    </template>
                  </td>
                  <td class="py-2.5 px-3 text-sky-300">{{ store.formatCurrency(row.lowJobTotal) }}</td>
                  <td
                    class="py-2.5 px-3"
                    :class="row.waitHighJobTotal < 0 ? 'text-rose-400 font-semibold' : 'text-emerald-300'"
                  >
                    {{ store.formatCurrency(row.waitHighJobTotal) }}
                  </td>
                  <td v-if="store.includeSwitchOption" class="py-2.5 px-3 text-amber-300">
                    {{ store.formatCurrency(row.switchLaterTotal) }}
                  </td>
                  <td class="py-2.5 pl-3 text-right">
                    <span
                      class="px-2 py-0.5 rounded text-xs font-medium"
                      :class="
                        row.bestChoice === 'Take Lower & Switch'
                          ? 'bg-amber-950 text-amber-300'
                          : row.bestChoice === 'Wait for Higher Job'
                            ? 'bg-emerald-950 text-emerald-300'
                            : 'bg-sky-950 text-sky-300'
                      "
                    >
                      {{ row.bestChoice }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>