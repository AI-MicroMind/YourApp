# MicroMind V4 Embedded SDK

A comprehensive UI component library for building enterprise SAAS applications with the **Executive Gold** design system.

---

## 📦 Installation

### In This App

Components are already available via the `@sdk` alias:

```javascript
import { MMCard, MMButton, MMTable } from '@sdk';
```

### In New Apps

1. Copy the entire `src/sdk/` folder to your new project
2. Add Vite alias in `vite.config.js`:

```javascript
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@sdk': path.resolve(__dirname, './src/sdk')
    }
  }
});
```

3. Import theme CSS in your main entry point — **before** any global stylesheet:

```javascript
import './sdk/styles/theme.css'; // Theme tokens (single source) — MUST precede index.css
import './index.css';
```

---

## 🎨 Theme Customization

The SDK uses CSS variables for theming. All variables are defined in `sdk/styles/theme.css` — **the single source of theme tokens** (all 7 built-in palettes included). Do not define CSS variables anywhere else (`npm run verify` fails otherwise). Notable tokens beyond colors: `--radius-sm/md/lg`, `--z-dropdown/modal/toast`, `--overlay`, `--shadow-drawer`, `--font-mono`, semantic `-rgb` triplets (`--danger-rgb`, etc.) for `rgba()` tints, and `--accent-emerald`/`--accent-rose`.

### Two Attributes: Mode × Palette

The SDK stays **attribute-driven and framework-passive** — components only consume CSS variables. Two independent attributes on `<html>` select the active token set:

```html
<html data-theme="dark" data-palette="gold">
```

- `data-theme` — mode: `dark` (default) | `light`
- `data-palette` — brand family: `gold` (default) | `sapphire` | `graphite` | `teal` | `coral` | `violet` | `mint`

In this app, don't set the attributes by hand — use the app-level `useTheme()` hook from `client/src/contexts/ThemeContext.jsx` (`{ mode, palette, setMode, setPalette, toggleMode }`); it owns both attributes and localStorage persistence.

### Dark Mode (Default)

```css
:root {
  --bg-surface: #1C1C1C;
  --text-primary: #F2F3EC;
  --primary: #E0AA3E; /* Executive Gold */
}
```

### Palettes

Every palette defines a **16-token contract** per mode — `--bg-page --bg-surface --bg-card --bg-input --bg-hover --bg-sidebar --primary --primary-light --primary-bright --primary-disabled --on-primary --primary-rgb --text-main --text-muted --border --accent-color` — as `[data-theme="dark|light"][data-palette="<id>"]` blocks placed below the base (gold) blocks. `npm run verify` enforces the contract (every registered palette defines all 16 tokens in both modes, and vice versa).

### Custom Overrides

Override any variable in your own CSS:

```css
:root {
  --primary: #YOUR_COLOR;
}
```

---

## 📚 Components Reference

> **Translation-agnostic:** SDK components never hardcode user-visible strings — every label, placeholder, and message is a prop. Pages pass `t()` values.

### Core Components

#### MMCard

Standard container component with glassmorphism and gold accents.

**Props:**

- `children` - Card content
- `title` - Optional header title
- `action` - Optional action element in the header (e.g. an Edit button)
- `variant` - `'default'` | `'glass'` | `'solid'`
- `className` - Additional CSS classes

**Example:**

```jsx
import { MMCard } from '@sdk';

<MMCard title="Dashboard" variant="glass">
  <p>Content goes here</p>
</MMCard>
```

---

#### MMButton

Interactive button with Gold gradients and hover effects.

**Props:**

- `children` - Button text/content
- `variant` - `'gold'` | `'glass'` | `'danger'` | `'ghost'`
- `size` - `'sm'` | `'md'` | `'lg'`
- `isLoading` - Show loading spinner
- `icon` - Lucide icon component
- `onClick` - Click handler

**Example:**

```jsx
import { MMButton } from '@sdk';
import { Save } from 'lucide-react';

<MMButton variant="gold" icon={Save} onClick={handleSave}>
  Save Changes
</MMButton>
```

---

#### MMBadge

Status indicators with pulse animations.

**Props:**

- `children` - Badge text
- `variant` - `'success'` | `'warning'` | `'error'` | `'info'` | `'gold'` | `'outline'`
- `pulse` - Enable pulse animation

**Example:**

```jsx
import { MMBadge } from '@sdk';

<MMBadge variant="success" pulse>Active</MMBadge>
```

---

#### MMTable

High-density data grid with Executive styling.

**Props:**

- `columns` - Array of `{ header, accessor, width }`
- `data` - Array of row objects
- `renderRow` - Optional custom row renderer
- `isLoading` - Show loading state
- `emptyMessage` - Message when no data

**Example:**

```jsx
import { MMTable } from '@sdk';

const columns = [
  { header: 'Name', accessor: 'name', width: '40%' },
  { header: 'Email', accessor: 'email', width: '60%' }
];

const data = [
  { id: 1, name: 'John Doe', email: 'john@example.com' }
];

<MMTable columns={columns} data={data} />
```

---

#### MMSearch

Search input with integrated icon and gold focus states.

**Props:**

- `value` - Controlled input value
- `onChange` - Change handler
- `placeholder` - Placeholder text
- `className` - Additional CSS classes

**Example:**

```jsx
import { MMSearch } from '@sdk';

<MMSearch 
  value={searchTerm} 
  onChange={(e) => setSearchTerm(e.target.value)}
  placeholder="Search customers..."
/>
```

---

#### MMSelect

Custom dropdown component (replaces browser default).

**Props:**

- `value` - Current selected value
- `onChange` - Change handler (receives value)
- `options` - Array of `{ value, label }`
- `placeholder` - Default text (pass a `t()` value)
- `icon` - Optional leading icon **component** (e.g. a lucide-react icon) — new in 1.2.0
- `style` - Inline style for the container (width overrides etc.) — new in 1.2.0

**Example:**

```jsx
import { MMSelect } from '@sdk';
import { Filter } from 'lucide-react';

const options = [
  { value: 'all', label: 'All Items' },
  { value: 'active', label: 'Active Only' }
];

<MMSelect 
  value={filter} 
  onChange={setFilter}
  options={options}
  icon={Filter}
  style={{ minWidth: 200 }}
/>
```

---

#### MMFilterBar

Layout container for aligning search (left) and filters (right).

**Props:**

- `children` - Filter controls
- `className` - Additional CSS classes

**Example:**

```jsx
import { MMFilterBar, MMSearch, MMSelect } from '@sdk';

<MMFilterBar>
  <MMSearch value={search} onChange={setSearch} />
  <MMSelect value={filter} onChange={setFilter} options={options} />
</MMFilterBar>
```

---

#### MMInput, MMTextarea, MMCheckbox, MMSwitch

Executive Gold form inputs.

**Shared props:** `value`/`checked`, `onChange`, `label`, `disabled`. `MMInput`/`MMTextarea` also take `placeholder`, `error`, `required` (+ `type` and `icon` on `MMInput`, `rows` on `MMTextarea`).

```jsx
import { MMInput, MMSwitch } from '@sdk';
import { Mail } from 'lucide-react';

<MMInput label="Email" type="email" icon={Mail} value={email} onChange={(e) => setEmail(e.target.value)} />
<MMSwitch label="Enable notifications" checked={on} onChange={setOn} />
```

---

#### MMPagination

Pagination controls with optional items-per-page selector.

**Props:** `currentPage` (1-indexed), `totalPages`, `onPageChange`, `itemsPerPage`, `totalItems`, `showItemsPerPage`, `onItemsPerPageChange`, `itemsPerPageOptions` (default `[10, 20, 50, 100]`).

---

#### MMDrawer

Slide-out panel for detail views and edit forms (RTL-aware).

```jsx
import { MMDrawer } from '@sdk';

<MMDrawer isOpen={open} onClose={() => setOpen(false)} title="Details">
  {/* content */}
</MMDrawer>
```

---

### Feedback & Overlays (new in 1.2.0)

#### MMSpinner

Loading indicator.

**Props:** `size` (`'sm'` | `'md'` | `'lg'`), `label` (optional text under the spinner — pass a `t()` value), `fullPage` (center within the full viewport for route/page loads).

```jsx
import { MMSpinner } from '@sdk';

<MMSpinner fullPage label="Loading…" />
```

---

#### MMModal

Overlay dialog. Presentational only — open/close state lives in the caller. Escape and backdrop click close it.

**Props:** `isOpen`, `onClose`, `title`, `children` (body), `footer` (action-buttons slot), `size` (`'sm'` | `'md'` | `'lg'`), `closeOnBackdrop` (default `true`).

```jsx
import { MMModal, MMButton } from '@sdk';

<MMModal
  isOpen={open}
  onClose={() => setOpen(false)}
  title="Confirm delete"
  footer={<MMButton variant="danger" onClick={confirm}>Delete</MMButton>}
>
  <p>This cannot be undone.</p>
</MMModal>
```

---

#### MMToast & MMToastStack

Notifications. `MMToast` is a single presentational toast; `MMToastStack` is the fixed-position container. Toast state (list, timeouts) lives in the app layer — the template ships `client/src/contexts/ToastContext.jsx` (`useToast()` → `showToast`/`showConfirm`/`showPrompt`), which renders these internally.

**Props:** `MMToast`: `type` (`'success'` | `'error'` | `'warning'` | `'info'`), `message`, `onDismiss`. `MMToastStack`: `toasts` (`[{ id, message, type }]`), `onDismiss(id)`.

---

#### MMEmptyState

Friendly "nothing here yet" panel.

**Props:** `icon` (optional icon component), `title` (required), `subtitle`, `actionLabel` (optional CTA), `onAction`.

```jsx
import { MMEmptyState } from '@sdk';
import { FileText } from 'lucide-react';

<MMEmptyState icon={FileText} title="No documents yet" actionLabel="Upload" onAction={openUploader} />
```

---

### Advanced Modules

#### MMMap

Leaflet wrapper with theme support and custom markers.

**Dependencies:** Requires `leaflet` and `react-leaflet`

**Props:**

- `markers` - Array of `{ lat, lon, title, color, label, content }`
- `center` - `[lat, lon]` array
- `zoom` - Zoom level (default: 12)
- `height` - Container height (default: '400px')

**Example:**

```jsx
import { MMMap } from '@sdk';

const markers = [
  { 
    lat: 33.3, 
    lon: 44.4, 
    title: 'Location A', 
    color: '#ef4444',
    content: <div>Customer details here</div>
  }
];

<MMMap markers={markers} center={[33.3, 44.4]} zoom={13} />
```

---

#### MMCalendarBoard

Generic drag-and-drop Kanban/Calendar board.

**Dependencies:** Requires `react-beautiful-dnd`

**Props:**

- `columns` - Array of `{ id, title, subtitle, isDropDisabled }`
- `items` - Array of `{ id, columnId, ...data }`
- `onDragEnd` - Drag end handler (receives result)
- `renderItem` - Custom item renderer `(item, isDragging) => ReactNode`
- `renderColumnHeader` - Optional custom header renderer

**Example:**

```jsx
import { MMCalendarBoard, MMCard } from '@sdk';

const columns = [
  { id: 'mon', title: 'Monday', subtitle: '0/5' },
  { id: 'tue', title: 'Tuesday', subtitle: '3/5' }
];

const items = [
  { id: 't1', columnId: 'mon', customerName: 'John Doe' }
];

<MMCalendarBoard 
  columns={columns}
  items={items}
  onDragEnd={handleDragEnd}
  renderItem={(item) => (
    <MMCard title={item.customerName} variant="glass" />
  )}
/>
```

---

#### MMFileImport

File upload wizard with drag-and-drop and validation.

**Props:**

- `allowedExtensions` - Array like `['xlsx', 'csv']`
- `onUpload` - Upload handler (async function)
- `title` - Card title
- `subtitle` - Card subtitle

**Example:**

```jsx
import { MMFileImport } from '@sdk';

const handleUpload = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  await fetch('/api/upload', { method: 'POST', body: formData });
};

<MMFileImport 
  allowedExtensions={['xlsx', 'csv']}
  onUpload={handleUpload}
  title="Upload Data File"
/>
```

---

## 🔧 Peer Dependencies

Some advanced modules require additional libraries:

| Component | Dependencies |
|-----------|-------------|
| **MMMap** | `leaflet`, `react-leaflet` |
| **MMCalendarBoard** | `react-beautiful-dnd` |
| **All Components** | `lucide-react` (for icons) |

Install if needed (these are already in `client/package.json`; pin the React-18
compatible lines so a fresh install doesn't pull `react-leaflet@5`, which requires
React 19):

```bash
npm install leaflet "react-leaflet@^4.2.1" react-beautiful-dnd lucide-react
```

---

## 🎯 Best Practices

1. **Always import theme CSS** in your app entry point
2. **Use the @sdk alias** for cleaner imports
3. **Wrap forms in MMFilterBar** for consistent layouts
4. **Use MMCard** as the base container for content sections
5. **Prefer MMButton** over native buttons for brand consistency
6. **Use semantic variants** (success, warning, danger) for status

---

## 📖 Examples

### Dashboard Card with Actions

```jsx
import { MMCard, MMButton } from '@sdk';
import { Plus, Download } from 'lucide-react';

<MMCard 
  title="Recent Customers" 
  variant="glass"
  action={<MMButton variant="ghost" icon={Download}>Export</MMButton>}
>
  {/* Content */}
  <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
    <MMButton variant="gold" icon={Plus}>Add New</MMButton>
  </div>
</MMCard>
```

### Data Table with Search & Filter

```jsx
import { MMFilterBar, MMSearch, MMSelect, MMTable } from '@sdk';

<>
  <MMFilterBar>
    <MMSearch value={search} onChange={setSearch} />
    <MMSelect value={status} onChange={setStatus} options={statusOptions} />
  </MMFilterBar>
  
  <MMTable columns={columns} data={filteredData} />
</>
```

---

## 🚀 Roadmap

Future components planned (not yet in the SDK — do **not** import these):

- `MMTabs` - Tabbed interfaces
- `MMRadio` - Radio group
- `MMTooltip` - Hover tooltips
- `MMAlert` - Inline alert banners

---

## 📄 License

Internal use only - MicroMind V4 SDK
