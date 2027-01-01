import type { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import 'katex/dist/katex.min.css';

export interface ChapterHeading {
  index: number;
  id: string;
  title: string;
}

export function extractChapterHeadings(markdown: string): ChapterHeading[] {
  const lines = markdown.split(/\r?\n/);
  const headings: ChapterHeading[] = [];
  let inFence = false;

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    if (line.startsWith('## ')) {
      const title = line.slice(3).trim();
      const index = headings.length;
      headings.push({
        index,
        id: `chapter-sec-${index}`,
        title,
      });
    }
  }
  return headings;
}

interface Props {
  content: string;
}

export function ChapterReader({ content }: Props) {
  let h2Counter = 0;

  return (
    <article className="chapter-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          h2: ({ children }: { children?: ReactNode }) => {
            const idx = h2Counter++;
            return (
              <h2 id={`chapter-sec-${idx}`} className="chapter-h2-anchor">
                {children}
              </h2>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}
