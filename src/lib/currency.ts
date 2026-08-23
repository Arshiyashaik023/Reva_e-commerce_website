/**
 * Centralized currency conversion and formatting utility
 */

/**
 * Converts an amount from a source currency to a target currency using TRY-based exchange rates.
 * @param amount The amount to convert.
 * @param from The source currency code (e.g. "USD").
 * @param to The target currency code (e.g. "EUR").
 * @param rates A map of currency codes to their rates against TRY (e.g., {"USD": 0.029, "EUR": 0.027}).
 *              Must include rate for TRY itself (which is 1.0) or fallback to 1.0.
 */
export function convertCurrency(
  amount: number,
  from: string,
  to: string,
  rates: Record<string, number>
): number {
  if (from === to) return amount;
  if (!amount) return 0;

  // 1. Convert source currency to base currency (TRY)
  let tryAmount = amount;
  if (from !== "TRY") {
    const rateFrom = rates[from];
    if (!rateFrom || rateFrom === 0) {
      console.warn(`Missing or invalid exchange rate for source currency: ${from}. Falling back to 1:1.`);
      tryAmount = amount;
    } else {
      tryAmount = amount / rateFrom;
    }
  }

  // 2. Convert base currency (TRY) to target currency
  let targetAmount = tryAmount;
  if (to !== "TRY") {
    const rateTo = rates[to];
    if (!rateTo || rateTo === 0) {
      console.warn(`Missing or invalid exchange rate for target currency: ${to}. Falling back to 1:1.`);
      targetAmount = tryAmount;
    } else {
      targetAmount = tryAmount * rateTo;
    }
  }

  return targetAmount;
}

/**
 * Formats a currency amount with the correct symbol and decimals.
 */
export function formatPrice(
  amount: number,
  currencyCode: string,
  currencySymbol: string,
  locale: string = "en"
): string {
  // Let's use Intl.NumberFormat for clean rendering
  // If currencySymbol is custom, we can format and prepend/append it.
  try {
    const formatter = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : locale === "tr" ? "tr-TR" : "en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const formattedNumber = formatter.format(amount);
    
    // Position symbol based on locale
    if (locale === "ar") {
      return `${formattedNumber} ${currencySymbol}`;
    }
    return `${currencySymbol}${formattedNumber}`;
  } catch (e) {
    return `${currencySymbol}${amount.toFixed(2)}`;
  }
}
