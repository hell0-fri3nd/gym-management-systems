# Shared components

In `components/custom/`. Add a row when a component moves here.

| Component | What it does |
|---|---|
| `CustomAppShell`, `CustomAppSidebar`, `CustomSidebarNav`, `CustomAppHeader`, `CustomSidebarToggle` | The signed-in shell: sidebar listing every page (icons only when collapsed), common header on every page. Pages and their icons are in `lib/nav-items.ts` |
| `CustomTabBar`, `CustomTabList`, `CustomMobileMenu`, `CustomMenuTile` | Phone only: tabs with icons at the bottom; full-screen menu of every page |
| `CustomUserMenu` | Initials at the top right of the header: account, theme and sign out. Shows a sample user until sign-in exists |
| `CustomPageHeader` | Back link, title, state line, actions |
| `CustomSection`, `CustomPanel` | Titled section; grey panel |
| `CustomStatCard`, `CustomStatRow` | A stat number with an optional icon; a divided row of them |
| `CustomStatusBadge` | Status as mark, word and color; `badge` or `plain` |
| `CustomDetailList` | Label and value rows, with a total |
| `CustomField`, `CustomPasswordInput` | Label, control, hint and error; password with Show |
| `CustomChoiceCard`, `CustomPaymentMethod` | Radio card; cash or GCash picker |
| `CustomLinkTabs` | Tabs kept in the URL |
| `CustomStepper` | Numbered steps |
| `CustomInitials` | Avatar with initials |
| `CustomBarChart` | Bars with highlighted ones in yellow |
| `CustomNotificationList`, `CustomHeaderNotifications` | The bell and its list; picks the list for the dashboard shown |
| `CustomEmptyState`, `CustomErrorState`, `CustomPageSkeleton` | Empty, failed and loading states |
| `CustomLogoMark` | The five-bar mark |
| `CustomSiteFooter` | Name, tagline and version at the foot of the signed-in, sign-in and `/attend` pages; not on `/qr` |
| `CustomThemeProvider`, `CustomThemeSwitch` | Light, dark, or same as the device: three buttons, in the user menu and on sign-in |
| `CustomGymNowPanel` | How busy the gym is, beside sign-in; always dark |
| `CustomPeakHours`, `CustomRenewalRow` | Peak hours chart; one member due for renewal |
| `CustomPackagePicker`, `CustomOrderSummary`, `CustomCashReceived` | Choose a package, summary, cash and change |
| `CustomSettingsHeader` | Title and tabs of the settings pages |
| `CustomPinInput` | Six masked PIN boxes |
| `CustomVisitDuration`, `CustomVisitTime`, `CustomVisitPreview` | How long a visit was; a clock time; sample-state picker |
| `CustomDayPicker`, `CustomCancelSession` | Pick a day from a row of dates; confirm cancelling a coaching session |
| `CustomDownloadButton` | Downloads a table as a CSV file |
