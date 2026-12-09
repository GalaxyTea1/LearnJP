import type { MinnaLesson } from './types';

export const lessons: MinnaLesson[] = [
  {
    n: 36,
    vocab: [
      ['届きます', 'とどきます', 'được gửi đến', 'v'],
      ['出ます', 'でます', 'tham gia (thi đấu)', 'v'],
      ['打ちます', 'うちます', 'gõ (bàn phím)', 'v'],
      ['貯めます', 'ためます', 'để dành', 'v'],
      ['太ります', 'ふとります', 'béo lên', 'v'],
      ['やせます', '', 'gầy đi', 'v'],
      ['過ぎます', 'すぎます', 'quá, trôi qua', 'v'],
      ['慣れます', 'なれます', 'quen', 'v'],
      ['硬い', 'かたい', 'cứng', 'a'],
      ['柔らかい', 'やわらかい', 'mềm', 'a'],
      ['電子～', 'でんし～', '～ điện tử', 'n'],
      ['健康', 'けんこう', 'sức khỏe', 'n'],
      ['発音', 'はつおん', 'phát âm', 'n'],
      ['毎週', 'まいしゅう', 'hằng tuần', 'n'],
      ['必ず', 'かならず', 'nhất định, chắc chắn', 'adv'],
      ['絶対に', 'ぜったいに', 'tuyệt đối', 'adv'],
      ['できるだけ', '', 'cố gắng hết mức có thể', 'adv'],
      ['ほとんど', '', 'hầu hết', 'adv'],
      ['だんだん', '', 'dần dần', 'adv'],
      ['やっと', '', 'cuối cùng thì', 'adv'],
    ],
    grammar: [
      {
        pattern: 'V1 る／V1 ない ように、V2',
        meaning: 'Để (có thể) V1 / để không V1, thì làm V2',
        explain:
          'V2 là hành động có chủ ý nhằm đạt trạng thái V1. V1 thường là động từ không chủ ý: động từ khả năng, わかります, 見えます, なります hoặc thể phủ định.\nKhác ために (bài 42) đi với động từ chủ ý.',
        examples: [
          [
            '{早|はや}く {泳|およ}げるように、{毎日|まいにち} {練習|れんしゅう}して います。',
            'Tôi luyện tập mỗi ngày để có thể sớm bơi được.',
          ],
          ['{忘|わす}れないように、メモして ください。', 'Hãy ghi lại để không quên.'],
        ],
      },
      {
        pattern: 'V る ように なります',
        meaning: 'Trở nên có thể V / bắt đầu V (thay đổi dần)',
        explain: 'Diễn tả sự thay đổi năng lực hay thói quen. Phủ định: V なく なりました (không còn làm nữa).',
        examples: [
          [
            'やっと {日本語|にほんご}で {電話|でんわ}が できるように なりました。',
            'Cuối cùng tôi đã có thể gọi điện bằng tiếng Nhật.',
          ],
          ['{最近|さいきん}、あまり テレビを {見|み}なく なりました。', 'Dạo này tôi không còn xem TV mấy nữa.'],
        ],
      },
      {
        pattern: 'V る／V ない ように して います',
        meaning: 'Cố gắng (thường xuyên) làm / không làm V',
        explain: 'Thói quen do bản thân nỗ lực duy trì.',
        examples: [
          ['{毎朝|まいあさ} {野菜|やさい}を {食|た}べるように して います。', 'Tôi cố gắng sáng nào cũng ăn rau.'],
          ['{夜|よる} {遅|おそ}く {食|た}べないように して います。', 'Tôi cố gắng không ăn khuya.'],
        ],
      },
      {
        pattern: 'V る／V ない ように して ください',
        meaning: 'Xin hãy cố gắng làm / không làm V',
        explain: 'Lời yêu cầu nhẹ nhàng, gián tiếp hơn ～て ください. Không dùng cho việc làm ngay tại chỗ.',
        examples: [
          [
            'あしたは {必|かなら}ず ９{時|じ}までに {来|く}るように して ください。',
            'Ngày mai nhất định hãy đến trước 9 giờ nhé.',
          ],
        ],
      },
    ],
    kaiwa: {
      title: 'Bí quyết học kanji',
      context: 'Chị Tanaka khen Minh dạo này đọc được nhiều kanji. Minh kể cách mình học.',
      lines: [
        [
          'たなか',
          'ミンさん、さいきん {漢字|かんじ}が よく {読|よ}めるように なりましたね。',
          'Minh này, dạo này em đọc kanji giỏi lên nhiều nhỉ.',
        ],
        [
          'ミン',
          'ありがとう ございます。{毎日|まいにち} ５つずつ {覚|おぼ}えるように して いるんです。',
          'Em cảm ơn chị. Em cố gắng ngày nào cũng nhớ 5 chữ.',
        ],
        ['たなか', 'えらいですね。どうやって {覚|おぼ}えて いるんですか。', 'Giỏi quá. Em nhớ bằng cách nào?'],
        [
          'ミン',
          '{忘|わす}れないように、{電車|でんしゃ}の {中|なか}で スマホの アプリで {復習|ふくしゅう}して います。',
          'Để không quên, em ôn bằng ứng dụng trên điện thoại khi ngồi tàu.',
        ],
        [
          'たなか',
          'なるほど。わたしも {英語|えいご}が {話|はな}せるように なりたいんですが、なかなか…',
          'Ra vậy. Chị cũng muốn nói được tiếng Anh mà mãi chẳng được…',
        ],
        [
          'ミン',
          'できるだけ {毎日|まいにち} すこしずつ {聞|き}くように したら どうですか。',
          'Chị thử cố gắng mỗi ngày nghe một chút xem sao ạ.',
        ],
        ['たなか', 'そうですね。あしたから {始|はじ}めます！', 'Đúng nhỉ. Từ mai chị bắt đầu!'],
      ],
    },
    listening: {
      title: 'Lời dặn của bác sĩ',
      lines: [
        ['いしゃ', 'かぜですね。くすりを {出|だ}します。', 'Cảm rồi. Tôi kê thuốc nhé.'],
        [
          'いしゃ',
          'よく {眠|ねむ}れるように、きょうは {早|はや}く {寝|ね}て ください。',
          'Để ngủ ngon, hôm nay hãy ngủ sớm.',
        ],
        [
          'いしゃ',
          'それから、しばらく お{酒|さけ}を {飲|の}まないように して ください。',
          'Ngoài ra, một thời gian hãy cố đừng uống rượu.',
        ],
        ['かんじゃ', 'はい、わかりました。', 'Vâng, tôi hiểu rồi.'],
      ],
      questions: [
        {
          q: '医者は きょう どう するように 言いましたか。',
          options: ['早く 寝る', '運動する', 'たくさん 食べる'],
          answer: 0,
          explain: 'きょうは 早く 寝て ください.',
        },
        {
          q: 'しばらく なにを しないように しますか。',
          options: ['お風呂に 入る', 'お酒を 飲む', '会社へ 行く'],
          answer: 1,
          explain: 'お酒を 飲まないように して ください.',
        },
      ],
    },
    practice: [
      {
        q: 'よく 聞こえる（　）、前の 席に 座りました。',
        options: ['ように', 'ために', 'のに'],
        answer: 0,
        explain: '聞こえる là động từ không chủ ý → ように.',
      },
      {
        q: '風邪を ひかない（　）、マスクを します。',
        options: ['ように', 'ために', 'ながら'],
        answer: 0,
        explain: 'Thể phủ định + ように.',
      },
      {
        q: '日本に 来て、納豆が 食べられる（　）。',
        options: ['ように なりました', 'ように して います', 'ように します'],
        answer: 0,
        explain: 'Thay đổi năng lực: ～ように なりました.',
      },
      {
        q: '毎日 30分 歩く（　）。（cố gắng thường xuyên）',
        options: ['ように なります', 'ように して います', 'ように 見えます'],
        answer: 1,
        explain: 'Nỗ lực duy trì: ～ように して います.',
      },
      {
        q: '最近 忙しくて、本を 読ま（　）なりました。',
        options: ['なく', 'ないで', 'ないように'],
        answer: 0,
        explain: 'Không còn: V なく なりました.',
      },
      {
        q: '時間に 遅れない ように（　）。',
        options: ['して ください', 'なって ください', 'あって ください'],
        answer: 0,
        explain: 'Yêu cầu: ～ように して ください.',
      },
    ],
    order: [
      { vi: 'Tôi ghi chép để không quên.', tokens: ['忘れないように、', 'メモを', 'します。'] },
      { vi: 'Tôi đã có thể đi xe đạp.', tokens: ['自転車に', '乗れるように', 'なりました。'] },
      { vi: 'Tôi cố gắng không thức khuya.', tokens: ['夜', '遅くまで', '起きて いないように', 'して います。'] },
    ],
  },
  {
    n: 37,
    vocab: [
      ['ほめます', '', 'khen', 'v'],
      ['しかります', '', 'mắng', 'v'],
      ['誘います', 'さそいます', 'rủ, mời', 'v'],
      ['頼みます', 'たのみます', 'nhờ', 'v'],
      ['注意します', 'ちゅういします', 'nhắc nhở', 'v'],
      ['踏みます', 'ふみます', 'giẫm lên', 'v'],
      ['盗みます', 'ぬすみます', 'lấy cắp', 'v'],
      ['壊します', 'こわします', 'làm hỏng', 'v'],
      ['汚します', 'よごします', 'làm bẩn', 'v'],
      ['発見します', 'はっけんします', 'phát hiện', 'v'],
      ['設計します', 'せっけいします', 'thiết kế', 'v'],
      ['発明します', 'はつめいします', 'phát minh', 'v'],
      ['輸出します', 'ゆしゅつします', 'xuất khẩu', 'v'],
      ['輸入します', 'ゆにゅうします', 'nhập khẩu', 'v'],
      ['翻訳します', 'ほんやくします', 'dịch (văn bản)', 'v'],
      ['米', 'こめ', 'gạo', 'n'],
      ['原料', 'げんりょう', 'nguyên liệu thô', 'n'],
      ['世界中', 'せかいじゅう', 'khắp thế giới', 'n'],
      ['昔', 'むかし', 'ngày xưa', 'n'],
      ['～によって', '', 'bởi ～', 'exp'],
    ],
    grammar: [
      {
        pattern: 'Thể bị động（受身形）',
        meaning: 'Bị / được làm V',
        explain:
          'Nhóm I: đổi âm い thành あ + れます: かきます → かかれます, いいます → いわれます.\nNhóm II: bỏ ます thêm られます: ほめます → ほめられます.\nNhóm III: します → されます, きます → こられます.\nĐộng từ bị động chia như nhóm II.',
        examples: [['わたしは {先生|せんせい}に ほめられました。', 'Tôi được thầy khen.']],
      },
      {
        pattern: 'N1（người）は N2 に V られます',
        meaning: 'N1 bị / được N2 làm V',
        explain: 'Người chịu tác động làm chủ ngữ, người thực hiện đi với に.',
        examples: [
          ['{子|こ}どもの とき、よく {母|はは}に しかられました。', 'Hồi nhỏ tôi hay bị mẹ mắng.'],
          ['{山下|やました}さんに {飲|の}み{会|かい}に {誘|さそ}われました。', 'Tôi được anh Yamashita rủ đi nhậu.'],
        ],
      },
      {
        pattern: 'N1 は N2 に N3 を V られます',
        meaning: 'N1 bị N2 làm V vào N3 (vật của mình)',
        explain: 'Thường diễn tả cảm giác phiền toái của người bị ảnh hưởng.',
        examples: [
          ['{電車|でんしゃ}で {足|あし}を {踏|ふ}まれました。', 'Tôi bị giẫm vào chân trên tàu.'],
          ['{弟|おとうと}に パソコンを {壊|こわ}されました。', 'Tôi bị em trai làm hỏng máy tính.'],
        ],
      },
      {
        pattern: 'N（vật, sự việc）が／は V られます',
        meaning: 'N được làm V (không cần nêu người làm)',
        explain: 'Dùng khi nói về sự việc mang tính khách quan, không quan trọng ai làm.',
        examples: [
          [
            'この {町|まち}では {毎年|まいとし} {夏|なつ}に {祭|まつ}りが {開|ひら}かれます。',
            'Ở thị trấn này năm nào cũng tổ chức lễ hội vào mùa hè.',
          ],
        ],
      },
      {
        pattern: 'N は（người）に よって V られます',
        meaning: 'N được (ai) làm ra — sáng tác, phát minh, xây dựng',
        explain: 'Với các động từ tạo ra: かきます, はつめいします, せっけいします, dùng によって thay cho に.',
        examples: [
          [
            'この {建物|たてもの}は {有名|ゆうめい}な {建築家|けんちくか}に よって {設計|せっけい}されました。',
            'Tòa nhà này được thiết kế bởi một kiến trúc sư nổi tiếng.',
          ],
        ],
      },
      {
        pattern: 'N から／N で つくられます',
        meaning: 'Được làm từ N',
        explain: 'から: nguyên liệu biến đổi hẳn (bia từ lúa mạch). で: chất liệu còn nhìn thấy được (bàn bằng gỗ).',
        examples: [['お{酒|さけ}は {米|こめ}から つくられます。', 'Rượu sake được làm từ gạo.']],
      },
    ],
    kaiwa: {
      title: 'Một ngày xui xẻo',
      context: 'Minh đến công ty với vẻ mặt mệt mỏi. Anh Yamashita hỏi chuyện.',
      lines: [
        ['やました', 'ミンさん、げんきが ないですね。', 'Minh, trông em không được vui nhỉ.'],
        [
          'ミン',
          'きょうは ついて いないんです。{朝|あさ}、{駅|えき}で {自転車|じてんしゃ}を {盗|ぬす}まれて しまって…',
          'Hôm nay em xui quá. Sáng nay em bị mất cắp xe đạp ở ga…',
        ],
        ['やました', 'えっ、たいへんでしたね。', 'Hả, khổ thân em.'],
        [
          'ミン',
          'それで {急|いそ}いで {電車|でんしゃ}に {乗|の}ったら、こんどは {足|あし}を {踏|ふ}まれました。',
          'Thế là em vội lên tàu, rồi lại bị người ta giẫm vào chân.',
        ],
        ['やました', 'それは ひどいですね。', 'Tệ thật.'],
        [
          'ミン',
          'でも、さっき {部長|ぶちょう}に レポートを ほめられたんです。',
          'Nhưng lúc nãy em được trưởng phòng khen bản báo cáo.',
        ],
        [
          'やました',
          'よかったじゃないですか。きょうは {昼|ひる}ごはん、ごちそうしますよ。',
          'Tốt quá còn gì. Hôm nay anh mời em ăn trưa nhé.',
        ],
      ],
    },
    listening: {
      title: 'Hướng dẫn tham quan',
      lines: [
        ['ガイド', 'みなさん、こちらが {金閣寺|きんかくじ}です。', 'Thưa quý khách, đây là chùa Kinkakuji.'],
        [
          'ガイド',
          'この お{寺|てら}は １４{世紀|せいき}に {建|た}てられました。',
          'Ngôi chùa này được xây vào thế kỷ 14.',
        ],
        [
          'ガイド',
          'いまは {世界中|せかいじゅう}の {人|ひと}が {見|み}に {来|き}ます。',
          'Giờ đây người khắp thế giới đến tham quan.',
        ],
      ],
      questions: [
        {
          q: 'この お寺は いつ 建てられましたか。',
          options: ['12世紀', '14世紀', '16世紀'],
          answer: 1,
          explain: '１４世紀に 建てられました.',
        },
        {
          q: 'どんな 人が 見に 来ますか。',
          options: ['京都の 人だけ', '世界中の 人', '学生だけ'],
          answer: 1,
          explain: '世界中の 人が 見に 来ます.',
        },
      ],
    },
    practice: [
      {
        q: '「呼びます」の 受身形は どれですか。',
        options: ['よばれます', 'よびられます', 'よべます'],
        answer: 0,
        explain: 'び → ば + れます.',
      },
      {
        q: '「言います」の 受身形は どれですか。',
        options: ['いいられます', 'いわれます', 'いえます'],
        answer: 1,
        explain: 'い → わ + れます.',
      },
      {
        q: 'わたしは 先生（　）質問されました。',
        options: ['が', 'に', 'を'],
        answer: 1,
        explain: 'Người thực hiện đi với に.',
      },
      {
        q: 'となりの 人に 足（　）踏まれました。',
        options: ['が', 'を', 'に'],
        answer: 1,
        explain: 'N1 は N2 に N3 を V られます.',
      },
      {
        q: 'この 小説は 夏目漱石（　）書かれました。',
        options: ['から', 'に よって', 'で'],
        answer: 1,
        explain: 'Tác phẩm sáng tác: ～に よって.',
      },
      {
        q: 'ワインは ぶどう（　）作られます。',
        options: ['で', 'から', 'に'],
        answer: 1,
        explain: 'Nguyên liệu biến đổi: から.',
      },
    ],
    order: [
      { vi: 'Tôi bị mẹ mắng.', tokens: ['わたしは', '母に', 'しかられました。'] },
      { vi: 'Tôi bị ai đó lấy mất ví.', tokens: ['だれかに', '財布を', '盗まれました。'] },
      { vi: 'Chiếc xe này được xuất khẩu đi khắp thế giới.', tokens: ['この 車は', '世界中に', '輸出されて います。'] },
    ],
  },
  {
    n: 38,
    vocab: [
      ['参加します', 'さんかします', 'tham gia', 'v'],
      ['育てます', 'そだてます', 'nuôi dạy, trồng', 'v'],
      ['運びます', 'はこびます', 'vận chuyển, mang', 'v'],
      ['入院します', 'にゅういんします', 'nhập viện', 'v'],
      ['退院します', 'たいいんします', 'xuất viện', 'v'],
      ['入れます', 'いれます', 'bật (công tắc)', 'v'],
      ['切ります', 'きります', 'tắt (công tắc)', 'v'],
      ['掛けます', 'かけます', 'khóa', 'v'],
      ['気持ちが いい', 'きもちが いい', 'dễ chịu', 'exp'],
      ['気持ちが 悪い', 'きもちが わるい', 'khó chịu', 'exp'],
      ['大きな', 'おおきな', 'to lớn', 'a'],
      ['小さな', 'ちいさな', 'nhỏ', 'a'],
      ['赤ちゃん', 'あかちゃん', 'em bé', 'n'],
      ['小学校', 'しょうがっこう', 'trường tiểu học', 'n'],
      ['中学校', 'ちゅうがっこう', 'trường cấp hai', 'n'],
      ['駅前', 'えきまえ', 'trước ga', 'n'],
      ['海岸', 'かいがん', 'bờ biển', 'n'],
      ['工場', 'こうじょう', 'nhà máy', 'n'],
      ['村', 'むら', 'làng', 'n'],
      ['かな', '', 'chữ kana', 'n'],
      ['写真を 撮ります', 'しゃしんを とります', 'chụp ảnh', 'v'],
    ],
    grammar: [
      {
        pattern: 'V る の は adj です',
        meaning: 'Việc V thì …',
        explain:
          'の biến động từ (cụm động từ) thành danh từ để làm chủ đề. Tính từ hay đi kèm: むずかしい, たのしい, たいへん, きけん, 気持ちが いい.',
        examples: [
          [
            '{朝|あさ} {海岸|かいがん}を {散歩|さんぽ}するのは {気持|きも}ちが いいです。',
            'Đi dạo bờ biển buổi sáng thật dễ chịu.',
          ],
          ['ひとりで {外国|がいこく}に {住|す}むのは たいへんです。', 'Sống một mình ở nước ngoài thật vất vả.'],
        ],
      },
      {
        pattern: 'V る の が adj です',
        meaning: 'Thích / giỏi / kém việc V',
        explain: 'Dùng với すき, きらい, じょうず, へた, はやい, おそい.',
        examples: [
          ['わたしは {写真|しゃしん}を {撮|と}るのが {好|す}きです。', 'Tôi thích chụp ảnh.'],
          ['{田中|たなか}さんは {歩|ある}くのが {速|はや}いです。', 'Chị Tanaka đi bộ nhanh.'],
        ],
      },
      {
        pattern: 'V る の を 忘れました',
        meaning: 'Quên (không) làm V',
        explain: 'Quên làm một việc lẽ ra phải làm.',
        examples: [['かぎを {掛|か}けるのを {忘|わす}れました。', 'Tôi quên khóa cửa.']],
      },
      {
        pattern: 'Thể thông thường + の を 知って いますか',
        meaning: 'Bạn có biết (chuyện) … không?',
        explain: 'Hỏi người nghe có biết một sự việc không. Danh từ, な-adj: だ → な.',
        examples: [
          [
            '{鈴木|すずき}さんが {入院|にゅういん}したのを {知|し}って いますか。',
            'Bạn có biết anh Suzuki đã nhập viện không?',
          ],
        ],
      },
      {
        pattern: 'Thể thông thường + の は N です',
        meaning: 'Cái mà … là N (nhấn mạnh)',
        explain: 'Đưa thông tin cần nhấn mạnh xuống cuối câu.',
        examples: [
          [
            'わたしが {生|う}まれたのは {北|きた}の {小|ちい}さな {村|むら}です。',
            'Nơi tôi sinh ra là một ngôi làng nhỏ ở phía bắc.',
          ],
        ],
      },
    ],
    kaiwa: {
      title: 'Dọn nhà cho Lan',
      context: 'Lan chuyển nhà. Minh và Kenta đến giúp khuân đồ.',
      lines: [
        [
          'ラン',
          'きょうは ありがとう。ひとりで {運|はこ}ぶのは むりだったから、たすかりました。',
          'Cảm ơn hai bạn hôm nay. Tự mình khuân thì không nổi, đỡ cho tớ quá.',
        ],
        [
          'けんた',
          'いいよ。{荷物|にもつ}を {運|はこ}ぶのは とくいだから。',
          'Không sao. Khuân đồ là sở trường của tớ mà.',
        ],
        ['ミン', 'ランさん、この {植物|しょくぶつ}は どこに {置|お}く？', 'Lan ơi, cái chậu cây này để đâu?'],
        [
          'ラン',
          'ベランダに おねがい。{植物|しょくぶつ}を {育|そだ}てるのが {好|す}きなんです。',
          'Để ngoài ban công giúp tớ. Tớ thích trồng cây lắm.',
        ],
        ['けんた', 'あれ、ガスは もう {使|つか}える？', 'Ơ, ga dùng được chưa?'],
        [
          'ラン',
          'あっ、ガス{会社|がいしゃ}に {電話|でんわ}するのを {忘|わす}れて いました！',
          'Á, tớ quên gọi cho công ty ga rồi!',
        ],
        [
          'ミン',
          'だいじょうぶ。きょうは {外|そと}で {食|た}べよう。{駅前|えきまえ}に {新|あたら}しい ラーメン{屋|や}が できたのを {知|し}って る？',
          'Không sao. Hôm nay ăn ở ngoài đi. Cậu có biết trước ga mới mở quán ramen không?',
        ],
      ],
    },
    listening: {
      title: 'Giới thiệu bản thân trong lớp',
      lines: [
        [
          'A',
          'はじめまして。キムです。わたしが {生|う}まれたのは ソウルの {近|ちか}くの {小|ちい}さな {町|まち}です。',
          'Xin chào. Tôi là Kim. Nơi tôi sinh ra là một thị trấn nhỏ gần Seoul.',
        ],
        [
          'A',
          '{料理|りょうり}を {作|つく}るのが {好|す}きです。でも、{作|つく}るのは {速|はや}くないです。',
          'Tôi thích nấu ăn. Nhưng nấu không nhanh lắm.',
        ],
        [
          'A',
          'みなさんと {話|はな}すのを {楽|たの}しみに して います。',
          'Tôi rất mong được nói chuyện với mọi người.',
        ],
      ],
      questions: [
        {
          q: 'キムさんが 生まれたのは どこですか。',
          options: ['ソウル', 'ソウルの 近くの 町', '東京'],
          answer: 1,
          explain: '生まれたのは ソウルの 近くの 小さな 町です.',
        },
        {
          q: 'キムさんは なにを するのが 好きですか。',
          options: ['料理を 作る', '写真を 撮る', 'スポーツを する'],
          answer: 0,
          explain: '料理を 作るのが 好きです.',
        },
      ],
    },
    practice: [
      { q: '絵を かく（　）好きです。', options: ['のが', 'のは', 'のを'], answer: 0, explain: 'すき đi với のが.' },
      {
        q: '一人で 夜 歩く（　）危ないです。',
        options: ['のが', 'のは', 'のを'],
        answer: 1,
        explain: 'Chủ đề + tính từ: のは.',
      },
      {
        q: '電気を 消す（　）忘れました。',
        options: ['のが', 'のは', 'のを'],
        answer: 2,
        explain: '～のを 忘れました.',
      },
      {
        q: '田中さんが 結婚した（　）知って いますか。',
        options: ['のを', 'のが', 'のは'],
        answer: 0,
        explain: '～のを 知って いますか.',
      },
      {
        q: '田中さんが 元気（　）のを 聞いて、安心しました。',
        options: ['だ', 'な', 'の'],
        answer: 1,
        explain: 'な-adj trước の: だ → な.',
      },
      {
        q: 'わたしが 好きな（　）は 春です。',
        options: ['の', 'のが', 'のを'],
        answer: 0,
        explain: '～のは N です: cái tôi thích là mùa xuân.',
      },
    ],
    order: [
      { vi: 'Tôi thích nghe nhạc.', tokens: ['わたしは', '音楽を 聞くのが', '好きです。'] },
      { vi: 'Tôi quên mang ô.', tokens: ['傘を', '持って くるのを', '忘れました。'] },
      { vi: 'Nuôi dạy con cái thật vất vả.', tokens: ['子どもを', '育てるのは', 'たいへんです。'] },
    ],
  },
  {
    n: 39,
    vocab: [
      ['答えます', 'こたえます', 'trả lời', 'v'],
      ['倒れます', 'たおれます', 'đổ, ngã', 'v'],
      ['通ります', 'とおります', 'đi qua', 'v'],
      ['死にます', 'しにます', 'chết', 'v'],
      ['びっくりします', '', 'giật mình', 'v'],
      ['がっかりします', '', 'thất vọng', 'v'],
      ['安心します', 'あんしんします', 'yên tâm', 'v'],
      ['けんかします', '', 'cãi nhau', 'v'],
      ['離婚します', 'りこんします', 'ly hôn', 'v'],
      ['複雑［な］', 'ふくざつ［な］', 'phức tạp', 'a'],
      ['邪魔［な］', 'じゃま［な］', 'vướng víu, phiền', 'a'],
      ['恥ずかしい', 'はずかしい', 'xấu hổ', 'a'],
      ['寂しい', 'さびしい', 'buồn, cô đơn', 'a'],
      ['地震', 'じしん', 'động đất', 'n'],
      ['台風', 'たいふう', 'bão', 'n'],
      ['火事', 'かじ', 'hỏa hoạn', 'n'],
      ['事故', 'じこ', 'tai nạn', 'n'],
      ['お見合い', 'おみあい', 'xem mắt', 'n'],
      ['途中で', 'とちゅうで', 'giữa chừng, trên đường', 'adv'],
      ['ニュース', '', 'tin tức', 'n'],
    ],
    grammar: [
      {
        pattern: '～て／～くて／～で、～ (nguyên nhân)',
        meaning: 'Vì … nên (cảm xúc, trạng thái)',
        explain:
          'Vế trước là nguyên nhân, vế sau là cảm xúc (びっくりしました, こまりました, うれしい…) hoặc trạng thái không chủ ý (できません, わかりません). Vế sau không dùng ý chí, mệnh lệnh, rủ rê.\nĐộng từ: V て. い-adj: ～くて. な-adj, N: ～で.',
        examples: [
          ['ニュースを {聞|き}いて、びっくりしました。', 'Nghe tin mà tôi giật mình.'],
          ['この {問題|もんだい}は {複雑|ふくざつ}で、わかりません。', 'Bài này phức tạp quá nên tôi không hiểu.'],
          ['{地震|じしん}で ビルが {倒|たお}れました。', 'Tòa nhà bị đổ vì động đất.'],
        ],
      },
      {
        pattern: 'Thể thông thường + ので、～',
        meaning: 'Vì … nên …',
        explain:
          'Nêu lý do một cách khách quan, nhẹ nhàng, lịch sự hơn から. Danh từ, な-adj: だ → な (びょうきなので). Hay dùng khi xin phép, giải thích.',
        examples: [
          [
            '{用事|ようじ}が あるので、{早|はや}く {帰|かえ}っても いいですか。',
            'Vì có việc bận nên tôi về sớm được không ạ?',
          ],
          ['{日曜日|にちようび}なので、{銀行|ぎんこう}は {休|やす}みです。', 'Vì là Chủ nhật nên ngân hàng nghỉ.'],
        ],
      },
      {
        pattern: 'V る・N の + 途中で',
        meaning: 'Trên đường / giữa chừng khi …',
        explain: 'Chỉ thời điểm hay địa điểm giữa lúc đang di chuyển hoặc đang làm gì.',
        examples: [
          [
            '{会社|かいしゃ}へ {来|く}る {途中|とちゅう}で、{事故|じこ}を {見|み}ました。',
            'Trên đường đến công ty tôi đã thấy một vụ tai nạn.',
          ],
        ],
      },
    ],
    kaiwa: {
      title: 'Đến muộn vì bão',
      context: 'Sáng có bão, tàu chạy chậm. Minh gọi điện cho chị Tanaka.',
      lines: [
        [
          'ミン',
          'もしもし、ミンです。すみません。{台風|たいふう}で {電車|でんしゃ}が {止|と}まって しまって…',
          'A lô, Minh đây ạ. Xin lỗi chị. Vì bão nên tàu dừng mất rồi…',
        ],
        ['たなか', 'だいじょうぶですか。いま どこですか。', 'Em có sao không? Giờ em đang ở đâu?'],
        [
          'ミン',
          '{会社|かいしゃ}へ {行|い}く {途中|とちゅう}の {駅|えき}です。１０{時|じ}の {会議|かいぎ}に {間|ま}に{合|あ}わないので、さきに {始|はじ}めて いただけませんか。',
          'Em đang ở ga trên đường đến công ty. Em không kịp cuộc họp lúc 10 giờ, chị cứ bắt đầu trước được không ạ?',
        ],
        ['たなか', 'わかりました。{部長|ぶちょう}に {伝|つた}えて おきます。', 'Được rồi. Chị sẽ báo trưởng phòng.'],
        [
          'ミン',
          'ありがとう ございます。{資料|しりょう}は メールで {送|おく}ったので、{見|み}て ください。',
          'Em cảm ơn chị. Tài liệu em đã gửi qua email rồi, chị xem giúp em.',
        ],
        [
          'たなか',
          'はい。むりを しないで、{気|き}を つけて {来|き}て くださいね。',
          'Ừ. Đừng cố quá, đi cẩn thận nhé.',
        ],
        [
          'ミン',
          '（あとで）{遅|おく}れて、{申|もう}し{訳|わけ}ありませんでした。',
          '(Sau đó) Em xin lỗi vì đến muộn ạ.',
        ],
      ],
    },
    listening: {
      title: 'Bản tin',
      lines: [
        [
          'A',
          'きのうの {夜|よる}、{駅前|えきまえ}の ビルで {火事|かじ}が ありました。',
          'Tối hôm qua có hỏa hoạn ở tòa nhà trước ga.',
        ],
        [
          'A',
          'すぐ {消|け}されたので、けがを した {人|ひと}は いませんでした。',
          'Vì được dập tắt ngay nên không có ai bị thương.',
        ],
        [
          'A',
          '{火事|かじ}で {電車|でんしゃ}が ３０{分|ぷん} {遅|おく}れました。',
          'Vì hỏa hoạn mà tàu bị trễ 30 phút.',
        ],
      ],
      questions: [
        {
          q: 'どこで 火事が ありましたか。',
          options: ['駅の 中', '駅前の ビル', '学校'],
          answer: 1,
          explain: '駅前の ビルで 火事が ありました.',
        },
        {
          q: '電車は どのくらい 遅れましたか。',
          options: ['10分', '30分', '1時間'],
          answer: 1,
          explain: '電車が ３０分 遅れました.',
        },
      ],
    },
    practice: [
      {
        q: '試験に 落ち（　）、がっかりしました。',
        options: ['て', 'ないで', 'たら'],
        answer: 0,
        explain: 'Nguyên nhân + cảm xúc: V て.',
      },
      {
        q: 'この 部屋は 狭（　）、みんなが 入れません。',
        options: ['くて', 'いで', 'いて'],
        answer: 0,
        explain: 'い-adj: ～くて.',
      },
      {
        q: '事故（　）、道が 込んで います。',
        options: ['で', 'に', 'が'],
        answer: 0,
        explain: 'Danh từ chỉ nguyên nhân: N で.',
      },
      {
        q: '熱が ある（　）、きょうは 休んでも いいですか。',
        options: ['ので', 'のに', 'のは'],
        answer: 0,
        explain: 'Lý do lịch sự khi xin phép: ので.',
      },
      {
        q: '静か（　）ので、よく 寝られました。',
        options: ['だ', 'な', 'で'],
        answer: 1,
        explain: 'な-adj + な + ので.',
      },
      {
        q: '家へ 帰る（　）、スーパーに 寄りました。',
        options: ['途中で', 'あとで', 'まえに'],
        answer: 0,
        explain: 'Trên đường về: 帰る 途中で.',
      },
    ],
    order: [
      { vi: 'Nghe tin đó tôi đã yên tâm.', tokens: ['その ニュースを', '聞いて、', '安心しました。'] },
      { vi: 'Vì là ngày nghỉ nên công viên đông người.', tokens: ['休みの 日なので、', '公園は', '込んで います。'] },
      { vi: 'Tôi đã gặp bạn trên đường đến trường.', tokens: ['学校へ 行く', '途中で、', '友達に', '会いました。'] },
    ],
  },
  {
    n: 40,
    vocab: [
      ['数えます', 'かぞえます', 'đếm', 'v'],
      ['確かめます', 'たしかめます', 'xác nhận', 'v'],
      ['合います', 'あいます', 'vừa (cỡ)', 'v'],
      ['出発します', 'しゅっぱつします', 'xuất phát', 'v'],
      ['到着します', 'とうちゃくします', 'đến nơi', 'v'],
      ['酔います', 'よいます', 'say', 'v'],
      ['うまく いきます', '', 'suôn sẻ', 'v'],
      ['出ます', 'でます', '(đề) ra, xuất hiện', 'v'],
      ['相談します', 'そうだんします', 'trao đổi, bàn bạc', 'v'],
      ['必要［な］', 'ひつよう［な］', 'cần thiết', 'a'],
      ['天気予報', 'てんきよほう', 'dự báo thời tiết', 'n'],
      ['忘年会', 'ぼうねんかい', 'tiệc tất niên', 'n'],
      ['荷物', 'にもつ', 'hành lý, đồ đạc', 'n'],
      ['高さ', 'たかさ', 'độ cao', 'n'],
      ['長さ', 'ながさ', 'độ dài', 'n'],
      ['重さ', 'おもさ', 'trọng lượng', 'n'],
      ['大きさ', 'おおきさ', 'kích thước', 'n'],
      ['身長', 'しんちょう', 'chiều cao (người)', 'n'],
      ['体重', 'たいじゅう', 'cân nặng', 'n'],
      ['しっかり', '', 'chắc chắn, kỹ', 'adv'],
    ],
    grammar: [
      {
        pattern: '疑問詞 + Thể thông thường + か、～',
        meaning: 'Câu hỏi có từ để hỏi lồng trong câu',
        explain:
          'Đưa một câu hỏi có なに, どこ, いつ, だれ… vào trong câu lớn. Danh từ, な-adj bỏ だ: だれが はんにんか, どこが ほんものか.',
        examples: [
          [
            '{忘年会|ぼうねんかい}は どこで するか、まだ {決|き}まって いません。',
            'Tiệc tất niên tổ chức ở đâu vẫn chưa quyết.',
          ],
          ['{荷物|にもつ}が いつ {着|つ}くか、{確|たし}かめて ください。', 'Hãy xác nhận khi nào hành lý đến.'],
        ],
      },
      {
        pattern: 'Thể thông thường + か どうか、～',
        meaning: 'Có … hay không',
        explain: 'Lồng câu hỏi Có/Không vào câu.',
        examples: [
          [
            '{荷物|にもつ}が {届|とど}いたか どうか、{調|しら}べて いただけませんか。',
            'Anh kiểm tra giúp tôi hành lý đã đến hay chưa được không?',
          ],
        ],
      },
      {
        pattern: 'V て みます',
        meaning: 'Thử làm V',
        explain: 'Làm thử để biết kết quả, cảm nhận.',
        examples: [
          ['この くつを はいて みても いいですか。', 'Tôi đi thử đôi giày này được không?'],
          ['{日本|にほん}の お{酒|さけ}を {飲|の}んで みたいです。', 'Tôi muốn uống thử rượu Nhật.'],
        ],
      },
      {
        pattern: 'い-adj（～い）→ ～さ',
        meaning: 'Danh từ hóa tính từ (độ …)',
        explain: 'たかい → たかさ, ながい → ながさ, おもい → おもさ. Dùng để nói về kích thước, mức độ.',
        examples: [['この {山|やま}の {高|たか}さは どのくらいですか。', 'Ngọn núi này cao khoảng bao nhiêu?']],
      },
    ],
    kaiwa: {
      title: 'Gửi hàng về quê',
      context: 'Minh mang một thùng quà ra bưu điện để gửi về Việt Nam.',
      lines: [
        [
          'ミン',
          'すみません。この {荷物|にもつ}を ベトナムへ {送|おく}りたいんですが、いつ {着|つ}くか わかりますか。',
          'Xin lỗi, tôi muốn gửi kiện hàng này về Việt Nam, chị có biết khi nào đến không?',
        ],
        [
          'きょくいん',
          '{航空便|こうくうびん}なら、１{週間|しゅうかん}ぐらいで {着|つ}きます。まず {重|おも}さを {量|はか}りますね。',
          'Nếu gửi máy bay thì khoảng một tuần là đến. Trước tiên tôi cân thử nhé.',
        ],
        [
          'ミン',
          'はい。それから、{中|なか}に お{菓子|かし}が {入|はい}って いるんですが、{送|おく}れるか どうか {確|たし}かめて いただけませんか。',
          'Vâng. Bên trong có bánh kẹo, chị kiểm tra giúp tôi gửi được hay không ạ?',
        ],
        [
          'きょくいん',
          'お{菓子|かし}は だいじょうぶですよ。この {紙|かみ}に {中|なか}に なにが {入|はい}って いるか {書|か}いて ください。',
          'Bánh kẹo thì không sao. Anh viết vào giấy này bên trong có những gì nhé.',
        ],
        [
          'ミン',
          'わかりました。…あのう、この {書|か}き{方|かた}で いいか どうか、{見|み}て いただけますか。',
          'Vâng. …À, chị xem giúp tôi viết thế này có được không ạ?',
        ],
        ['きょくいん', 'はい、けっこうです。５{千|せん}２{百|ひゃく}{円|えん}です。', 'Vâng, được rồi. 5.200 yên.'],
        [
          'ミン',
          'はじめて {外国|がいこく}へ {荷物|にもつ}を {送|おく}って みましたが、かんたんでしたね。',
          'Lần đầu tôi thử gửi hàng ra nước ngoài, đơn giản thật.',
        ],
      ],
    },
    listening: {
      title: 'Tiệc tất niên',
      lines: [
        [
          'A',
          '{忘年会|ぼうねんかい}の {場所|ばしょ}は もう {決|き}まりましたか。',
          'Đã quyết địa điểm tiệc tất niên chưa?',
        ],
        ['B', 'まだです。なん{人|にん} {来|く}るか わからないので…', 'Chưa ạ. Vì chưa biết bao nhiêu người đến…'],
        [
          'A',
          'じゃ、みんなに {来|こ}られるか どうか、メールで {聞|き}いて みて ください。',
          'Vậy em thử hỏi mọi người qua email xem có đến được hay không nhé.',
        ],
        ['B', 'はい、きょう {聞|き}いて みます。', 'Vâng, hôm nay em sẽ thử hỏi.'],
      ],
      questions: [
        {
          q: 'どうして 場所が まだ 決まって いませんか。',
          options: ['予算が ないから', '何人 来るか わからないから', '店が 休みだから'],
          answer: 1,
          explain: '何人 来るか わからないので.',
        },
        {
          q: 'Bさんは これから なにを しますか。',
          options: ['店に 電話する', 'みんなに メールで 聞く', '部長に 相談する'],
          answer: 1,
          explain: 'メールで 聞いて みます.',
        },
      ],
    },
    practice: [
      {
        q: '会議が 何時に 終わる（　）、わかりません。',
        options: ['か', 'かどうか', 'の'],
        answer: 0,
        explain: 'Có từ để hỏi (何時) → か.',
      },
      {
        q: 'パーティーに 行ける（　）、まだ わかりません。',
        options: ['か', 'かどうか', 'と'],
        answer: 1,
        explain: 'Câu hỏi Có/Không → かどうか.',
      },
      {
        q: '犯人は だれ（　）、まだ わかりません。',
        options: ['か', 'だか', 'なのか'],
        answer: 0,
        explain: 'Danh từ bỏ だ: だれか.',
      },
      {
        q: 'この 服を 着て（　）も いいですか。',
        options: ['みて', 'おいて', 'しまって'],
        answer: 0,
        explain: 'Thử: ～て みます.',
      },
      {
        q: '「重い」を 名詞に すると？',
        options: ['おもさ', 'おもいさ', 'おもみさ'],
        answer: 0,
        explain: 'い → さ: おもさ.',
      },
      {
        q: '答えが 正しいか どうか、もう 一度（　）ください。',
        options: ['確かめて', '確かめに', '確かめる'],
        answer: 0,
        explain: '～て ください.',
      },
    ],
    order: [
      { vi: 'Hãy xác nhận khi nào tàu xuất phát.', tokens: ['電車が', 'いつ 出発するか、', '確かめて ください。'] },
      { vi: 'Tôi không biết anh ấy có đến hay không.', tokens: ['彼が', '来るか どうか', 'わかりません。'] },
      { vi: 'Tôi muốn thử leo núi Phú Sĩ.', tokens: ['富士山に', '登って', 'みたいです。'] },
    ],
  },
];
