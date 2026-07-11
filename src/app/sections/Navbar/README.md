# REVA — Luxury Navbar Component

A premium, production-ready, fully responsive header component designed for high-end editorial and quiet luxury fashion websites.

## File Structure

The component is organized as a self-contained module:

```
Navbar/
├── Navbar.tsx                  # Main header orchestrator
├── README.md                   # Integration & usage guide
├── index.ts                    # Entrypoint module exports
├── components/
│   ├── CartIcon.tsx            # Cart bag icon + side-drawer empty state
│   ├── CountrySelector.tsx     # Keyboard-accessible country dropdown
│   ├── InstagramIcon.tsx       # Custom SVG Instagram icon (bypasses missing library exports)
│   ├── InstagramLink.tsx       # Instagram profile redirect link
│   ├── LanguageSelector.tsx    # Accessible language selector (supports RTL dir setup)
│   ├── Logo.tsx                # Scalable logo wrapping next/image
│   ├── MobileMenu.tsx          # Mobile hamburger, slide menu & accordions
│   ├── NavLinks.tsx            # Main links with luxury underline effects
│   └── SearchModal.tsx         # Controlled search overlay modal
├── data/
│   ├── countries.ts            # Global dataset of countries and currencies
│   └── languages.ts            # Supported languages (EN, AR, TR)
├── hooks/
│   └── useScrollPosition.ts    # Scroll position tracker throttled by requestAnimationFrame
└── providers/
    ├── CountryCurrencyProvider.tsx # LocalStorage country/currency context
    └── LanguageProvider.tsx    # LocalStorage language & document RTL sync context
```

---

## 1. How to Integrate the Navbar

### Step 1: Install Dependencies
Ensure you have the required icons and animation packages:
```bash
npm install lucide-react framer-motion
```

### Step 2: Wrap Root Layout with Providers
Open your root layout (typically [src/app/layout.tsx](file:///c:/Users/shaik/OneDrive/Desktop/reva/src/app/layout.tsx)) and wrap the children with the providers:

```tsx
import { CountryCurrencyProvider, LanguageProvider } from "./sections/Navbar";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          <CountryCurrencyProvider>
            {children}
          </CountryCurrencyProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
```

### Step 3: Mount Navbar in Pages
Mount the [Navbar](file:///c:/Users/shaik/OneDrive/Desktop/reva/src/app/sections/Navbar/Navbar.tsx) at the top of your page:

```tsx
import Navbar from "./sections/Navbar";

export default function Home() {
  return (
    <div>
      <Navbar />
      <main id="hero" className="min-h-screen">
        {/* Your content */}
      </main>
    </div>
  );
}
```

---

## 2. How to Replace the Logo Image

The logo is loaded from `public/images/reva-logo.png` via the standard Next.js `<Image>` component inside [Logo.tsx](file:///c:/Users/shaik/OneDrive/Desktop/reva/src/app/sections/Navbar/components/Logo.tsx).

- Place your new logo image in the `public/images/` directory.
- Name the file `reva-logo.png` (or change the path inside `Logo.tsx`).
- The component is configured for a square 1:1 format. If you use a different ratio, adjust the `w-6 h-6 md:w-8 md:h-8` container dimensions inside `Logo.tsx` to maintain clean proportions.

---

## 3. How to Add a Country/Currency to the List

Open [countries.ts](file:///c:/Users/shaik/OneDrive/Desktop/reva/src/app/sections/Navbar/data/countries.ts) and append a new object to the `countries` array:

```typescript
{
  country: "New Country Name",
  currencyCode: "ISO_CODE",
  currencySymbol: "SYMBOL",
  flag: "EMOJI_FLAG"
}
```
The country list scrollbar will automatically accommodate the new entries and remain scrollable with custom styling.

---

## 4. How to Enable the Cart Badge

The cart icon features a responsive notifications badge that counts items inside the cart. In [CartIcon.tsx](file:///c:/Users/shaik/OneDrive/Desktop/reva/src/app/sections/Navbar/components/CartIcon.tsx), the state is managed via:

```tsx
const [itemCount, setItemCount] = useState(3);
```

To connect this to a real shopping cart state, import your cart state hook or context (e.g., `useCart()` or Redux selector) and replace the local state:

```tsx
// Example integration:
const { items } = useCart();
const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
```

---

## 5. Design Features

- **Quiet Luxury Palette**: Uses Cassis (`#351E28`), Ivory (`#FFFFF4`), and Amber (`#B99558`) highlights.
- **Scroll condensing**: Condenses height from `h-20` (transparent above fold) to `h-16` (solid cassis) on scroll.
- **Option A Hover Effect**: Links feature a 1px solid underline that expands from the center outward.
- **Full accessibility**: All dropdown selectors and drawers support keyboard navigation (`Escape` closing, Arrow key selector focus, and returning focus to triggers).
