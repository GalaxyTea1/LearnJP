import { Mountain, Swords, Trophy, PenLine } from 'lucide-react';
import { useBrowserUrl } from '../services/navigation';
import { Link } from '../utils/referenceLinks';
import { FujiClimb } from '../games/FujiClimb';
import { Duel } from '../games/Duel';
import { KanjiDaily } from '../games/KanjiDaily';
import { WeeklyBoard } from '../games/WeeklyBoard';

// /tro-choi: learning games made from the course's own kanji, words and grammar.
// ?choi= picks the game; ?thach= opens a friend's challenge; ?nhom= is a study-group invite.
const GAMES = [
  {
    key: 'phu-si',
    label: 'Chinh phục Phú Sĩ',
    icon: Mountain,
    lead: 'Chọn cấp N5–N1 và leo 15 bậc, câu hỏi khó dần theo từng chặng.',
  },
  { key: 'thach-dau', label: 'Thách đấu', icon: Swords, lead: 'Trả lời 10 câu, gửi link để bạn bè đấu lại.' },
  { key: 'kanji', label: 'Kanji mỗi ngày', icon: PenLine, lead: 'Mỗi ngày một chữ Hán, đoán âm Hán Việt qua gợi ý.' },
  { key: 'bang-xep-hang', label: 'Bảng xếp hạng', icon: Trophy, lead: 'Điểm tuần của mọi người và của nhóm học.' },
] as const;
type GameKey = (typeof GAMES)[number]['key'];

export default function GamesPage() {
  const url = new URL(useBrowserUrl());
  const challenge = url.searchParams.get('thach');
  const invite = url.searchParams.get('nhom');
  const asked = url.searchParams.get('choi') as GameKey | null;
  const game: GameKey = challenge
    ? 'thach-dau'
    : invite
      ? 'bang-xep-hang'
      : GAMES.some(g => g.key === asked)
        ? asked!
        : 'phu-si';
  const active = GAMES.find(g => g.key === game)!;

  return (
    <section className="max-w-4xl mx-auto px-6 py-10 flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Trò chơi tiếng Nhật</h1>
        <p className="text-muted-foreground">
          Ôn Kanji, từ vựng và ngữ pháp N5–N1 bằng trò chơi: leo núi Phú Sĩ, thách đấu bạn bè, đoán chữ Hán mỗi ngày.
          Chơi ngay không cần tài khoản.
        </p>
      </header>
      <nav className="flex gap-2 overflow-x-auto -mx-6 px-6 pb-1" aria-label="Chọn trò chơi">
        {GAMES.map(g => {
          const Icon = g.icon;
          const selected = g.key === game;
          return (
            <Link
              key={g.key}
              href={`/tro-choi?choi=${g.key}`}
              className={`shrink-0 flex items-center gap-2 px-4 min-h-11 rounded-full border text-sm font-semibold ${
                selected
                  ? 'border-accent bg-accent text-accent-foreground'
                  : 'border-border bg-card hover:border-foreground'
              }`}
            >
              <Icon size={16} /> {g.label}
            </Link>
          );
        })}
      </nav>
      <div id="game-area" className="flex flex-col gap-6 scroll-mt-16" aria-live="polite">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold">{active.label}</h2>
          <p className="text-sm text-muted-foreground">{active.lead}</p>
        </div>
        {game === 'phu-si' && <FujiClimb />}
        {game === 'thach-dau' && <Duel key={challenge ?? 'new'} link={challenge} />}
        {game === 'kanji' && <KanjiDaily />}
        {game === 'bang-xep-hang' && <WeeklyBoard invite={invite} />}
      </div>
    </section>
  );
}
