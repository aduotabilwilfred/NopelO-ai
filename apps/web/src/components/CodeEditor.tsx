"use client";

import { defaultKeymap, history, historyKeymap, indentLess, indentMore } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { HighlightStyle, bracketMatching, indentOnInput, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { EditorView, drawSelection, highlightActiveLine, keymap, lineNumbers } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { useEffect, useRef } from "react";

// Colours come from the theme tokens, so the editor follows the light/dark toggle with no extra code.
const theme = EditorView.theme({
  "&": { backgroundColor: "var(--editor)", color: "var(--ink)", fontSize: "14px", borderRadius: "12px" },
  "&.cm-focused": { outline: "3px solid var(--focus)", outlineOffset: "2px" },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.6", minHeight: "16rem", maxHeight: "26rem" },
  ".cm-content": { caretColor: "var(--ink)", padding: "12px 0" },
  ".cm-cursor": { borderLeftColor: "var(--ink)" },
  ".cm-gutters": { backgroundColor: "transparent", color: "var(--muted)", border: "none" },
  ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--line) 35%, transparent)" },
  ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--ink)" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": {
    backgroundColor: "color-mix(in srgb, var(--focus) 35%, transparent)",
  },
  ".cm-matchingBracket": { outline: "1px solid var(--muted)", backgroundColor: "transparent" },
});

const highlight = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.controlKeyword, t.definitionKeyword], color: "var(--sx-kw)" },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.definition(t.variableName)], color: "var(--sx-fn)" },
  { tag: [t.string, t.special(t.string)], color: "var(--sx-str)" },
  { tag: [t.number, t.bool, t.null], color: "var(--sx-num)" },
  { tag: [t.comment], color: "var(--sx-com)", fontStyle: "italic" },
  { tag: [t.className, t.typeName], color: "var(--sx-ty)" },
]);

type Props = {
  value: string;
  onChange: (value: string) => void;
  label: string;
  /** Scroll to the first line holding this text and put the cursor there. Used once, when it is set. */
  reveal?: string;
};

/**
 * Python editor. Tab indents, because that is what people writing Python expect.
 * So keyboard users are never trapped: press Escape, then Tab, to move on to the next control.
 */
export function CodeEditor({ value, onChange, label, reveal }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const leaveOnNextTab = useRef(false);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!host.current) return;
    const editor = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          highlightActiveLine(),
          python(),
          syntaxHighlighting(highlight),
          theme,
          keymap.of([
            {
              key: "Escape",
              run: () => {
                leaveOnNextTab.current = true;
                return true;
              },
            },
            {
              key: "Tab",
              run: (v) => {
                if (leaveOnNextTab.current) {
                  leaveOnNextTab.current = false;
                  return false; // let the browser move focus
                }
                return indentMore(v);
              },
              shift: (v) => {
                if (leaveOnNextTab.current) {
                  leaveOnNextTab.current = false;
                  return false;
                }
                return indentLess(v);
              },
            },
            ...defaultKeymap,
            ...historyKeymap,
          ]),
          EditorState.tabSize.of(4),
          indentUnit.of("    "), // Python style: four spaces, matching the starter code
          EditorView.contentAttributes.of({ "aria-label": label, spellcheck: "false", autocorrect: "off", autocapitalize: "off" }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) onChangeRef.current(update.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = editor;
    return () => {
      editor.destroy();
      view.current = null;
    };
    // The editor is created once; later `value` changes are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply changes that come from outside (restoring a past attempt, resetting to the starter).
  useEffect(() => {
    const editor = view.current;
    if (editor && editor.state.doc.toString() !== value) {
      editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: value } });
    }
  }, [value]);

  useEffect(() => {
    const editor = view.current;
    if (!editor || !reveal) return;
    const at = editor.state.doc.toString().indexOf(reveal);
    if (at < 0) return;
    // After the next paint, so the editor has been measured and knows its line heights.
    const frame = requestAnimationFrame(() => editor.dispatch({ selection: { anchor: at }, effects: EditorView.scrollIntoView(at, { y: "start", yMargin: 24 }) }));
    return () => cancelAnimationFrame(frame);
  }, [reveal]);

  return <div ref={host} data-testid="code-editor" className="overflow-hidden rounded-xl border border-line" />;
}
