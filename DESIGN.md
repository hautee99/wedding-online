# Maya & Arjun · 14 February 2027

## Mission
Create implementation-ready, token-driven UI guidance for Maya & Arjun · 14 February 2027 that is optimized for consistency, accessibility, and fast delivery across e-commerce storefront.

## Brand
- Product/brand: Maya & Arjun · 14 February 2027
- URL: https://honest-gecko-174619.framer.app/?intro-opened=yes#story
- Audience: online shoppers and consumers
- Product surface: e-commerce storefront

## Style Foundations
- Visual style: clean, functional, implementation-oriented
- Main font style: `font.family.primary=Be Vietnam Pro`, `font.family.stack=Be Vietnam Pro, sans-serif`, `font.family.display=Cormorant Garamond` (tiêu đề và tên; thay Jost vì Jost thiếu ký tự tiếng Việt), `font.size.base=12px`, `font.weight.base=500`, `font.lineHeight.base=16.8px`
- Mẫu thiệp Song Hỷ (cả bìa lẫn bên trong) dùng kiểu thiệp in truyền thống: tiêu đề và nhãn `Cormorant Garamond` in hoa giãn chữ, tên cô dâu chú rể và chữ ký `Great Vibes`, số `Cormorant Garamond` dạng số thẳng hàng; thẻ ngà khung chỉ vàng kép có hoa góc, nút viên đỏ son viền chỉ vàng, nền đỏ hoa văn chỉ vàng.
- Lưu bút theo kiểu thiệp in như thiệp: tiêu đề và nhãn ô nhập `Cormorant Garamond` in hoa giãn chữ, lời chúc `Cormorant Garamond`, ô nhập và chữ phụ `Be Vietnam Pro` 16px có khung bo 10px, nút viên đỏ son viền chỉ vàng. Riêng hộp nhạc vẫn dùng nét vẽ tay theo hau-profile (`Dancing Script`, `Patrick Hand`). Trang quản trị vẫn dùng phông phía trên.
- Typography scale: `font.size.xs=12px`, `font.size.sm=13px`, `font.size.md=14px`, `font.size.lg=18px`, `font.size.xl=19px`, `font.size.2xl=20px`, `font.size.3xl=21px`, `font.size.4xl=22px`
- Color palette: `color.text.primary=#2a2420`, `color.text.secondary=#8a7f74`, `color.text.tertiary=#6b1e2b`, `color.text.inverse=#fffdf8`, `color.surface.base=#000000`, `color.surface.strong=#f5f0e8`
- Spacing scale: `space.1=10px`, `space.2=12px`, `space.3=16px`, `space.4=18px`, `space.5=28px`, `space.6=32px`, `space.7=48px`, `space.8=56px`
- Radius/shadow/motion tokens: `radius.xs=15px`, `radius.sm=999px` | `shadow.1=rgba(107, 30, 43, 0.2) 0px 1px 2px 0px, rgba(107, 30, 43, 0.18) 0px 8px 20px 0px`, `shadow.2=rgba(0, 0, 0, 0.1) 0px 2px 4px 0px, rgba(0, 0, 0, 0.05) 0px 1px 0px 0px, rgba(255, 255, 255, 0.15) 0px 0px 0px 1px` | `motion.duration.instant=200ms`

## Accessibility
- Target: WCAG 2.2 AA
- Keyboard-first interactions required.
- Focus-visible rules required.
- Contrast constraints required.

## Writing Tone
Concise, confident, implementation-focused.

## Rules: Do
- Use semantic tokens, not raw hex values, in component guidance.
- Every component must define states for default, hover, focus-visible, active, disabled, loading, and error.
- Component behavior should specify responsive and edge-case handling.
- Interactive components must document keyboard, pointer, and touch behavior.
- Accessibility acceptance criteria must be testable in implementation.

## Rules: Don't
- Do not allow low-contrast text or hidden focus indicators.
- Do not introduce one-off spacing or typography exceptions.
- Do not use ambiguous labels or non-descriptive actions.
- Do not ship component guidance without explicit state rules.

## Guideline Authoring Workflow
1. Restate design intent in one sentence.
2. Define foundations and semantic tokens.
3. Define component anatomy, variants, interactions, and state behavior.
4. Add accessibility acceptance criteria with pass/fail checks.
5. Add anti-patterns, migration notes, and edge-case handling.
6. End with a QA checklist.

## Required Output Structure
- Context and goals.
- Design tokens and foundations.
- Component-level rules (anatomy, variants, states, responsive behavior).
- Accessibility requirements and testable acceptance criteria.
- Content and tone standards with examples.
- Anti-patterns and prohibited implementations.
- QA checklist.

## Component Rule Expectations
- Include keyboard, pointer, and touch behavior.
- Include spacing and typography token requirements.
- Include long-content, overflow, and empty-state handling.
- Include known page component density: links (22), inputs (18), buttons (2), navigation (1).

- Extraction diagnostics: Audience and product surface inference confidence is low; verify generated brand context.

## Quality Gates
- Every non-negotiable rule must use "must".
- Every recommendation should use "should".
- Every accessibility rule must be testable in implementation.
- Teams should prefer system consistency over local visual exceptions.
