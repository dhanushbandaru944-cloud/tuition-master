# Evidence matrix

| Area | Scenario | Evidence |
| --- | --- | --- |
| Integration | Clean dependency install, type check, production build | Exit codes and environment |
| Installer | Dry run, repeat, conflict, linked destination | Before/after files and refusal |
| Navigation | Tab through header, controls, footer | Focus order and visible ring |
| Tabs | Left/right, Home/End, two instances | Active panel and unique IDs |
| Form | Invalid email, pending, failure, retry, success | Callback and announced state |
| Clipboard | Permission granted and denied | Clipboard text or honest failure |
| Layout | 320/390/768/1440, zoom, long strings | Screenshots and overflow measurement |
| Accessibility | Axe plus manual checks | Rule results and manual limitations |
| Motion | Reduce on load and while mounted, unmount | Static content and cleanup |
| Provenance | Every non-original asset/dependency | Notice, source and license |

For focus review, look for rings obscured by clipping, sticky headers and overlays. For mobile, check tap targets and content order as well as screenshots. For forms, a visible success message without a successful operation is a functional defect, even if the visual component looks finished.

A good finding names a concrete condition: “At 390px, the code example widens the document by 120px; put the preformatted block in its own scroller.” Avoid unactionable judgments such as “make it premium.” For a clean review, report the checks performed without inventing findings.
