'use client'

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
//   FormInput,
//   FormInputIcon,
  Heading1,
  Heading2,
//   Heading3,
//   Highlighter,
  Italic,
  List,
  ListOrdered,
  Strikethrough,
  Text,
//   TextCursorInput,
} from 'lucide-react'
// import { Toggle } from '../ui/toggle'
import { Editor } from '@tiptap/react'
import { Toggle } from '../ui/toggle'


interface MenuBarProps {
  editor: Editor | null
}

const MenuBar = ({ editor }: MenuBarProps) => {
  if (!editor) return null

  const options = [
    {
      icon: <Heading1 className='size-4' />,
      onClick: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
      pressed: editor.isActive('heading', { level: 1 }),
    },
    {
      icon: <Heading2 className='size-4' />,
      onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      pressed: editor.isActive('heading', { level: 2 }),
    },
    // {
    //   icon: <Heading3 className='size-4' />,
    //   onClick: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
    //   pressed: editor.isActive('heading', { level: 3 }),
    // },
    {
      icon: <Text className='size-4' />,
      onClick: () => editor.chain().focus().setParagraph().run(),
      pressed: editor.isActive('paragraph', { level: 3 }),
    },
    {
      icon: <Bold className='size-4' />,
      onClick: () => editor.chain().focus().toggleBold().run(),
      pressed: editor.isActive('bold'),
    },
    {
      icon: <Italic className='size-4' />,
      onClick: () => editor.chain().focus().toggleItalic().run(),
      pressed: editor.isActive('italic'),
    },
    {
      icon: <Strikethrough className='size-4' />,
      onClick: () => editor.chain().focus().toggleStrike().run(),
      pressed: editor.isActive('strike'),
    },
    {
      icon: <AlignLeft className='size-4' />,
      onClick: () => editor.chain().focus().setTextAlign('left').run(),
      pressed: editor.isActive({ textAlign: 'left' }),
    },
    {
      icon: <AlignCenter className='size-4' />,
      onClick: () => editor.chain().focus().setTextAlign('center').run(),
      pressed: editor.isActive({ textAlign: 'center' }),
    },
    {
      icon: <AlignRight className='size-4' />,
      onClick: () => editor.chain().focus().setTextAlign('right').run(),
      pressed: editor.isActive({ textAlign: 'right' }),
    },
    {
      icon: <List className='size-4' />,
      onClick: () => editor.chain().focus().toggleBulletList().run(),
      pressed: editor.isActive('bulletList'),
    },
    {
      icon: <ListOrdered className='size-4' />,
      onClick: () => editor.chain().focus().toggleOrderedList().run(),
      pressed: editor.isActive('orderedList'),
    },
    {
      icon: <Code2 className='size-4' />,
      onClick: () => editor.chain().focus().toggleCodeBlock().run(),
      pressed: editor.isActive('codeBlock'),
    },
  ]

  return (
    <div className='z-50 mb-1 space-x-2 rounded-md border bg-background p-1'>
      {options.map((option, index) => (
        <Toggle
          key={index}
          pressed={option.pressed}
          onPressedChange={() => option.onClick()}
        >
          {option.icon}
        </Toggle>
      ))}
    </div>
  )
}

export default MenuBar
