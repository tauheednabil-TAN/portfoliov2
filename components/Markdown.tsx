import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Shared markdown renderer (HTML in the source is escaped, not executed). */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-cafe space-y-3 leading-relaxed [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-cafe-300 [&_blockquote]:pl-3 [&_blockquote]:italic [&_code]:rounded [&_code]:bg-cafe-100 [&_code]:px-1 [&_code]:text-sm [&_h1]:font-display [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h3]:font-bold [&_img]:rounded-xl [&_li]:ml-5 [&_ol]:list-decimal [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-espresso [&_pre]:p-3 [&_pre]:text-cream [&_ul]:list-disc">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
