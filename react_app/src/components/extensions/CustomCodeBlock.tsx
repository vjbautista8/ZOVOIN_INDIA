// src/components/extensions/CustomCodeBlock.tsx
import {
  NodeViewWrapper,
  NodeViewContent,
  ReactNodeViewRenderer,
} from '@tiptap/react'
import { CodeBlock } from '@tiptap/extension-code-block'
import { NodeViewProps } from '@tiptap/react'
// import { Extension } from '@tiptap/core'

const CodeBlockComponent: React.FC<NodeViewProps> = ({ node }) => {
  const code = node.textContent

  const handleCopy = () => {
    navigator.clipboard.writeText(code)
  }

  return (
    <NodeViewWrapper className='group relative overflow-hidden rounded bg-zinc-900 font-mono text-sm text-white'>
      <button
        onClick={handleCopy}
        className='absolute right-2 top-2 hidden items-center rounded bg-white/10 px-2 py-1 text-xs text-white group-hover:inline-flex hover:bg-white/20'
      >
        Copy
      </button>
      <pre className='overflow-x-auto whitespace-pre-wrap px-4 py-3'>
        <NodeViewContent as='code' />
      </pre>
    </NodeViewWrapper>
  )
}

const CustomCodeBlock = CodeBlock.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockComponent)
  },
})

export { CustomCodeBlock }
