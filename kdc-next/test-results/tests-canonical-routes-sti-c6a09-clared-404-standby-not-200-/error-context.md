# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\canonical-routes.spec.ts >> still-alive-arcade/ -> declared 404 standby (not 200)
- Location: tests\canonical-routes.spec.ts:16:1

# Error details

```
Error: expect(received).not.toBe(expected) // Object.is equality

Expected: not 200
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - complementary [ref=e3]:
    - generic [ref=e4]:
      - generic [ref=e5]: KingDesignCollectiveINC
      - text: "250"
    - generic [ref=e6]: Navigation
    - navigation [ref=e7]:
      - link "◈DASHBOARD" [ref=e8] [cursor=pointer]:
        - /url: /KingDesignCollectiveinc/
      - link "🌍VAGARY INDEX" [ref=e9] [cursor=pointer]:
        - /url: /KingDesignCollectiveinc/travel-index/
      - link "👟KINGDESIGNSHOECOMPANY" [ref=e10] [cursor=pointer]:
        - /url: /KingDesignCollectiveinc/shoe-brand/
      - link "🎮KDCI GAMING" [ref=e11] [cursor=pointer]:
        - /url: /KingDesignCollectiveinc/gaming/
      - link "📚SEVEN MINUTE STORY SESSIONS" [ref=e12] [cursor=pointer]:
        - /url: /KingDesignCollectiveinc/kids-channel/
      - link "💡KING DESIGN COLLECTIVE BRIHEIGHT BOX" [ref=e13] [cursor=pointer]:
        - /url: /KingDesignCollectiveinc/innovation-hub/
      - link "♻️KINGDESIGN E-COLLECTIVE" [ref=e14] [cursor=pointer]:
        - /url: /KingDesignCollectiveinc/ewaste-recycling/
      - link "⚛️QUANTUM MODE" [ref=e15] [cursor=pointer]:
        - /url: /KingDesignCollectiveinc/quantum-wearables/
  - main [ref=e16]:
    - generic [ref=e17]:
      - generic [ref=e19]:
        - heading "Welcome back, Innovator." [level=1] [ref=e20]
        - paragraph [ref=e21]: Track. Explore. Build. Make an impact.
      - generic [ref=e22]:
        - textbox "Search modules" [ref=e24]:
          - /placeholder: Search across modules...
        - generic [ref=e25]:
          - button "Notifications" [ref=e26]: 🔔
          - button "Settings" [ref=e27]: ⚙️
          - link "+ AI Assistant" [ref=e28] [cursor=pointer]:
            - /url: /KingDesignCollectiveinc/tech-stack/
    - generic [ref=e29]:
      - generic [ref=e30]:
        - generic [ref=e31]:
          - generic [ref=e32]: 🌐
          - generic [ref=e33]: People Reached
          - generic [ref=e34]: 12.4M
          - text: +18.4%
        - generic [ref=e35]:
          - generic [ref=e36]: 📈
          - generic [ref=e37]: Innovation Score
          - generic [ref=e38]: 9,250
          - text: +12.6%
        - generic [ref=e39]:
          - generic [ref=e40]: 🧩
          - generic [ref=e41]: Active Projects
          - generic [ref=e42]: "48"
          - text: +6 new
        - generic [ref=e43]:
          - generic [ref=e44]: ♻️
          - generic [ref=e45]: Waste Recycled
          - generic [ref=e46]: 2.4M kg
          - text: +24.8%
      - generic [ref=e47]:
        - link "Vagary Index — Explore the world." [ref=e48] [cursor=pointer]:
          - /url: /KingDesignCollectiveinc/travel-index/
          - img "globe hero" [ref=e50]
          - generic [ref=e51]:
            - generic [ref=e52]: Vagary Index
            - generic [ref=e53]: Explore the world.
        - link "KingDesignShoeCompany — Step into impact." [ref=e54] [cursor=pointer]:
          - /url: /KingDesignCollectiveinc/shoe-brand/
          - img "shoe hero" [ref=e56]
          - generic [ref=e57]:
            - generic [ref=e58]: KingDesignShoeCompany
            - generic [ref=e59]: Step into impact.
        - link "KDCI Gaming — Compete & earn." [ref=e60] [cursor=pointer]:
          - /url: /KingDesignCollectiveinc/gaming
          - img "controller hero" [ref=e62]
          - generic [ref=e63]:
            - generic [ref=e64]: KDCI Gaming
            - generic [ref=e65]: Compete & earn.
        - link "Seven Minute Story Sessions — Bedtime videos" [ref=e66] [cursor=pointer]:
          - /url: /KingDesignCollectiveinc/kids-channel/
          - img "cards hero" [ref=e68]
          - generic [ref=e69]:
            - generic [ref=e70]: Now Playing
            - generic [ref=e71]: Seven Minute Story Sessions
            - generic [ref=e72]: Bedtime videos
        - link "King Design Collective Briheight Box — Build the future." [ref=e73] [cursor=pointer]:
          - /url: /KingDesignCollectiveinc/innovation-hub/
          - img "bulb hero" [ref=e75]
          - generic [ref=e76]:
            - generic [ref=e77]: King Design Collective Briheight Box
            - generic [ref=e78]: Build the future.
        - link "KingDesign E-Collective — Recycle. Recover. Reuse." [ref=e79] [cursor=pointer]:
          - /url: /KingDesignCollectiveinc/ewaste-recycling/
          - img "recycle hero" [ref=e81]
          - generic [ref=e82]:
            - generic [ref=e83]: KingDesign E-Collective
            - generic [ref=e84]: Recycle. Recover. Reuse.
        - link "Quantum Mode — Signals, nodes, waveforms." [ref=e85] [cursor=pointer]:
          - /url: /KingDesignCollectiveinc/quantum-wearables/
          - img "atom hero" [ref=e87]
          - generic [ref=e88]:
            - generic [ref=e89]: Quantum Mode
            - generic [ref=e90]: Signals, nodes, waveforms.
        - link "Gooniversity — Learn with Gooner." [ref=e91] [cursor=pointer]:
          - /url: /gooniversity/
          - generic [ref=e106]:
            - generic [ref=e107]: Gooniversity
            - generic [ref=e108]: Learn with Gooner.
      - generic [ref=e109]:
        - generic [ref=e110]:
          - generic [ref=e111]: Global Impact Map
          - generic [ref=e112]: Activity density across 211 plotted countries
          - paragraph [ref=e113]: Loading map…
          - generic [ref=e114]: LowHigh
          - link "View Map" [ref=e115] [cursor=pointer]:
            - /url: /KingDesignCollectiveinc/travel-index/?map=1
        - generic [ref=e116]:
          - generic [ref=e117]: Recent Activity
          - generic [ref=e118]:
            - text: ♻️
            - generic [ref=e119]:
              - generic [ref=e120]: E-Waste Recycling Milestone
              - generic [ref=e121]: 2.4K kg recycled
            - text: 2h ago
          - generic [ref=e122]:
            - text: 💡
            - generic [ref=e123]:
              - generic [ref=e124]: New Innovation Patent Filed
              - generic [ref=e125]: AI Wearable Interface
            - text: 5h ago
          - generic [ref=e126]:
            - text: 📚
            - generic [ref=e127]:
              - generic [ref=e128]: Kids Story Published
              - generic [ref=e129]: "\"The Little Inventor\""
            - text: 1d ago
          - link "View All" [ref=e130] [cursor=pointer]:
            - /url: /KingDesignCollectiveinc/reports/
        - generic [ref=e131]:
          - generic [ref=e132]: AI Insights
          - generic [ref=e133]:
            - text: ✨
            - generic [ref=e134]:
              - generic [ref=e135]: Expand to Africa Region
              - generic [ref=e136]: High impact opportunity
            - text: Recommended
          - generic [ref=e137]:
            - text: ✨
            - generic [ref=e138]:
              - generic [ref=e139]: Sustainable Shoe Line
              - generic [ref=e140]: Market trend rising
            - text: Trending
          - link "View All Insights" [ref=e141] [cursor=pointer]:
            - /url: /KingDesignCollectiveinc/tech-stack/
      - generic [ref=e142]:
        - generic [ref=e143]:
          - generic [ref=e144]: ⚡
          - generic [ref=e145]: Adaptive Layouts
          - generic [ref=e146]: UI adapts to your behavior.
        - generic [ref=e147]:
          - generic [ref=e148]: 🧠
          - generic [ref=e149]: Intelligent Insights
          - generic [ref=e150]: AI-driven recommendations.
        - generic [ref=e151]:
          - generic [ref=e152]: 🌐
          - generic [ref=e153]: Unified Ecosystem
          - generic [ref=e154]: All modules, one experience.
        - generic [ref=e155]:
          - generic [ref=e156]: 📡
          - generic [ref=e157]: Real-time Impact
          - generic [ref=e158]: Live data, real change.
    - generic [ref=e159]:
      - generic [ref=e160]: KINGDESIGNCOLLECTIVEINC
      - generic [ref=e161]: Intelligence • Innovation • Impact
      - generic [ref=e162]: 👑
```

# Test source

```ts
  1  | import { test, expect } from "@playwright/test";
  2  | 
  3  | // Canonical KDCI subsidiary routes — absolute paths (no baseURL prefix).
  4  | const LIVE_ROUTES = [
  5  |   { path: "/",                     label: "Dashboard" },
  6  |   { path: "/travel-index/",        label: "VAGARY INDEX" },
  7  |   { path: "/quantum-wearables/",   label: "QUANTUM MODE" },
  8  |   { path: "/shoe-brand/",          label: "KINGDESIGNSHOECOMPANY" },
  9  |   { path: "/gaming/",              label: "KDCI GAMING" },
  10 |   { path: "/kids-channel/",        label: "SEVEN MINUTE STORY SESSIONS" },
  11 |   { path: "/innovation-hub/",      label: "KING DESIGN COLLECTIVE BRIHEIGHT BOX" },
  12 |   { path: "/ewaste-recycling/",    label: "KINGDESIGN E-COLLECTIVE" },
  13 | ];
  14 | 
  15 | // Declared 404 standby — must NOT be 200.
  16 | test("still-alive-arcade/ -> declared 404 standby (not 200)", async ({ page }) => {
  17 |   const response = await page.goto("/still-alive-arcade/");
> 18 |   expect(response?.status()).not.toBe(200);
     |                                  ^ Error: expect(received).not.toBe(expected) // Object.is equality
  19 | });
  20 | 
  21 | // Full route audit: every route must return 200 with the shell present and no console errors.
  22 | for (const route of LIVE_ROUTES) {
  23 |   test(`${route.path} -> ${route.label} renders cleanly (200 + shell, no console errors)`, async ({ page }) => {
  24 |     const response = await page.goto(route.path);
  25 |     expect(response?.status()).toBe(200);
  26 |     // Shell must be present and rendered (single SPA shell across all routes).
  27 |     await expect(page.locator("main")).toBeVisible();
  28 |     // No uncaught console errors on page load.
  29 |     const consoleErrors: string[] = [];
  30 |     page.on("console", (msg) => {
  31 |       if (msg.type() === "error") {
  32 |         consoleErrors.push(msg.text());
  33 |       }
  34 |     });
  35 |     await page.waitForTimeout(1200);
  36 |     expect(consoleErrors).toEqual([]);
  37 |   });
  38 | }
  39 | 
```