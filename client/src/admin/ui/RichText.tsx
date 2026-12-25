import { useEffect } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Code, Heading2, Heading3, Italic, Link2, List, ListOrdered, Quote, Redo2, Undo2 } from 'lucide-react';
import { useAdmin } from '../context';

export default function RichText({ value, onChange, labelId }: { value: string; onChange: (html: string) => void; labelId: string }) {
  const { t } = useAdmin();
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, protocols: ['mailto', 'tel'] } })], content: value, immediatelyRender: true,
    editorProps: { attributes: { class: 'prose', role: 'textbox', 'aria-multiline': 'true', 'aria-labelledby': labelId } },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
  });
  // The editor is rebuilt when React remounts the form; the outgoing instance has no schema left to read.
  useEffect(() => { if (editor.isDestroyed) return; if (value !== editor.getHTML() && !(value === '' && editor.isEmpty)) editor.commands.setContent(value, { emitUpdate: false }); }, [value, editor]);
  const on = useEditorState({ editor, selector: ({ editor: e }) => ({ bold: e.isActive('bold'), italic: e.isActive('italic'), h2: e.isActive('heading', { level: 2 }), h3: e.isActive('heading', { level: 3 }), ul: e.isActive('bulletList'), ol: e.isActive('orderedList'), quote: e.isActive('blockquote'), code: e.isActive('codeBlock'), link: e.isActive('link') }) });
  const c = () => editor.chain().focus();
  const link = () => {
    const href = window.prompt(t('linkPrompt'), editor.getAttributes('link').href ?? 'https://');
    if (href === null) return;
    if (!href.trim() || href.trim() === 'https://') c().extendMarkRange('link').unsetLink().run(); else c().extendMarkRange('link').setLink({ href: href.trim() }).run();
  };
  const tools = [
    [t('bold'), Bold, on.bold, () => c().toggleBold().run()], [t('italic'), Italic, on.italic, () => c().toggleItalic().run()], [t('h2'), Heading2, on.h2, () => c().toggleHeading({ level: 2 }).run()], [t('h3'), Heading3, on.h3, () => c().toggleHeading({ level: 3 }).run()],
    [t('bullets'), List, on.ul, () => c().toggleBulletList().run()], [t('numbers'), ListOrdered, on.ol, () => c().toggleOrderedList().run()], [t('quoteBlock'), Quote, on.quote, () => c().toggleBlockquote().run()], [t('code'), Code, on.code, () => c().toggleCodeBlock().run()], [t('linkBtn'), Link2, on.link, link],
    [t('undo'), Undo2, undefined, () => c().undo().run()], [t('redo'), Redo2, undefined, () => c().redo().run()],
  ] as const;
  return <div className="rich"><div className="rich-tools" role="toolbar" aria-labelledby={labelId}>{tools.map(([name, Icon, active, run]) => <button key={name} type="button" title={name} aria-label={name} aria-pressed={active} onMouseDown={(e) => e.preventDefault()} onClick={run}><Icon size={17} /></button>)}</div><EditorContent editor={editor} /></div>;
}
