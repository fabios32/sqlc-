import type { Monaco } from "@monaco-editor/react";

/** Editorfarben passend zur Oberfläche (heller bzw. dunkler IDE-Stil). */
let defined = false;

export function defineIdeThemes(monaco: Monaco) {
  if (defined) return;
  defined = true;
  monaco.editor.defineTheme("ide-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#1e1f22",
      "editorGutter.background": "#1e1f22",
      "editor.lineHighlightBackground": "#26282e",
      "editor.lineHighlightBorder": "#00000000",
      "editorLineNumber.foreground": "#5b5f66",
      "editorLineNumber.activeForeground": "#a9adb4",
      "editorIndentGuide.background1": "#2c2e33",
      "editorWidget.background": "#2b2d30",
      "editorWidget.border": "#3c3f45",
      "editorHoverWidget.background": "#2b2d30",
      "editorHoverWidget.border": "#3c3f45",
      "editorSuggestWidget.background": "#2b2d30",
      "editorSuggestWidget.border": "#3c3f45",
      "editorSuggestWidget.selectedBackground": "#2e436e",
    },
  });
  monaco.editor.defineTheme("ide-light", {
    base: "vs",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#ffffff",
      "editor.lineHighlightBackground": "#f3f5f9",
      "editor.lineHighlightBorder": "#00000000",
      "editorLineNumber.foreground": "#a3a8b0",
      "editorLineNumber.activeForeground": "#3b3f45",
      "editorWidget.background": "#f7f8fa",
      "editorWidget.border": "#dfe1e5",
      "editorHoverWidget.background": "#f7f8fa",
      "editorHoverWidget.border": "#dfe1e5",
      "editorSuggestWidget.selectedBackground": "#d4e2ff",
    },
  });
}

export const ideTheme = (dark: boolean) => (dark ? "ide-dark" : "ide-light");
