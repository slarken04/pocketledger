# PocketLedger Web

Mobile-first Next.js starter for PocketLedger, intended to become an installable iPhone Home Screen web app (PWA).

## Run on your Mac
1. Install Node.js LTS from https://nodejs.org/
2. Extract this folder.
3. Open Terminal and `cd` into this project folder.
4. Run `npm install`
5. Run `npm run dev`
6. Open http://localhost:3000

## Current prototype features
- Responsive desktop and iPhone layouts.
- Overview with income, account allocations, remaining money and payments.
- Payments can be added, edited, deleted and marked paid/unpaid.
- Each payment has an assigned destination account, and changing it recalculates account totals.
- Accounts can be added.
- English and Swedish interface toggle.
- Light/dark/system appearance settings.
- SEK formatting.
- Demo data saved in browser localStorage on that device.

## Important limitations
This is an early frontend prototype, not a production finance app. Data is currently stored only in the current browser on the current device. It is not synced to your partner or cloud. Demo figures are fictional and should be replaced. There is no bank connection or automatic transfer functionality. History snapshots and real recurring-month rollover are not yet implemented. PWA manifest is included, but app icons, service worker/offline caching, and HTTPS deployment are still required for a polished installable experience.

The Supabase schema is a starting point only. RLS is enabled but policies are intentionally not included. Do not connect real financial data until strict owner and item-sharing policies, secure share functions, and cross-user security tests are implemented.

## Planned next milestones
1. Add persistent real data model and monthly ledger behaviour.
2. Add authentication and Supabase cloud sync.
3. Implement secure individual ownership and item-by-item sharing.
4. Add historical snapshots, payday cycles and export/backup.
5. Finish PWA icons/service worker and deploy over HTTPS.
6. Add optional iOS widget only if a native wrapper is later justified.

## Payment dates and reminders (prototype)
Payments now support a recurring day-of-month due date, a paid checkbox that records the confirmation date, an overdue/due-today/upcoming label, and per-payment reminder preferences (days after due date and repeat interval). The preferences are currently stored locally and shown in the editor. They do **not** yet schedule real iPhone notifications. Reliable notifications require the later notification/PWA setup and, for reminders while the app is closed, a suitable push-notification service or native app implementation.

## v0.3
Avenir Next/system font stack, updated navigation wording, dynamic current month, separate base and extra take-home income, account rename and guarded deletion, explicit paid checkbox, upcoming unpaid overview, and removal of fictional savings progress. Existing browser data uses the same localStorage key. Monthly rollover, history, secure cloud sync, exact date overrides and push notifications remain unfinished.

## v0.4 update
Use Edit dashboard to add, remove, reorder, resize and name widgets. Desktop drag handles and move buttons are supported; use move buttons on touch screens. Multiple widgets of the same type are allowed. Savings widgets can select an account and category widgets can select a category. Layout and notes are stored in the browser. Month selector opens saved budgets or generates a new calendar month from the nearest earlier saved budget. One-off payments are omitted; fixed amounts repeat; reset-to-zero amounts become zero; carry-over adds the unused amount to the recurring base. Actual amounts and paid flags reset; extra income resets. Existing saved months are independent editable copies, not locked snapshots. Payday is a reference setting only. Custom categories, accent colors and JSON export are available in Settings. No backup import, real accounts, sharing, cloud sync or push notifications yet. Back up browser data before use. This update was syntax-checked but a full Next.js build could not be verified because npm dependencies were unavailable in the build environment.
