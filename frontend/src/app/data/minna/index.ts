import type { MinnaLesson, MinnaLessonMeta } from './types';

export const MINNA_LESSON_COUNT = 50;

/** Shokyu I is lessons 1–25 (about N5), Shokyu II is lessons 26–50 (about N4). */
export type MinnaBook = 1 | 2;
export const minnaBookOf = (n: number): MinnaBook => (n <= 25 ? 1 : 2);
export const minnaBooks: Record<MinnaBook, { label: string; level: string; first: number; last: number }> = {
  1: { label: 'Sơ cấp I', level: 'N5', first: 1, last: 25 },
  2: { label: 'Sơ cấp II', level: 'N4', first: 26, last: 50 },
};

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
  {
    n: 26,
    title: 'Giải thích và nhờ vả lịch sự',
    titleJp: 'どう したんですか',
    focus: ['～んです', '～んですが、～て いただけませんか', 'V たら いいですか'],
  },
  {
    n: 27,
    title: 'Thể khả năng',
    titleJp: 'ふじさんが 見えます',
    focus: ['Động từ khả năng', '見えます・聞こえます', 'できます', 'しか ～ない', 'N は (đối chiếu)'],
  },
  {
    n: 28,
    title: 'Vừa… vừa… và liệt kê lý do',
    titleJp: 'ねだんも 安いし',
    focus: ['V ながら', 'V て います (thói quen)', '～し、～し', 'それで'],
  },
  {
    n: 29,
    title: 'Trạng thái và sự cố',
    titleJp: 'コピー機が こわれて います',
    focus: ['V て います (trạng thái)', 'V て しまいました', 'V て しまいます', 'どこかで・どこかに'],
  },
  {
    n: 30,
    title: 'Chuẩn bị sẵn',
    titleJp: 'いすは もう ならべて あります',
    focus: ['V て あります', 'V て おきます', 'まだ V て います', 'とか'],
  },
  {
    n: 31,
    title: 'Dự định',
    titleJp: 'N3を うけようと 思って います',
    focus: ['Thể ý chí', '～と 思って います', 'V る つもりです', 'N の 予定です'],
  },
  {
    n: 32,
    title: 'Lời khuyên và phỏng đoán',
    titleJp: 'やめた ほうが いいですよ',
    focus: ['V た ほうが いい', 'V ない ほうが いい', '～でしょう', '～かも しれません'],
  },
  {
    n: 33,
    title: 'Mệnh lệnh và nhắn lại',
    titleJp: 'がんばれ！',
    focus: ['Thể mệnh lệnh', 'Thể cấm chỉ', '～と 読みます・～という 意味です', '～と 伝えて いただけませんか'],
  },
  {
    n: 34,
    title: 'Làm theo hướng dẫn',
    titleJp: 'わたしが する とおりに',
    focus: ['V た・N の とおりに', 'V た・N の あとで', 'V て／V ないで (cách thức)', 'V ないで (thay vì)'],
  },
  {
    n: 35,
    title: 'Câu điều kiện ば',
    titleJp: '安ければ 買います',
    focus: ['Thể điều kiện ば', '～なら', '～ば ～ほど', '疑問詞 + V たら いいですか'],
  },
  {
    n: 36,
    title: 'Để… và trở nên có thể',
    titleJp: '話せるように なりました',
    focus: ['～ように (mục đích)', '～ように なります', '～ように して います', '～ように して ください'],
  },
  {
    n: 37,
    title: 'Thể bị động',
    titleJp: 'じてんしゃを ぬすまれました',
    focus: ['Thể bị động', 'N1 は N2 に V られます', 'N を V られます', 'N から・N で つくられます'],
  },
  {
    n: 38,
    title: 'Danh từ hóa bằng の',
    titleJp: 'しゃしんを とるのが すきです',
    focus: ['V るのは adj です', 'V るのが すき・上手', 'V るのを わすれました', 'V るのを しって いますか'],
  },
  {
    n: 39,
    title: 'Nguyên nhân và lý do',
    titleJp: 'ねつが あるので',
    focus: ['～て・～くて・～で (nguyên nhân)', '～ので', 'とちゅうで'],
  },
  {
    n: 40,
    title: 'Câu hỏi lồng và làm thử',
    titleJp: 'とどいたか どうか',
    focus: ['疑問詞 ～か', '～か どうか', 'V て みます', 'い-adj さ'],
  },
  {
    n: 41,
    title: 'Cho nhận với người trên',
    titleJp: '先生に いただきました',
    focus: ['いただきます・くださいます・やります', 'V て いただきます', 'V て くださいます', 'V て やります'],
  },
  {
    n: 42,
    title: 'Mục đích và công dụng',
    titleJp: 'りゅうがくする ために',
    focus: ['V る・N の ために', 'V る のに (dùng để)', 'N に (tốn, dùng cho)', 'は・も với số lượng'],
  },
  {
    n: 43,
    title: 'Có vẻ sắp… và đi rồi về',
    titleJp: 'あめが ふりそうです',
    focus: ['～そうです (dáng vẻ)', 'V て きます', 'adj そうな N'],
  },
  {
    n: 44,
    title: 'Quá… và dễ/khó làm',
    titleJp: 'からすぎます',
    focus: ['～すぎます', 'V やすい・V にくい', '～く・～に します', 'N に します'],
  },
  {
    n: 45,
    title: 'Trường hợp và trái ý',
    titleJp: 'やくそくしたのに',
    focus: ['～ばあいは', '～のに (trái với mong đợi)', 'せっかく ～のに'],
  },
  {
    n: 46,
    title: 'Thời điểm của hành động',
    titleJp: 'いま 出る ところです',
    focus: ['V る・V て いる・V た ところです', 'V た ばかりです', '～はずです'],
  },
  {
    n: 47,
    title: 'Nghe nói và có vẻ như',
    titleJp: 'たいふうが 来るそうです',
    focus: ['～そうです (truyền đạt)', '～ようです', 'こえ・おと・におい・あじが します'],
  },
  {
    n: 48,
    title: 'Thể sai khiến',
    titleJp: 'こどもに やさいを 食べさせます',
    focus: ['Thể sai khiến', 'N に V させます', 'N を V させます', 'V させて いただけませんか'],
  },
  {
    n: 49,
    title: 'Kính ngữ',
    titleJp: 'しゃちょうは いらっしゃいますか',
    focus: ['Động từ tôn kính đặc biệt', 'V れる・られる (tôn kính)', 'お V に なります', 'お V ください'],
  },
  {
    n: 50,
    title: 'Khiêm nhường ngữ',
    titleJp: 'ミンと もうします',
    focus: ['Động từ khiêm nhường đặc biệt', 'お V します', 'ご N します', 'ございます・でございます'],
  },
];

const loaders: Record<number, () => Promise<{ lessons: MinnaLesson[] }>> = {
  1: () => import('./lessons01-05'),
  2: () => import('./lessons06-10'),
  3: () => import('./lessons11-15'),
  4: () => import('./lessons16-20'),
  5: () => import('./lessons21-25'),
  6: () => import('./lessons26-30'),
  7: () => import('./lessons31-35'),
  8: () => import('./lessons36-40'),
  9: () => import('./lessons41-45'),
  10: () => import('./lessons46-50'),
};

/** Loads one lesson; lessons come in chunks of five so the list page stays small. */
export async function loadMinnaLesson(n: number): Promise<MinnaLesson | null> {
  const chunk = loaders[Math.ceil(n / 5)];
  if (!chunk) return null;
  const { lessons } = await chunk();
  return lessons.find(lesson => lesson.n === n) ?? null;
}
