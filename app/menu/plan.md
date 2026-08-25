# Restaurant Pages Restructure Plan

## Pages to Build
1. `/menu` — Category cards grid (Burgers, Pasta, Pizza, Momos, Soups, Starters, Chinese)
2. `/menu/[category]` — Dynamic variants list page per category  
3. `/beverages` — Beverages page (dark, same brand feel): Mojitos, Shakes, Juices, Ice Creams, Faloodas
4. `/cakes` — Cakes page (light cream theme, keeps brand fonts/motion)

## Architecture
- `app/menu/categoryData.ts` — all restaurant data
- `app/menu/page.tsx` — category cards
- `app/menu/[category]/page.tsx` — variants rows
- `app/beverages/beverageData.ts` — beverage data
- `app/beverages/page.tsx`
- `app/cakes/cakeData.ts`
- `app/cakes/page.tsx`
- Update `components/Navbar.tsx`
