import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export function MarkdownContent({ value, className = '' }) {
  if (!value || !String(value).trim()) {
    return <p className="text-sm text-ink-500 dark:text-ink-400">No notes yet.</p>
  }

  return (
    <div className={`markdown-content ${className}`.trim()}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{String(value)}</ReactMarkdown>
    </div>
  )
}
