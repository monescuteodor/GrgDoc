# WordAI — Setup & Build Guide

## Prerequisites

Install these before building:

### 1. Node.js (v18+)
Download from: https://nodejs.org/

### 2. Rust & Cargo
```powershell
winget install Rustlang.Rust.MSVC
# or visit https://rustup.rs/
```

### 3. Tauri CLI prerequisites (Windows)
```powershell
# Visual Studio Build Tools (C++ workload) — required for Rust
winget install Microsoft.VisualStudio.2022.BuildTools
# Install "Desktop development with C++" workload
```

### 4. WebView2 Runtime (usually pre-installed on Windows 11)
Download if needed: https://developer.microsoft.com/microsoft-edge/webview2/

### 5. (Optional) Pandoc — for multi-format export
Download from: https://pandoc.org/installing.html
Add to PATH after install.

---

## Install Dependencies

```powershell
# From the WORD directory
npm install
```

---

## Development Mode (live preview)

```powershell
npm run tauri:dev
```

This opens the app in development mode with hot-reload.

---

## Build .exe Installer

```powershell
npm run build:win
```

Output will be in:
- `src-tauri/target/release/bundle/msi/` → `.msi` installer
- `src-tauri/target/release/bundle/nsis/` → `.exe` installer
- `src-tauri/target/release/wordai.exe` → standalone executable

---

## Generate Icons (Required for packaging)

Install `@tauri-apps/cli` icon generator:

```powershell
# Create a 1024x1024 PNG named app-icon.png in the project root, then:
npx tauri icon app-icon.png
```

This generates all required icon sizes in `src-tauri/icons/`.

---

## Add Claude API Key

1. Launch WordAI
2. Click the **File** tab (purple button in ribbon)  
   OR click **File > Settings**
3. Enter your Anthropic API key (get one at https://console.anthropic.com)
4. Click **Save Settings**

---

## Features Overview

### Document Editing
- Full rich text editing with TipTap/ProseMirror
- Font family, size, bold, italic, underline, colors, highlight
- Bullets, numbered lists, alignment, line spacing
- Tables, images, links, code blocks
- Heading styles (H1–H3), blockquotes
- Undo/redo history

### AI Tab (requires API key)
- **Quick AI Bar**: Type any instruction → AI writes/edits in-place
- **Improve**: Enhance writing quality
- **Expand**: Add more detail
- **Summarize**: Condense content
- **Rewrite**: Transform tone/style
- **Advanced Mode**: Full multi-turn chat with streaming responses
  - Insert AI response directly into document
  - Replace selected text with AI output
  - File attachment support

### AI Detection Widget (right side)
- Scan entire document or selected text
- Shows AI-Generated / Human-Written / Mixed percentages
- Per-sentence analysis with color coding
- No API key required (uses heuristic analysis)

### File Operations
- New / Open / Save / Save As
- Export to 15+ formats (PDF, DOCX, ODT, RTF, TXT, HTML, etc.)
  - Native: HTML, TXT
  - Via Pandoc: DOCX, ODT, RTF, PDF, and more

### Layout & Design
- A4, Letter, Legal, A3, A5 page sizes
- Portrait / Landscape orientation
- Adjustable margins (Normal, Narrow, Moderate, Wide)
- Multi-column layouts
- Document themes
- Zoom 50%–200%

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl+B | Bold |
| Ctrl+I | Italic |
| Ctrl+U | Underline |
| Ctrl+Z | Undo |
| Ctrl+Y | Redo |
| Ctrl+S | Save |
| Ctrl+P | Print |

---

## Project Structure

```
WORD/
├── src/                    # React frontend
│   ├── components/
│   │   ├── TitleBar.tsx    # Custom frameless titlebar
│   │   ├── Ribbon/         # Word-like ribbon
│   │   │   ├── Ribbon.tsx
│   │   │   └── tabs/       # 10 tab components
│   │   ├── Editor/
│   │   │   ├── DocumentCanvas.tsx  # TipTap editor
│   │   │   └── Ruler.tsx
│   │   ├── AI/
│   │   │   ├── AIDetectionWidget.tsx
│   │   │   └── AIAdvancedModal.tsx
│   │   ├── FileBackstage.tsx
│   │   ├── StatusBar.tsx
│   │   └── SettingsModal.tsx
│   ├── lib/
│   │   ├── ai.ts           # Claude API client
│   │   ├── aiDetection.ts  # Heuristic AI detection
│   │   ├── tauri.ts        # Tauri API wrappers
│   │   └── extensions/     # Custom TipTap extensions
│   ├── store/appStore.ts   # Zustand state
│   └── types/index.ts
├── src-tauri/              # Rust backend
│   ├── src/lib.rs          # Tauri commands
│   ├── capabilities/       # Tauri v2 permissions
│   └── tauri.conf.json
└── SETUP.md               # This file
```

---

## Troubleshooting

**"Could not find WebView2"**: Install WebView2 Runtime from Microsoft.

**Pandoc export fails**: Install Pandoc and ensure it's on your PATH. Run `pandoc --version` to verify.

**Icons missing on build**: Run `npx tauri icon app-icon.png` with a 1024×1024 PNG.

**API errors**: Verify your API key starts with `sk-ant-` and has sufficient credits.
