# 🎨 V4 SDK Component Reference

**Complete guide to using the MicroMind V4 SDK components in your frontend applications.**

---

## 📦 SDK Overview

The V4 SDK provides **20 production-ready React components** with the Executive Gold theme. All components support dark/light modes and follow consistent design patterns.

**Location:** `client/src/sdk/`

**Always import from the barrel** (`client/src/sdk/index.js`):

```jsx
import { MMCard, MMButton, MMTable, MMModal, MMToast } from '../sdk';
```

**The complete export list:**

| Group | Components |
|-------|------------|
| Core | `MMCard`, `MMButton`, `MMBadge`, `MMSpinner`, `MMEmptyState` |
| Overlays & Feedback | `MMModal`, `MMToast` (+ named export `MMToastStack`) |
| Data & Inputs | `MMTable`, `MMSearch`, `MMSelect`, `MMFilterBar`, `MMPagination` |
| Form Inputs | `MMInput`, `MMTextarea`, `MMCheckbox`, `MMSwitch` |
| Advanced Modules | `MMMap`, `MMCalendarBoard`, `MMFileImport` |
| Layout | `MMDrawer` |

> **New in 1.2.0:** `MMSpinner`, `MMModal`, `MMToast`/`MMToastStack`, `MMEmptyState`; `MMSelect` gained `icon` and `style` props.
>
> There is **no** `MMTabs`, `MMRadio`, `MMTooltip`, or `MMAlert` — do not import components that don't exist (see the roadmap in `client/src/sdk/README.md`).

**Translation-agnostic by design:** SDK components never hardcode user-visible text — every string (labels, placeholders, empty messages) is a prop. Pages pass `t()` values.

---

## 🎨 Form Components

### MMButton

**Purpose:** Primary interactive element with multiple variants

**Props:**

```typescript
{
  variant: 'gold' | 'glass' | 'danger' | 'ghost'
  size: 'sm' | 'md' | 'lg'
  isLoading: boolean
  disabled: boolean
  icon: ReactNode
  onClick: () => void
  type: 'button' | 'submit' | 'reset'
}
```

**Usage:**

```jsx
import { MMButton } from '../sdk';
import { Save, Trash2 } from 'lucide-react';

// Primary action
<MMButton variant="gold" icon={<Save size={16} />}>
  {t('actions.save')}
</MMButton>

// Danger action
<MMButton variant="danger" icon={<Trash2 size={16} />}>
  {t('actions.delete')}
</MMButton>

// Loading state
<MMButton isLoading variant="gold">
  {t('actions.processing')}
</MMButton>

// Ghost (minimal)
<MMButton variant="ghost" size="sm">
  {t('actions.cancel')}
</MMButton>
```

---

### MMInput

**Purpose:** Text input with label, error display, and leading icon

**Props:**

```typescript
{
  label: string
  placeholder: string
  value: string
  onChange: (e) => void
  error: string
  type: 'text' | 'email' | 'password' | 'number'
  icon: ReactNode
  disabled: boolean
  required: boolean
}
```

**Usage:**

```jsx
import { MMInput } from '../sdk';
import { User, Mail } from 'lucide-react';

<MMInput
  label={t('form.displayName')}
  placeholder={t('form.displayNamePlaceholder')}
  value={name}
  onChange={(e) => setName(e.target.value)}
  icon={<User size={18} />}
  required
/>

<MMInput
  label={t('form.email')}
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error={emailError}
  icon={<Mail size={18} />}
/>
```

---

### MMSelect

**Purpose:** Custom dropdown (replaces the browser default)

**Props:**

```typescript
{
  value: string
  onChange: (value) => void          // receives the VALUE, not the event
  options: Array<{ value: string, label: string }>
  placeholder: string                // pass a t() value
  icon: Component                    // NEW 1.2.0 — leading icon component (e.g. lucide-react)
  style: object                      // NEW 1.2.0 — inline style for the container (width overrides etc.)
}
```

**Usage:**

```jsx
import { MMSelect } from '../sdk';
import { CreditCard } from 'lucide-react';

const plans = [
  { value: 'FREE', label: t('plans.free') },
  { value: 'PRO', label: t('plans.pro') },
  { value: 'ENTERPRISE', label: t('plans.enterprise') }
];

<MMSelect
  value={selectedPlan}
  onChange={setSelectedPlan}
  options={plans}
  placeholder={t('plans.choose')}
  icon={CreditCard}
  style={{ minWidth: 220 }}
/>
```

---

### MMTextarea

**Purpose:** Multi-line text input

**Props:**

```typescript
{
  label: string
  placeholder: string
  value: string
  onChange: (e) => void
  rows: number          // default 4
  error: string
  disabled: boolean
  required: boolean
}
```

**Usage:**

```jsx
import { MMTextarea } from '../sdk';

<MMTextarea
  label={t('form.description')}
  placeholder={t('form.descriptionPlaceholder')}
  value={description}
  onChange={(e) => setDescription(e.target.value)}
  rows={4}
/>
```

---

### MMCheckbox & MMSwitch

**Purpose:** Boolean input controls

**Props:**

```typescript
{
  label: string
  checked: boolean
  onChange: (checked) => void
  disabled: boolean
}
```

**Usage:**

```jsx
import { MMCheckbox, MMSwitch } from '../sdk';

<MMCheckbox
  label={t('dashboards.makePublic')}
  checked={isPublic}
  onChange={setIsPublic}
/>

<MMSwitch
  label={t('settings.darkMode')}
  checked={darkMode}
  onChange={setDarkMode}
/>
```

---

## 💬 Feedback & Overlays (new in 1.2.0)

### MMSpinner

**Purpose:** Loading indicator — inline or full page

**Props:**

```typescript
{
  size: 'sm' | 'md' | 'lg'
  label: string          // optional text under the spinner (pass a t() value)
  fullPage: boolean      // center within the full viewport (route/page loads)
}
```

**Usage:**

```jsx
import { MMSpinner } from '../sdk';

// Inline
<MMSpinner size="sm" />

// Page load
{loading && <MMSpinner fullPage label={t('common.loading')} />}
```

---

### MMModal

**Purpose:** Overlay dialog. Presentational only — open/close state lives in the caller. Escape and backdrop click close it.

**Props:**

```typescript
{
  isOpen: boolean
  onClose: () => void            // called on X, backdrop click, or Escape
  title: string                  // pass a t() value
  children: ReactNode            // body content
  footer: ReactNode              // optional footer slot (action buttons)
  size: 'sm' | 'md' | 'lg'
  closeOnBackdrop: boolean       // default true
}
```

**Usage:**

```jsx
import { MMModal, MMButton } from '../sdk';

<MMModal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title={t('documents.deleteTitle')}
  footer={
    <>
      <MMButton variant="ghost" onClick={() => setIsOpen(false)}>{t('actions.cancel')}</MMButton>
      <MMButton variant="danger" onClick={handleDelete}>{t('actions.delete')}</MMButton>
    </>
  }
>
  <p>{t('documents.deleteConfirm')}</p>
</MMModal>
```

---

### MMToast & MMToastStack

**Purpose:** Notifications. `MMToast` is a single presentational toast; `MMToastStack` is the fixed-position container. Toast state (list, timeouts) lives in the app layer.

**Props:**

```typescript
// MMToast
{ type: 'success' | 'error' | 'warning' | 'info', message: string, onDismiss: () => void }

// MMToastStack
{ toasts: Array<{ id, message, type }>, onDismiss: (id) => void }
```

**Prefer the app-level hook:** the template ships `client/src/contexts/ToastContext.jsx`, which renders `MMToastStack`/`MMModal` internally and exposes:

```jsx
import { useToast } from '../contexts/ToastContext';

const { showToast, showConfirm, showPrompt } = useToast();

showToast(t('documents.saved'), 'success');
const ok = await showConfirm({ title: t('documents.deleteTitle'), message: t('documents.deleteConfirm') });
```

---

### MMEmptyState

**Purpose:** Friendly "nothing here yet" panel with an optional call to action

**Props:**

```typescript
{
  icon: Component        // optional icon component (e.g. a lucide-react icon)
  title: string          // headline (required — pass a t() value)
  subtitle: string
  actionLabel: string    // optional CTA button label
  onAction: () => void
}
```

**Usage:**

```jsx
import { MMEmptyState, MMCard } from '../sdk';
import { FileText } from 'lucide-react';

<MMCard>
  <MMEmptyState
    icon={FileText}
    title={t('documents.emptyTitle')}
    subtitle={t('documents.emptySubtitle')}
    actionLabel={t('documents.uploadFirst')}
    onAction={openUploader}
  />
</MMCard>
```

---

## 📊 Display Components

### MMCard

**Purpose:** The fundamental container for the Executive Gold UI

**Props:**

```typescript
{
  title: string              // optional header title
  action: ReactNode          // optional action element in the header (e.g. Edit button)
  variant: 'default' | 'glass' | 'solid'
  children: ReactNode
  className: string
}
```

**Usage:**

```jsx
import { MMCard, MMButton } from '../sdk';

<MMCard
  title={t('dashboards.analytics')}
  action={<MMButton variant="ghost" size="sm">{t('actions.edit')}</MMButton>}
  variant="glass"
>
  <div>{t('dashboards.contentHere')}</div>
</MMCard>
```

---

### MMBadge

**Purpose:** Status indicators and tags

**Props:**

```typescript
{
  variant: 'success' | 'warning' | 'error' | 'info' | 'gold' | 'outline'
  size: 'sm' | 'md'
  pulse: boolean       // live pulse animation
  children: ReactNode
}
```

**Usage:**

```jsx
import { MMBadge } from '../sdk';

<MMBadge variant="success" pulse>{t('status.active')}</MMBadge>
<MMBadge variant="warning">{t('status.pending')}</MMBadge>
<MMBadge variant="error">{t('status.expired')}</MMBadge>
<MMBadge variant="gold" size="sm">PRO</MMBadge>
```

---

### MMTable

**Purpose:** High-density data grid with Executive styling

**Props:**

```typescript
{
  columns: Array<{ header: string, accessor: string, width?: string }>
  data: Array<object>
  renderRow: (row) => ReactNode   // optional custom row renderer
  isLoading: boolean
  emptyMessage: string            // pass a t() value
}
```

**Usage:**

```jsx
import { MMTable } from '../sdk';

const columns = [
  { header: t('dashboards.name'), accessor: 'name', width: '40%' },
  { header: t('dashboards.created'), accessor: 'created', width: '30%' },
  { header: t('dashboards.status'), accessor: 'status' }
];

const data = [
  { id: 1, name: 'Sales Overview', created: '2026-01-15', status: 'Active' },
  { id: 2, name: 'User Metrics', created: '2026-01-10', status: 'Draft' }
];

<MMTable
  columns={columns}
  data={data}
  emptyMessage={t('dashboards.empty')}
/>
```

---

### MMPagination

**Purpose:** Pagination controls

**Props:**

```typescript
{
  currentPage: number             // 1-indexed
  totalPages: number
  onPageChange: (page) => void
  itemsPerPage: number            // optional, for display
  totalItems: number              // optional, for display
  showItemsPerPage: boolean
  onItemsPerPageChange: (n) => void
  itemsPerPageOptions: number[]   // default [10, 20, 50, 100]
}
```

**Usage:**

```jsx
import { MMPagination } from '../sdk';

<MMPagination
  currentPage={page}
  totalPages={Math.ceil(total / itemsPerPage)}
  onPageChange={setPage}
  totalItems={total}
  itemsPerPage={itemsPerPage}
/>
```

---

### MMSearch & MMFilterBar

**Purpose:** Search input, and a layout container that aligns search (left) with filters/actions (right)

**Usage:**

```jsx
import { MMFilterBar, MMSearch, MMSelect } from '../sdk';

<MMFilterBar>
  <MMSearch
    placeholder={t('dashboards.searchPlaceholder')}
    value={searchValue}
    onChange={(e) => setSearchValue(e.target.value)}
  />
  <MMSelect value={filter} onChange={setFilter} options={statusOptions} />
</MMFilterBar>
```

---

### MMDrawer

**Purpose:** Slide-out panel for detail views and edit forms (RTL-aware)

```jsx
import { MMDrawer } from '../sdk';

<MMDrawer isOpen={isOpen} onClose={() => setIsOpen(false)} title={t('items.details')}>
  {/* detail content */}
</MMDrawer>
```

---

## 🧩 Advanced Modules

Three heavier modules ship alongside the core components — see `client/src/sdk/README.md` for full props:

| Module | Purpose | Peer dependency |
|--------|---------|-----------------|
| `MMMap` | Leaflet map with themed markers | `leaflet`, `react-leaflet@^4` |
| `MMCalendarBoard` | Drag-and-drop Kanban/calendar board | `react-beautiful-dnd` |
| `MMFileImport` | File upload wizard with validation | — |

---

## 🎨 Executive Gold Theme

**Single source of truth:** `client/src/sdk/styles/theme.css` — imported by `main.jsx` **before** `index.css`. Do not define CSS variables anywhere else (`npm run verify` enforces this). All 7 built-in palettes live in this file.

### Two Axes: Mode × Palette (1.3.0)

Two independent attributes on `<html>` select the active tokens — apps drive them via `useTheme()` from `client/src/contexts/ThemeContext.jsx` (`{ mode, palette, setMode, setPalette, toggleMode }`):

- `data-theme` — mode: `dark` (default) | `light`
- `data-palette` — brand family: `gold` "Executive Gold" (default), `sapphire`, `graphite`, `teal` (B2B) · `coral`, `violet`, `mint` (B2C — softer radii/shadows)

Gold IS the base blocks; every other palette overrides a **16-token contract** per mode (`--bg-page --bg-surface --bg-card --bg-input --bg-hover --bg-sidebar --primary --primary-light --primary-bright --primary-disabled --on-primary --primary-rgb --text-main --text-muted --border --accent-color`) in `[data-theme="dark|light"][data-palette="<id>"]` blocks below the base blocks.

### Color Palette (dark = Executive Gold, light = gold-on-ivory)

**Primary (deep gold in light mode):**

```css
--primary: #E0AA3E;          /* dark: Executive Gold  (light: #A16207 deep gold) */
--primary-light: #F5C451;    /* gradient companion + solid hover */
--primary-bright: #FFD700;   /* brightest gradient stop */
--on-primary: #000000;       /* text/icon ON a --primary background */
--primary-rgb: 224, 170, 62; /* tints: rgba(var(--primary-rgb), α) */
```

**Surfaces & Text:**

```css
--bg-page: #0F0F0F;
--bg-surface: #1C1C1C;
--bg-card: #1C1C1C;
--bg-sidebar: var(--bg-page);
--text-primary: #F2F3EC;
--text-secondary: #CCCCCC;
--text-muted: #888888;
--border: #333333;
```

**Newer tokens (1.2.0):**

```css
--danger-rgb / --warning-rgb / --success-rgb / --info-rgb   /* semantic tints */
--accent-emerald (+ --accent-emerald-rgb)
--accent-rose    (+ --accent-rose-rgb)
--overlay                    /* modal/drawer backdrop */
--shadow-drawer
--radius-sm / --radius-md / --radius-lg
--z-dropdown / --z-modal / --z-toast
--font-mono
```

### Using Theme Variables

```jsx
<div style={{
  backgroundColor: 'var(--bg-surface)',
  color: 'var(--text-primary)',
  border: '1px solid var(--border)',
  borderRadius: 'var(--radius-md)'
}}>
  Themed content
</div>
```

---

## 🏗️ Common UI Patterns

### Form Pattern

```jsx
import { MMCard, MMInput, MMSelect, MMTextarea, MMButton } from '../sdk';

function CreateDashboardForm() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({ title: '', description: '', type: 'bar' });

  return (
    <MMCard title={t('dashboards.create')}>
      <form onSubmit={handleSubmit}>
        <MMInput
          label={t('dashboards.title')}
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          required
        />

        <MMTextarea
          label={t('dashboards.description')}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
        />

        <MMSelect
          value={formData.type}
          onChange={(type) => setFormData({ ...formData, type })}
          options={[
            { value: 'bar', label: t('charts.bar') },
            { value: 'line', label: t('charts.line') }
          ]}
        />

        <MMButton type="submit" variant="gold">
          {t('dashboards.createCta')}
        </MMButton>
      </form>
    </MMCard>
  );
}
```

### List Pattern

```jsx
import { MMCard, MMBadge, MMPagination, MMEmptyState } from '../sdk';

function DashboardList({ dashboards }) {
  const { t } = useTranslation();

  if (!dashboards.length) {
    return <MMEmptyState title={t('dashboards.emptyTitle')} subtitle={t('dashboards.emptySubtitle')} />;
  }

  return (
    <div>
      {dashboards.map(dashboard => (
        <MMCard key={dashboard.id} title={dashboard.title}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <MMBadge variant={dashboard.isPublic ? 'success' : 'info'}>
              {dashboard.isPublic ? t('common.public') : t('common.private')}
            </MMBadge>
          </div>
        </MMCard>
      ))}

      <MMPagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
```

### Settings Pattern

```jsx
import { MMCard, MMSwitch, MMSelect } from '../sdk';

function PreferencesCard() {
  const { t } = useTranslation();
  return (
    <MMCard title={t('settings.preferences')}>
      <MMSwitch label={t('settings.notifications')} checked={notifications} onChange={setNotifications} />
      <MMSwitch label={t('settings.darkMode')} checked={darkMode} onChange={setDarkMode} />
      <MMSelect
        value={language}
        onChange={setLanguage}
        options={[
          { value: 'en', label: 'English' },
          { value: 'ar', label: 'العربية' },
          { value: 'fr', label: 'Français' }
        ]}
      />
    </MMCard>
  );
}
```

---

## 🌐 Internationalization with SDK

SDK components are translation-agnostic — pass `t()` values as props:

```jsx
import { useTranslation } from 'react-i18next';
import { MMButton, MMInput } from '../sdk';

function TranslatedForm() {
  const { t } = useTranslation();

  return (
    <>
      <MMInput
        label={t('form.email')}
        placeholder={t('form.emailPlaceholder')}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <MMButton variant="gold">
        {t('actions.save')}
      </MMButton>
    </>
  );
}
```

Remember: every new key goes into **all 5 locales** (`en`, `ar`, `fr`, `de`, `sw`).

---

## 🎯 Best Practices

### ✅ Do's

```jsx
// ✅ Import from the barrel
import { MMButton, MMCard } from '../sdk';

// ✅ Leverage theme variables
style={{ color: 'var(--text-primary)' }}

// ✅ Compose SDK components
<MMCard>
  <MMTable data={data} columns={columns} />
  <MMPagination {...paginationProps} />
</MMCard>

// ✅ Use icons from lucide-react
import { Save } from 'lucide-react';
<MMButton icon={<Save size={16} />}>{t('actions.save')}</MMButton>
```

### ❌ Don'ts

```jsx
// ❌ Don't create custom buttons when MMButton exists
<button className="custom-button">Submit</button>

// ❌ Don't hardcode colors
style={{ color: '#FFFFFF' }}  // Use var(--text-primary) — the hygiene check fails hex in JSX

// ❌ Don't mix with other UI libraries
import { Button } from 'other-library';  // Use MMButton

// ❌ Don't hardcode strings — pass t() values
<MMButton>Save</MMButton>  // ❌ → <MMButton>{t('actions.save')}</MMButton>

// ❌ Don't import phantom components
import { MMTabs, MMAlert } from '../sdk';  // They don't exist
```

---

## 📏 Responsive Design

SDK components are mobile-friendly by default:

```jsx
// Responsive grid
<div style={{
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
  gap: '1rem'
}}>
  <MMCard title={t('cards.one')}>...</MMCard>
  <MMCard title={t('cards.two')}>...</MMCard>
  <MMCard title={t('cards.three')}>...</MMCard>
</div>
```

---

## 🎨 Customizing SDK Components

### Re-theme via CSS variables (preferred)

Change tokens in `client/src/sdk/styles/theme.css` — every component follows:

```css
:root, :root[data-theme="dark"] {
  --primary: #YOUR_BRAND_COLOR;
}
```

Or simply pick a built-in palette: set `DEFAULT_PALETTE` in `client/src/config/themes.js` (`gold`, `sapphire`, `graphite`, `teal`, `coral`, `violet`, `mint`).

### Add a palette (1.3.0)

1. In `theme.css`, copy a `[data-theme="dark"][data-palette="x"]` + `[data-theme="light"][data-palette="x"]` block pair, rename the id, and adjust the 16 contract tokens (keep palette blocks **below** the base blocks — equal specificity, order decides).
2. Register the id in `client/src/config/themes.js`.
3. Add the name/description keys (`settings.appearance.palettes.<id>` / `paletteDesc.<id>`) to all 5 locale files.
4. Run `npm run verify` — the theme palette contract check catches anything missing.

### Extend Components

```jsx
// MyCustomButton.jsx
import { MMButton } from '../sdk';

function MyCustomButton(props) {
  return (
    <MMButton
      {...props}
      className={`my-custom-class ${props.className || ''}`}
    />
  );
}
```

Never edit SDK component files directly unless you are extending the SDK itself with a new component that follows the existing patterns.

---

## 🆘 Troubleshooting

**Q: Components not styled correctly?**
**A:** Each SDK component imports its own CSS — make sure you import components from the barrel (`../sdk`), not by copying JSX out of the SDK.

**Q: Theme variables not working?**
**A:** Check that `main.jsx` imports `./sdk/styles/theme.css` **before** `./index.css`. All tokens live in `theme.css` — not `index.css`.

**Q: Icons not showing?**
**A:** `lucide-react` is already in `client/package.json`; import icons from it.

**Q: Dark mode not switching?**
**A:** The `data-theme` attribute on `<html>` controls the mode (`dark`/`light`). Palette switching works the same way via the `data-palette` attribute — in app code, use `useTheme()` from `client/src/contexts/ThemeContext.jsx` (`setMode`/`setPalette`/`toggleMode`) rather than setting attributes by hand; it updates `<html>` and persists to localStorage.

---

## 📦 Complete Component Import Reference

```jsx
// Everything comes from the barrel:
import {
  // Core
  MMCard, MMButton, MMBadge, MMSpinner, MMEmptyState,
  // Overlays & Feedback
  MMModal, MMToast, MMToastStack,
  // Data & Inputs
  MMTable, MMSearch, MMSelect, MMFilterBar, MMPagination,
  // Form Inputs
  MMInput, MMTextarea, MMCheckbox, MMSwitch,
  // Advanced Modules
  MMMap, MMCalendarBoard, MMFileImport,
  // Layout
  MMDrawer
} from '../sdk';

// Icons
import { Save, Edit, Trash2, Plus, X } from 'lucide-react';
```

---

**For complete styling reference, see:** `client/src/sdk/styles/theme.css`
**For module props (MMMap, MMCalendarBoard, MMFileImport), see:** `client/src/sdk/README.md`
**For usage in existing pages, see:** `client/src/pages/*.jsx`
