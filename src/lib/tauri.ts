export function isTauri(): boolean {
  return typeof window !== "undefined" && (
    "__TAURI_INTERNALS__" in window || "__TAURI__" in window
  );
}

export async function tauriInvoke<T>(
  command: string,
  args?: Record<string, unknown>
): Promise<T> {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(command, args);
}

export async function openFileDialog(filters?: { name: string; extensions: string[] }[]): Promise<string | null> {
  if (!isTauri()) return null;
  const { open } = await import("@tauri-apps/plugin-dialog");
  const result = await open({
    multiple: false,
    filters: filters ?? [
      { name: "Documents", extensions: ["html", "txt", "htm", "docx"] },
      { name: "All Files", extensions: ["*"] },
    ],
  });
  if (Array.isArray(result)) return result[0] ?? null;
  return result;
}

export async function saveFileDialog(
  defaultName?: string,
  filters?: { name: string; extensions: string[] }[]
): Promise<string | null> {
  if (!isTauri()) return null;
  const { save } = await import("@tauri-apps/plugin-dialog");
  return save({
    defaultPath: defaultName,
    filters: filters ?? [
      { name: "HTML Document", extensions: ["html"] },
      { name: "Plain Text", extensions: ["txt"] },
    ],
  });
}

export async function readFile(path: string): Promise<string> {
  if (isTauri()) {
    return tauriInvoke<string>("read_file", { path });
  }
  throw new Error("File reading requires Tauri runtime");
}

export async function saveFile(path: string, content: string): Promise<void> {
  if (isTauri()) {
    return tauriInvoke<void>("save_file", { path, content });
  }
  // Browser fallback: download
  const a = document.createElement("a");
  const blob = new Blob([content], { type: "text/plain" });
  a.href = URL.createObjectURL(blob);
  a.download = path.split(/[\\/]/).pop() ?? "document.txt";
  a.click();
  URL.revokeObjectURL(a.href);
}

export async function getSystemFonts(): Promise<string[]> {
  if (!isTauri()) return [];
  try {
    return await tauriInvoke<string[]>("get_system_fonts");
  } catch {
    return [];
  }
}

export async function minimizeWindow(): Promise<void> {
  if (!isTauri()) return;
  await tauriInvoke("minimize_window");
}

export async function maximizeWindow(): Promise<void> {
  if (!isTauri()) return;
  await tauriInvoke("maximize_window");
}

export async function closeWindow(): Promise<void> {
  if (!isTauri()) return;
  await tauriInvoke("close_window");
}

export async function isMaximized(): Promise<boolean> {
  if (!isTauri()) return false;
  return await tauriInvoke<boolean>("is_maximized");
}

export async function exportWithPandoc(
  htmlContent: string,
  outputPath: string,
  pandocFormat: string
): Promise<void> {
  if (!isTauri()) throw new Error("Export requires Tauri runtime");
  const tmpPath = await tauriInvoke<string>("write_temp_html", { content: htmlContent });
  await tauriInvoke<void>("export_pandoc", {
    inputPath: tmpPath,
    outputPath,
    toFormat: pandocFormat,
  });
}
