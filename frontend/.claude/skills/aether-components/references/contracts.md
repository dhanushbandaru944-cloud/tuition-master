# Original component contracts

Core exports: `Button`, `Badge`, `GradientText`, `SurfaceCard`, `BentoGrid`, `SectionHeading`, `Hero`, `FeatureCard`, `StatCard`, `Testimonial`, `Accordion`, `Tabs`, `CodeBlock`, `NewsletterForm`, `SiteFooter`.

```tsx
import { Button, SurfaceCard } from './aether';
import './aether/styles.css';

<SurfaceCard>
  <h2>Review your draft</h2>
  <p>Your changes are ready to inspect.</p>
  <Button onClick={openReview}>Review</Button>
</SurfaceCard>
```

`Button` defaults to `type="button"`; explicitly set submit inside a form. `Tabs` and `Accordion` items require stable unique IDs. `Tabs` uses automatic activation and assumes local, promptly available panels. `CodeBlock` reports clipboard failures; it does not execute code. `NewsletterForm` calls `onSubscribe(email): Promise<void>`; the caller owns delivery, persistence, consent and duplicate prevention. The form shows a success state only if that promise resolves.

`Hero` creates the route's `h1`; avoid rendering multiple page heroes without adjusting structure. `SectionHeading` creates `h2`. `FeatureCard` creates `h3`, so use it within an appropriately headed section. The component hierarchy supports the gallery; adapt headings for a different document structure.

Source installation does not modify package.json, add path aliases, replace project instructions, or install optional animation engines. Check the consuming app's TypeScript resolver; the source entry uses a `.js` specifier supported by TypeScript's modern module resolution.
