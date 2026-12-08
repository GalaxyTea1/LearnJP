import { rubyParts } from '../../data/minna/text';

/** Japanese text with {漢字|かんじ} readings shown as furigana (or hidden). */
export function Ruby({
  text,
  furigana = true,
  className = '',
}: {
  text: string;
  furigana?: boolean;
  className?: string;
}) {
  return (
    <span lang="ja" className={className} style={{ fontFamily: 'var(--font-jp)' }}>
      {rubyParts(text).map((part, index) =>
        part.reading && furigana ? (
          <ruby key={index}>
            {part.text}
            <rt className="text-[0.55em] font-normal text-muted-foreground">{part.reading}</rt>
          </ruby>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </span>
  );
}
