# Loan EMI Calculator

A mobile-first loan EMI calculator built with React 18, TypeScript and Vite.

Enter a loan amount, interest rate and tenure (in years or months) and it shows the monthly EMI, total interest, total payment and a principal vs interest breakdown. Everything updates as you type or drag a slider.

## Running it

```bash
npm install
npm run dev        # http://localhost:5173
```

| Script               | What it does                       |
| -------------------- | ---------------------------------- |
| `npm run dev`        | Start the dev server               |
| `npm test`           | Run the unit tests once            |
| `npm run test:watch` | Run the tests in watch mode        |
| `npm run build`      | Type-check and build to `dist/`    |
| `npm run preview`    | Serve the production build locally |

**CodeSandbox:** import the GitHub repo (Create → Import repository). It's a standard Vite project, so it picks up `npm run dev` on its own. The Vite config already allows the CodeSandbox preview domains.

## Project structure

```
src/
├── types/emi.ts               # shared types
├── utils/
│   ├── emiCalculator.ts       # EMI maths, tenure conversion, INR formatting
│   ├── validation.ts          # field limits, input sanitising, validation
│   ├── emiCalculator.test.ts
│   └── validation.test.ts
├── hooks/
│   ├── useEmiCalculator.ts    # form state, unit toggle, memoised result
│   └── useInView.ts           # drives the sticky EMI bar on mobile
└── components/
    ├── EmiCalculator.tsx      # page layout, wires the hook to the UI
    ├── EmiSummaryCard.tsx     # EMI + totals
    ├── BreakdownBar.tsx       # SVG principal/interest bar
    ├── InputControl.tsx       # text input + synced range slider
    └── UnitToggle.tsx         # Years / Months switch
```

## Design decisions

**The logic is kept separate from the UI.** `utils/` is plain TypeScript with no React imports. The calculation and validation can be reused as they are in a React Native app or on a backend, and they're tested without rendering anything. The hook is the only place where state lives, and the components only render what the hook gives them.

**Inputs are stored as strings.** The form state holds what the user actually typed, so a field can be empty or read `10.` while they type. The text is only turned into numbers once validation passes. That avoids `NaN`, and avoids the field jumping back to `0` when it's cleared.

**`type="text"` + `inputMode`, not `type="number"`.** Number inputs accept `e`, `+` and `-`, and behave differently across browsers. A text input with `inputMode="numeric"` or `"decimal"` still opens the number keypad on phones, and the sanitiser decides exactly which characters are allowed.

**Tenure conversion keeps the duration.** Switching 5 years to Months shows 60. Switching 18 months to Years shows 1.5. Years accept up to two decimals, so every month value from 1 to 360 converts back exactly (this is covered by a test).

**No chart library.** The breakdown is two SVG rects, about 40 lines, with nothing extra to download.

## Edge cases handled

- **0% interest:** the standard formula divides by zero here, so the EMI is simply `P / n` and the interest is 0. A 0% rate is allowed in the UI because no-cost EMI offers are common.
- **Empty fields:** the calculation pauses, the summary shows placeholders, and the field shows an inline message. `NaN` is never shown.
- **Invalid characters:** `e`, `+`, `-`, letters and commas are stripped. That also cleans up pasted values like `₹5,00,000`.
- **Leading zeros:** `0500` becomes `500`, and `.5` becomes `0.5`.
- **Extra decimals:** the interest rate is limited to 2 decimal places. The loan amount and months are whole numbers only.
- **Out of range:** values below the minimum or above the maximum show a clear message, for example "Loan amount must be at least ₹10,000". The slider stays clamped.
- **Floating point:**
  - Intermediate values stay at full precision. Only the final results are rounded, to paise.
  - `(1 + r)^n - 1` uses `Math.expm1` / `Math.log1p`, which avoids losing precision for small rates.
  - Rounding uses a relative epsilon, so values like `1.005` round correctly.
- **Formatting:** amounts use the `en-IN` locale (`₹1,25,000`, `₹1,00,00,000`).

The input limits are:

| Field         | Range                  | Default   |
| ------------- | ---------------------- | --------- |
| Loan amount   | ₹10,000 – ₹1,00,00,000 | ₹5,00,000 |
| Interest rate | 0% – 36% p.a.          | 10.5%     |
| Tenure        | 1–30 years / 1–360 mo  | 5 years   |

## Mobile and accessibility

- On phones the layout is full-bleed, and on desktop it sits in a centred card. There's no horizontal scrolling between 360px and 430px wide.
- Inputs, sliders and toggle buttons are at least 44px tall and use `touch-action: manipulation`.
- Input text is 18px, so iOS Safari doesn't zoom in when a field is focused.
- When the EMI card scrolls out of view, a slim bar at the bottom keeps the monthly EMI visible.
- Numbers use `tabular-nums`, so they don't jitter while you drag a slider.
- Every input has a `<label>`. Errors are linked with `aria-invalid` / `aria-describedby`. Sliders have `aria-valuetext` (for example "₹5,00,000"). The EMI is shown in an `<output>` element.

## Tests

```bash
npm test
```

There are 44 Vitest tests across the two util files. They cover:

- Standard EMI values, checked against known results
- 0% interest
- A 1-month tenure
- Very small rates and the upper limits
- Invalid input to `calculateEmi`
- Tenure conversion, including a round trip for every value from 1 to 360 months
- INR formatting and rounding
- Input sanitising, and min/max validation for each field

## Possible next steps

- An amortisation schedule (month-by-month principal and interest)
- Showing the loan amount with commas inside the input itself
- Component tests with React Testing Library
