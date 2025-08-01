'use client'

import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
// import MenuBar from './menu-bar'
import TextAlign from '@tiptap/extension-text-align'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import Table from '@tiptap/extension-table'
import TableCell from '@tiptap/extension-table-cell'
import TableHeader from '@tiptap/extension-table-header'
import TableRow from '@tiptap/extension-table-row'
import CodeBlock from '@tiptap/extension-code-block'
import MenuBar from './menu-bar'


interface RichTextEditorProps {
  content: string
  onChange: (content: string) => void
  canEdit?: boolean
}
const RichTextEditor = ({
  content,
  onChange,
  canEdit,
}: RichTextEditorProps) => {
    const editor = useEditor({
      editable: canEdit || false,
      extensions: [
        CodeBlock,
        Paragraph,
        Text,
        Table.configure({
          resizable: true,
        }),
        TableRow,
        TableHeader,
        TableCell,
        StarterKit.configure({
          codeBlock: false, // disable default code block
          bulletList: {
            HTMLAttributes: {
              class: 'list-disc ml-3',
            },
          },
          orderedList: {
            HTMLAttributes: {
              class: 'list-decimal ml-3',
            },
          },
        }),
        TextAlign.configure({
          types: ['heading', 'paragraph'],
        }),
        
      ],
      content: content,
      editorProps: {
        attributes: {
          class: `min-h-[100px] max-h-[300px] overflow-y-auto mt-2 rounded-md bg-muted px-4 py-2 text-sm text-foreground outline-none focus:outline-none focus:ring-0 focus:border-none prose dark:prose-invert prose-sm`,
        },
      },
      onUpdate: ({ editor }) => {
        // console.log(editor.getHTML());
        onChange(editor.getHTML())
      },
    })
    
      return (
        <div className='mb-2 '>
          {canEdit && <MenuBar editor={editor} />}
          <div className='overflow-auto border-none text-sm font-normal'>
            <EditorContent editor={editor}/>
          </div>
        </div>
      )
}


export default RichTextEditor