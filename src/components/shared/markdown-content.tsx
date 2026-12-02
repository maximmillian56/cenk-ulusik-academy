import * as React from 'react'
import { cn } from '@/lib/utils'

interface MarkdownContentProps {
  content: string | null | undefined
  className?: string
}

function renderInline(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = []
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  let key = 0

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index))
    }
    const token = match[0]
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={key++} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>
      )
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      )
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={key++}
          className="px-1.5 py-0.5 rounded-md bg-muted text-foreground font-mono text-[0.9em]"
        >
          {token.slice(1, -1)}
        </code>
      )
    }
    lastIndex = regex.lastIndex
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex))
  }
  return tokens
}

/**
 * Lightweight, XSS-safe Markdown renderer for blog posts and lesson notes.
 * Supports headings (##–####), bullet & numbered lists, blockquotes, bold, italic, and inline code.
 */
export function MarkdownContent({ content, className }: MarkdownContentProps) {
  if (!content || !content.trim()) return null

  const normalized = content.replace(/\\n/g, '\n')
  const lines = normalized.split('\n')
  const elements: React.ReactNode[] = []
  let i = 0
  let blockKey = 0

  while (i < lines.length) {
    const line = lines[i].trim()
    if (!line) {
      i++
      continue
    }

    if (line.startsWith('#### ')) {
      elements.push(
        <h4 key={blockKey++} className="font-display font-bold text-base sm:text-lg text-foreground mt-5 mb-2">
          {renderInline(line.slice(5))}
        </h4>
      )
      i++
      continue
    }

    if (line.startsWith('### ')) {
      elements.push(
        <h3 key={blockKey++} className="font-display font-bold text-lg sm:text-xl text-foreground mt-6 mb-2.5">
          {renderInline(line.slice(4))}
        </h3>
      )
      i++
      continue
    }

    if (line.startsWith('## ')) {
      elements.push(
        <h2 key={blockKey++} className="font-display font-bold text-xl sm:text-2xl text-foreground mt-7 mb-3">
          {renderInline(line.slice(3))}
        </h2>
      )
      i++
      continue
    }

    if (line.startsWith('> ')) {
      elements.push(
        <blockquote
          key={blockKey++}
          className="border-l-4 border-royal-500 pl-4 py-1 my-4 italic text-muted-foreground bg-muted/40 rounded-r-xl"
        >
          {renderInline(line.slice(2))}
        </blockquote>
      )
      i++
      continue
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''))
        i++
      }
      elements.push(
        <ul key={blockKey++} className="list-disc pl-6 space-y-1.5 my-3 text-muted-foreground">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      )
      continue
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''))
        i++
      }
      elements.push(
        <ol key={blockKey++} className="list-decimal pl-6 space-y-1.5 my-3 text-muted-foreground">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ol>
      )
      continue
    }

    const paragraphLines: string[] = [line]
    i++
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{2,4}\s|>\s|[-*]\s|\d+\.\s)/.test(lines[i].trim())
    ) {
      paragraphLines.push(lines[i].trim())
      i++
    }
    elements.push(
      <p key={blockKey++} className="text-muted-foreground leading-relaxed my-3">
        {renderInline(paragraphLines.join(' '))}
      </p>
    )
  }

  return <div className={cn('space-y-1 text-sm sm:text-base', className)}>{elements}</div>
}
