import type { MinnaLesson, MinnaLessonMeta } from './types';

export const MINNA_LESSON_COUNT = 25;

export const minnaLessons: MinnaLessonMeta[] = [
  {
    n: 1,
    title: 'Giới thiệu bản thân',
    titleJp: 'はじめまして',
    focus: ['N1 は N2 です', 'じゃありません', '～か', 'N も', 'N1 の N2'],
  },
  {
    n: 2,
    title: 'Đồ vật quanh ta',
    titleJp: 'これは なんですか',
    focus: ['これ・それ・あれ', 'この・その・あの N', 'そうです', '～か、～か'],
  },
  {
    n: 3,
    title: 'Nơi chốn và giá cả',
    titleJp: 'ここは どこですか',
    focus: ['ここ・そこ・あそこ', 'N は 場所 です', 'どこ・どちら', 'いくら'],
  },
  {
    n: 4,
    title: 'Thời gian và lịch sinh hoạt',
    titleJp: 'いま なんじですか',
    focus: ['～時～分', 'V ます・ません・ました', 'N に V', '～から～まで'],
  },
  {
    n: 5,
    title: 'Đi lại',
    titleJp: 'どこへ 行きますか',
    focus: ['場所 へ 行きます', '乗り物 で', '人 と', 'いつ', '～よ'],
  },
  {
    n: 6,
    title: 'Rủ rê và hoạt động',
    titleJp: 'いっしょに 行きませんか',
    focus: ['N を V', '場所 で V', 'V ませんか', 'V ましょう'],
  },
  {
    n: 7,
    title: 'Cho và nhận',
    titleJp: 'プレゼントを あげます',
    focus: ['道具 で V', '人 に あげます', '人 に もらいます', 'もう V ました'],
  },
  {
    n: 8,
    title: 'Miêu tả bằng tính từ',
    titleJp: 'どんな まちですか',
    focus: ['い・な 形容詞', 'とても・あまり', 'どうですか', '～が、～'],
  },
  {
    n: 9,
    title: 'Sở thích và khả năng',
    titleJp: 'なにが すきですか',
    focus: ['N が すき・じょうず', 'N が わかります', 'よく・すこし・ぜんぜん', '～から', 'どうして'],
  },
  {
    n: 10,
    title: 'Ở đâu có gì',
    titleJp: 'どこに ありますか',
    focus: ['N が あります・います', '場所 に N が', 'N は 場所 に', '上・下・中・となり', 'N1 や N2'],
  },
  {
    n: 11,
    title: 'Đếm số lượng',
    titleJp: 'いくつ ありますか',
    focus: ['つ・人・枚・台・回', '数量 + V', '期間 に ～回', 'だけ'],
  },
  {
    n: 12,
    title: 'Quá khứ và so sánh',
    titleJp: 'どちらが すきですか',
    focus: ['Quá khứ của N・tính từ', 'N1 は N2 より', 'どちらが', 'いちばん'],
  },
  {
    n: 13,
    title: 'Mong muốn',
    titleJp: 'なにが ほしいですか',
    focus: ['N が ほしい', 'V たい', 'V に 行きます', 'なにか・どこか'],
  },
  {
    n: 14,
    title: 'Nhờ vả và thể て',
    titleJp: 'てつだって ください',
    focus: ['Nhóm động từ', 'Thể て', 'V て ください', 'V て います', 'V ましょうか'],
  },
  {
    n: 15,
    title: 'Xin phép và cấm đoán',
    titleJp: 'しゃしんを とっても いいですか',
    focus: ['V ても いいです', 'V ては いけません', 'V て います (trạng thái)', 'しって います'],
  },
  {
    n: 16,
    title: 'Nối câu và chỉ đường',
    titleJp: 'どうやって 行きますか',
    focus: ['V て、V て', 'A くて・N で', 'V て から', 'N1 は N2 が A', 'どうやって'],
  },
  {
    n: 17,
    title: 'Quy định và lời khuyên',
    titleJp: 'わすれないで ください',
    focus: ['Thể ない', 'V ないで ください', 'V なければ なりません', 'V なくても いいです'],
  },
  {
    n: 18,
    title: 'Khả năng và sở thích',
    titleJp: 'ピアノが ひけますか',
    focus: ['Thể từ điển', 'V ことが できます', 'しゅみは V ことです', 'V る まえに'],
  },
  {
    n: 19,
    title: 'Trải nghiệm',
    titleJp: 'のぼった ことが ありますか',
    focus: ['Thể た', 'V た ことが あります', 'V たり、V たり', '～く・に なります'],
  },
  {
    n: 20,
    title: 'Nói chuyện thân mật',
    titleJp: 'あした ひま？',
    focus: ['Thể thông thường', 'Câu hỏi thân mật', 'Bỏ trợ từ trong văn nói', 'うん・ううん'],
  },
  {
    n: 21,
    title: 'Ý kiến và trích dẫn',
    titleJp: 'どう おもいますか',
    focus: ['～と おもいます', '～と いいます', '～でしょう？', 'N について'],
  },
  {
    n: 22,
    title: 'Bổ nghĩa cho danh từ',
    titleJp: 'わすれた かばん',
    focus: ['Mệnh đề + N', 'V る 時間・約束・用事', 'N が V (trong mệnh đề)'],
  },
  {
    n: 23,
    title: 'Khi... và hễ... thì',
    titleJp: 'ボタンを おすと…',
    focus: ['～とき', 'V る と', 'N を V (đi qua)', 'Hướng dẫn dùng máy'],
  },
  {
    n: 24,
    title: 'Làm giúp cho nhau',
    titleJp: 'みんなが たすけて くれました',
    focus: ['くれます', 'V て あげます', 'V て もらいます', 'V て くれます'],
  },
  {
    n: 25,
    title: 'Giả định',
    titleJp: 'もし あめが ふったら',
    focus: ['～たら', 'V たら (sau khi)', '～ても', 'もし・いくら'],
  },
];

const loaders: Record<number, () => Promise<{ lessons: MinnaLesson[] }>> = {
  1: () => import('./lessons01-05'),
  2: () => import('./lessons06-10'),
  3: () => import('./lessons11-15'),
  4: () => import('./lessons16-20'),
  5: () => import('./lessons21-25'),
};

/** Loads one lesson; lessons come in chunks of five so the list page stays small. */
export async function loadMinnaLesson(n: number): Promise<MinnaLesson | null> {
  const chunk = loaders[Math.ceil(n / 5)];
  if (!chunk) return null;
  const { lessons } = await chunk();
  return lessons.find(lesson => lesson.n === n) ?? null;
}
