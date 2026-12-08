import type { MinnaLesson } from './types';

export const lessons: MinnaLesson[] = [
  {
    n: 21,
    vocab: [
      ['思います', 'おもいます', 'nghĩ', 'v'],
      ['言います', 'いいます', 'nói', 'v'],
      ['足ります', 'たります', 'đủ', 'v'],
      ['勝ちます', 'かちます', 'thắng', 'v'],
      ['負けます', 'まけます', 'thua', 'v'],
      ['役に 立ちます', 'やくに たちます', 'có ích', 'v'],
      ['無理［な］', 'むり［な］', 'quá sức, không thể', 'a'],
      ['同じ', 'おなじ', 'giống nhau', 'a'],
      ['首相', 'しゅしょう', 'thủ tướng', 'n'],
      ['ニュース', '', 'tin tức', 'n'],
      ['意見', 'いけん', 'ý kiến', 'n'],
      ['話', 'はなし', 'câu chuyện', 'n'],
      ['試合', 'しあい', 'trận đấu', 'n'],
      ['物価', 'ぶっか', 'vật giá', 'n'],
      ['交通', 'こうつう', 'giao thông', 'n'],
      ['スマホ', '', 'điện thoại thông minh', 'n'],
      ['たぶん', '', 'có lẽ', 'adv'],
      ['きっと', '', 'chắc chắn', 'adv'],
      ['ほんとうに', '', 'thật sự', 'adv'],
      ['～に ついて', '', 'về ～', 'exp'],
      ['しかたが ありません', '', 'đành vậy, không còn cách nào', 'exp'],
    ],
    grammar: [
      {
        pattern: 'Thể thông thường + と おもいます',
        meaning: 'Tôi nghĩ rằng …',
        explain:
          'Nêu suy đoán hoặc ý kiến. Danh từ, な-adj thêm だ: ひまだと おもいます. Phủ định: ～ないと おもいます.',
        examples: [
          ['あしたは {雨|あめ}が {降|ふ}ると {思|おも}います。', 'Tôi nghĩ ngày mai trời sẽ mưa.'],
          ['{田中|たなか}さんは もう {帰|かえ}ったと {思|おも}います。', 'Tôi nghĩ chị Tanaka đã về rồi.'],
        ],
      },
      {
        pattern: 'N に ついて どう おもいますか',
        meaning: 'Bạn nghĩ gì về N?',
        explain: 'Hỏi ý kiến. Đồng ý: わたしも そう おもいます.',
        examples: [
          ['{日本|にほん}の {物価|ぶっか}に ついて どう {思|おも}いますか。', 'Bạn nghĩ gì về vật giá ở Nhật?'],
        ],
      },
      {
        pattern: '「câu」/ thể thông thường + と いいます',
        meaning: 'Nói rằng …',
        explain: 'Trích dẫn trực tiếp dùng 「」. Trích dẫn gián tiếp dùng thể thông thường + と.',
        examples: [
          ['{寝|ね}る まえに「おやすみなさい」と {言|い}います。', 'Trước khi ngủ người ta nói "Oyasuminasai".'],
          ['ミンさんは あした {休|やす}むと {言|い}いました。', 'Minh nói rằng ngày mai sẽ nghỉ.'],
        ],
      },
      {
        pattern: 'Thể thông thường + でしょう？',
        meaning: '… đúng không?',
        explain:
          'Lên giọng ở cuối để xác nhận điều người nói nghĩ người nghe cũng biết. Danh từ, な-adj không thêm だ.',
        examples: [
          ['あしたの パーティーに {行|い}くでしょう？', 'Mai bạn đi tiệc chứ nhỉ?'],
          ['ベトナムは {暑|あつ}かったでしょう？', 'Việt Nam nóng lắm đúng không?'],
        ],
      },
      {
        pattern: 'N（場所）で N（sự kiện）が あります',
        meaning: 'Ở đâu có sự kiện gì',
        explain: 'Khi あります nói về sự kiện (tiệc, họp, trận đấu), nơi diễn ra dùng で (không phải に).',
        examples: [['{東京|とうきょう}で サッカーの {試合|しあい}が あります。', 'Ở Tokyo có trận đấu bóng đá.']],
      },
    ],
    kaiwa: {
      title: 'Quán cà phê mới',
      context: 'Ở văn phòng, Minh và chị Tanaka bàn về quán cà phê mới mở gần công ty.',
      lines: [
        [
          'たなか',
          'ミンさん、{駅|えき}の {前|まえ}の あたらしい カフェに {行|い}った？',
          'Minh, em đi quán cà phê mới trước ga chưa?',
        ],
        [
          'ミン',
          'はい、きのう {行|い}きました。コーヒーは おいしいと {思|おも}います。',
          'Rồi ạ, hôm qua em đi. Em nghĩ cà phê ngon.',
        ],
        ['たなか', 'ねだんは どうでしたか。たかいでしょう？', 'Giá thì sao? Đắt đúng không?'],
        [
          'ミン',
          'ええ、ちょっと たかいと {思|おも}います。でも、しずかで、べんきょうに いいです。',
          'Vâng, em nghĩ hơi đắt. Nhưng yên tĩnh, học bài rất tốt.',
        ],
        [
          'たなか',
          '{山下|やました}さんは ケーキも おいしいと {言|い}って いましたよ。',
          'Anh Yamashita nói bánh ngọt cũng ngon đấy.',
        ],
        ['ミン', 'そうですか。じゃ、こんど いっしょに {行|い}きませんか。', 'Vậy à. Vậy lần tới mình đi cùng nhé?'],
        [
          'たなか',
          'いいですね。たぶん {金曜日|きんようび}は {時間|じかん}が あると {思|おも}います。',
          'Được đấy. Chị nghĩ chắc thứ Sáu chị có thời gian.',
        ],
      ],
    },
    listening: {
      title: 'Dự báo trận đấu',
      lines: [
        [
          'A',
          'こんばんの {試合|しあい}、どちらが {勝|か}つと {思|おも}いますか。',
          'Trận tối nay, bạn nghĩ đội nào thắng?',
        ],
        [
          'B',
          'ベトナムが {勝|か}つと {思|おも}います。さいきん つよいですから。',
          'Tôi nghĩ Việt Nam thắng. Dạo này mạnh lắm.',
        ],
        ['A', 'でも、あいては {日本|にほん}でしょう？', 'Nhưng đối thủ là Nhật đúng không?'],
        ['B', 'ええ。でも、きっと {大丈夫|だいじょうぶ}です。', 'Vâng. Nhưng chắc chắn không sao đâu.'],
      ],
      questions: [
        {
          q: 'Bさんは どちらが 勝つと 思って いますか。',
          options: ['日本', 'ベトナム', 'わからない'],
          answer: 1,
          explain: 'ベトナムが 勝つと 思います.',
        },
        {
          q: 'どうして そう 思いますか。',
          options: ['最近 強いから', '日本が 弱いから', '試合が 東京だから'],
          answer: 0,
          explain: 'さいきん つよいですから.',
        },
      ],
    },
    practice: [
      {
        q: 'あしたは 寒い（　）思います。',
        options: ['と', 'を', 'に'],
        answer: 0,
        explain: 'Trích dẫn ý nghĩ: ～と 思います.',
      },
      {
        q: '田中さんは 今 ひま（　）と 思います。',
        options: ['な', 'だ', 'の'],
        answer: 1,
        explain: 'な-adj + だ + と 思います.',
      },
      {
        q: '先生は あした テストが ある（　）言いました。',
        options: ['と', 'を', 'が'],
        answer: 0,
        explain: '～と 言いました.',
      },
      {
        q: 'この 町の 交通（　）どう 思いますか。',
        options: ['に ついて', 'に', 'で'],
        answer: 0,
        explain: 'Về ～: に ついて.',
      },
      {
        q: '大阪（　）大きい お祭りが あります。',
        options: ['に', 'で', 'を'],
        answer: 1,
        explain: 'Sự kiện + あります dùng で.',
      },
      {
        q: 'A: 疲れたでしょう？ B: ええ、（　）。',
        options: ['少し 疲れました', 'そう 思いません', 'でしょう'],
        answer: 0,
        explain: 'Xác nhận: ええ、少し 疲れました.',
      },
    ],
    order: [
      { vi: 'Tôi nghĩ anh ấy sẽ không đến.', tokens: ['彼は', '来ないと', '思います。'] },
      { vi: 'Minh nói rằng tiếng Nhật thú vị.', tokens: ['ミンさんは', '日本語は おもしろいと', '言いました。'] },
      { vi: 'Bạn nghĩ gì về điện thoại thông minh?', tokens: ['スマホに', 'ついて', 'どう 思いますか。'] },
    ],
  },
  {
    n: 22,
    vocab: [
      ['着ます', 'きます', 'mặc (áo)', 'v'],
      ['はきます', '', 'mặc (quần), đi (giày)', 'v'],
      ['かぶります', '', 'đội (mũ)', 'v'],
      ['かけます', '', 'đeo (kính)', 'v'],
      ['生まれます', 'うまれます', 'được sinh ra', 'v'],
      ['届けます', 'とどけます', 'giao, nộp (đồ thất lạc)', 'v'],
      ['コート', '', 'áo khoác', 'n'],
      ['帽子', 'ぼうし', 'mũ', 'n'],
      ['眼鏡', 'めがね', 'kính', 'n'],
      ['財布', 'さいふ', 'ví', 'n'],
      ['色', 'いろ', 'màu', 'n'],
      ['黒い', 'くろい', 'màu đen', 'a'],
      ['白い', 'しろい', 'màu trắng', 'a'],
      ['赤い', 'あかい', 'màu đỏ', 'a'],
      ['青い', 'あおい', 'màu xanh', 'a'],
      ['忘れ物', 'わすれもの', 'đồ bỏ quên', 'n'],
      ['約束', 'やくそく', 'lời hẹn', 'n'],
      ['用事', 'ようじ', 'việc bận', 'n'],
      ['中身', 'なかみ', 'đồ bên trong', 'n'],
      ['～ごろ', '', 'khoảng (thời điểm)', 'p'],
    ],
    grammar: [
      {
        pattern: 'Mệnh đề（thể thông thường）+ N',
        meaning: 'N mà …',
        explain:
          'Đặt cả câu ở thể thông thường trước danh từ để bổ nghĩa. Khác tiếng Việt: phần bổ nghĩa đứng TRƯỚC danh từ.\nきのう かった ほん = quyển sách (mà) hôm qua tôi mua.',
        examples: [
          ['これは {京都|きょうと}で {撮|と}った {写真|しゃしん}です。', 'Đây là bức ảnh tôi chụp ở Kyoto.'],
          ['めがねを かけて いる {人|ひと}は {木村|きむら}さんです。', 'Người đang đeo kính là anh Kimura.'],
        ],
      },
      {
        pattern: 'N が V（trong mệnh đề）',
        meaning: 'Chủ ngữ trong mệnh đề bổ nghĩa',
        explain: 'Chủ ngữ của mệnh đề bổ nghĩa dùng が, không dùng は.',
        examples: [
          ['これは {母|はは}が {作|つく}った ケーキです。', 'Đây là bánh mẹ tôi làm.'],
          ['ミンさんが {生|う}まれた {町|まち}は ダナンです。', 'Thành phố nơi Minh sinh ra là Đà Nẵng.'],
        ],
      },
      {
        pattern: 'V る 時間・約束・用事',
        meaning: 'Thời gian / lời hẹn / việc để làm V',
        explain: 'Thể từ điển đứng trước 時間, 約束, 用事 để nói nội dung của chúng.',
        examples: [
          ['{朝|あさ}ごはんを {食|た}べる {時間|じかん}が ありません。', 'Tôi không có thời gian ăn sáng.'],
          ['きょうは {友達|ともだち}に {会|あ}う {約束|やくそく}が あります。', 'Hôm nay tôi có hẹn gặp bạn.'],
        ],
      },
    ],
    kaiwa: {
      title: 'Chiếc túi bỏ quên',
      context: 'Minh để quên túi trên tàu. Anh đến quầy đồ thất lạc ở ga.',
      lines: [
        ['えきいん', 'どう しましたか。', 'Anh gặp chuyện gì vậy?'],
        ['ミン', 'でんしゃに かばんを わすれました。', 'Tôi để quên túi trên tàu.'],
        ['えきいん', 'どの でんしゃですか。', 'Chuyến tàu nào ạ?'],
        ['ミン', '９{時|じ}ごろ みどり{駅|えき}に ついた でんしゃです。', 'Chuyến tàu đến ga Midori khoảng 9 giờ.'],
        ['えきいん', 'どんな かばんですか。', 'Túi như thế nào ạ?'],
        [
          'ミン',
          'くろくて、ちいさい かばんです。{母|はは}に もらった かばんです。',
          'Túi nhỏ màu đen. Là cái túi tôi được mẹ tặng.',
        ],
        ['えきいん', 'なかに なにが ありますか。', 'Bên trong có gì ạ?'],
        ['ミン', 'さいふと、{会社|かいしゃ}で つかう パソコンが あります。', 'Có ví và máy tính dùng ở công ty.'],
        ['えきいん', 'ちょっと まって ください。…これですか。', 'Anh đợi một chút. …Có phải cái này không?'],
        ['ミン', 'あ、それです！ ありがとう ございます。', 'A, đúng nó rồi! Cảm ơn anh.'],
      ],
    },
    listening: {
      title: 'Ai là ai trong ảnh?',
      lines: [
        ['A', 'この {写真|しゃしん}の {人|ひと}は だれですか。', 'Người trong bức ảnh này là ai?'],
        ['B', 'ぼうしを かぶって いる {人|ひと}は {兄|あに}です。', 'Người đội mũ là anh trai tôi.'],
        ['A', 'じゃ、あかい コートを {着|き}て いる {人|ひと}は？', 'Vậy người mặc áo khoác đỏ?'],
        [
          'B',
          '{兄|あに}が {結婚|けっこん}した {人|ひと}です。とても やさしい {人|ひと}ですよ。',
          'Là người anh tôi đã cưới. Chị ấy hiền lắm.',
        ],
      ],
      questions: [
        {
          q: 'Bさんの お兄さんは どの 人ですか。',
          options: ['めがねを かけて いる 人', 'ぼうしを かぶって いる 人', '赤い コートを 着て いる 人'],
          answer: 1,
          explain: 'ぼうしを かぶって いる 人は 兄です.',
        },
        {
          q: '赤い コートの 人は だれですか。',
          options: ['Bさんの お姉さん', 'お兄さんの 奥さん', 'Bさんの 友達'],
          answer: 1,
          explain: '兄が 結婚した 人 = vợ của anh trai.',
        },
      ],
    },
    practice: [
      {
        q: 'これは わたしが（　）ケーキです。',
        options: ['作りました', '作った', '作って'],
        answer: 1,
        explain: 'Mệnh đề bổ nghĩa dùng thể thông thường: 作った.',
      },
      {
        q: '母（　）作った 料理は おいしいです。',
        options: ['は', 'が', 'を'],
        answer: 1,
        explain: 'Chủ ngữ trong mệnh đề bổ nghĩa dùng が.',
      },
      {
        q: '今晩 友達に 会う（　）が あります。',
        options: ['約束', '時間', 'こと'],
        answer: 0,
        explain: 'Hẹn gặp bạn: 会う 約束.',
      },
      {
        q: '忙しくて、本を（　）時間が ありません。',
        options: ['読む', '読みます', '読んだ'],
        answer: 0,
        explain: 'V る 時間.',
      },
      {
        q: '「Người đang đội mũ」 は どれですか。',
        options: ['ぼうしを かぶって いる 人', '人は ぼうしを かぶって います', 'ぼうしの かぶる 人'],
        answer: 0,
        explain: 'Mệnh đề đứng trước danh từ.',
      },
      {
        q: 'ミンさんが（　）町は ダナンです。',
        options: ['生まれる', '生まれた', '生まれて'],
        answer: 1,
        explain: 'Nơi đã sinh ra: 生まれた.',
      },
    ],
    order: [
      { vi: 'Đây là chiếc ví tôi mua ở Tokyo.', tokens: ['これは', '東京で', '買った', '財布です。'] },
      { vi: 'Người đang mặc áo trắng là chị Lan.', tokens: ['白い シャツを', '着て いる 人は', 'ランさんです。'] },
      { vi: 'Hôm nay tôi không có thời gian xem TV.', tokens: ['きょうは', 'テレビを 見る', '時間が', 'ありません。'] },
    ],
  },
  {
    n: 23,
    vocab: [
      ['押します', 'おします', 'ấn, nhấn', 'v'],
      ['回します', 'まわします', 'xoay', 'v'],
      ['引きます', 'ひきます', 'kéo', 'v'],
      ['触ります', 'さわります', 'chạm', 'v'],
      ['出ます', 'でます', 'ra, chảy ra', 'v'],
      ['動きます', 'うごきます', 'chuyển động, chạy (máy)', 'v'],
      ['歩きます', 'あるきます', 'đi bộ', 'v'],
      ['渡ります', 'わたります', 'băng qua', 'v'],
      ['気を つけます', 'きを つけます', 'chú ý, cẩn thận', 'v'],
      ['引っ越します', 'ひっこします', 'chuyển nhà', 'v'],
      ['音', 'おと', 'tiếng, âm thanh', 'n'],
      ['機械', 'きかい', 'máy móc', 'n'],
      ['洗濯機', 'せんたくき', 'máy giặt', 'n'],
      ['ボタン', '', 'nút bấm', 'n'],
      ['お湯', 'おゆ', 'nước nóng', 'n'],
      ['道', 'みち', 'đường', 'n'],
      ['角', 'かど', 'góc phố', 'n'],
      ['小さな', 'ちいさな', 'nhỏ', 'exp'],
      ['～とき', '', 'khi ～', 'n'],
      ['コインランドリー', '', 'tiệm giặt tự động', 'n'],
    ],
    grammar: [
      {
        pattern: 'V る・V ない・adj・N の + とき、～',
        meaning: 'Khi …',
        explain:
          'Diễn tả thời điểm. い-adj giữ nguyên (ねむい とき), な-adj thêm な (ひまな とき), danh từ thêm の (こどもの とき).',
        examples: [
          ['{道|みち}が わからない とき、{地図|ちず}を {見|み}ます。', 'Khi không biết đường, tôi xem bản đồ.'],
          ['{子|こ}どもの とき、よく {海|うみ}で {泳|およ}ぎました。', 'Hồi nhỏ tôi thường bơi ở biển.'],
        ],
      },
      {
        pattern: 'V る とき / V た とき',
        meaning: 'Khi (trước) / khi (sau) khi làm V',
        explain:
          'V る とき: hành động chính xảy ra trước hoặc lúc V. V た とき: hành động chính xảy ra sau khi V xong.',
        examples: [
          ['{国|くに}へ {帰|かえ}る とき、おみやげを {買|か}います。', 'Khi về nước (trước khi đi), tôi mua quà.'],
          [
            '{国|くに}へ {帰|かえ}った とき、{家族|かぞく}に おみやげを あげます。',
            'Khi về đến nước, tôi tặng quà cho gia đình.',
          ],
        ],
      },
      {
        pattern: 'V る と、～',
        meaning: 'Hễ làm V thì (tất yếu) …',
        explain: 'Kết quả tự nhiên, luôn xảy ra: cách dùng máy, đường đi. Vế sau không dùng ý chí, nhờ vả.',
        examples: [
          ['この ボタンを {押|お}すと、お{湯|ゆ}が {出|で}ます。', 'Hễ ấn nút này thì nước nóng chảy ra.'],
          ['{右|みぎ}へ {曲|ま}がると、{郵便局|ゆうびんきょく}が あります。', 'Rẽ phải thì sẽ thấy bưu điện.'],
        ],
      },
      {
        pattern: 'N を V（di chuyển qua）',
        meaning: 'Băng qua, đi qua, đi dọc N',
        explain: 'を chỉ nơi đi xuyên qua với các động từ di chuyển: わたります, あるきます, まがります.',
        examples: [
          ['この {橋|はし}を {渡|わた}ります。', 'Đi qua cây cầu này.'],
          ['{公園|こうえん}を さんぽします。', 'Đi dạo trong công viên.'],
        ],
      },
    ],
    kaiwa: {
      title: 'Tiệm giặt tự động',
      context: 'Máy giặt ở nhà bị hỏng. Minh lần đầu đến tiệm giặt tự động và được một bà cụ chỉ cách dùng.',
      lines: [
        [
          'ミン',
          'すみません。この {機械|きかい}は どう やって {使|つか}いますか。',
          'Xin lỗi, máy này dùng thế nào ạ?',
        ],
        [
          'おばあさん',
          'まず、ふくを {入|い}れて、ドアを しめて ください。',
          'Trước tiên cháu cho quần áo vào rồi đóng cửa lại.',
        ],
        ['ミン', 'はい。', 'Vâng.'],
        [
          'おばあさん',
          'お{金|かね}を {入|い}れると、ランプが つきます。それから この ボタンを {押|お}すと、{動|うご}きますよ。',
          'Cho tiền vào thì đèn sáng. Rồi ấn nút này là máy chạy.',
        ],
        [
          'ミン',
          'わあ、{動|うご}きました。{何分|なんぷん}ぐらい かかりますか。',
          'Ồ, chạy rồi. Mất khoảng bao nhiêu phút ạ?',
        ],
        [
          'おばあさん',
          '４０{分|ぷん}ぐらいです。{終|お}わる とき、{音|おと}が {出|で}ます。',
          'Khoảng 40 phút. Lúc xong máy sẽ kêu.',
        ],
        [
          'ミン',
          'ありがとう ございます。{初|はじ}めて {来|き}た とき、ちょっと こわかったです。',
          'Cháu cảm ơn bà. Lần đầu đến cháu hơi sợ.',
        ],
        [
          'おばあさん',
          'だいじょうぶ。わからない とき、いつでも きいて ね。',
          'Không sao. Lúc nào không biết cứ hỏi nhé.',
        ],
      ],
    },
    listening: {
      title: 'Đường đến bệnh viện',
      lines: [
        ['A', 'すみません、みどり{病院|びょういん}は どこですか。', 'Xin lỗi, bệnh viện Midori ở đâu ạ?'],
        [
          'B',
          'この {道|みち}を まっすぐ {行|い}くと、{大|おお}きい {交差点|こうさてん}が あります。',
          'Đi thẳng đường này sẽ có một ngã tư lớn.',
        ],
        [
          'B',
          'その {交差点|こうさてん}を {渡|わた}って、{左|ひだり}へ {曲|ま}がると、{病院|びょういん}が ありますよ。',
          'Qua ngã tư đó rồi rẽ trái là thấy bệnh viện.',
        ],
        ['A', 'わかりました。ありがとう ございます。', 'Tôi hiểu rồi. Cảm ơn ạ.'],
      ],
      questions: [
        {
          q: '交差点を 渡ってから、どちらへ 曲がりますか。',
          options: ['右', '左', 'まっすぐ'],
          answer: 1,
          explain: '交差点を 渡って、左へ 曲がると…',
        },
        {
          q: 'Aさんは どこへ 行きたいですか。',
          options: ['病院', '郵便局', '駅'],
          answer: 0,
          explain: 'みどり病院は どこですか.',
        },
      ],
    },
    practice: [
      { q: 'ひま（　）とき、映画を 見ます。', options: ['の', 'な', 'だ'], answer: 1, explain: 'な-adj + な + とき.' },
      {
        q: '子ども（　）とき、よく 泣きました。',
        options: ['の', 'な', 'で'],
        answer: 0,
        explain: 'Danh từ + の + とき.',
      },
      {
        q: 'この つまみを 右へ 回す（　）、音が 大きく なります。',
        options: ['と', 'とき', 'から'],
        answer: 0,
        explain: 'Kết quả tất yếu: V る と.',
      },
      {
        q: '道（　）渡る とき、車に 気を つけて ください。',
        options: ['に', 'を', 'で'],
        answer: 1,
        explain: 'Băng qua đường: 道を 渡る.',
      },
      {
        q: '日本へ（　）とき、空港で 友達が 待って いました。（đã đến nơi）',
        options: ['来る', '来た', '来て'],
        answer: 1,
        explain: 'Đến nơi rồi mới có bạn đợi: V た とき.',
      },
      {
        q: '寝る（　）、「おやすみなさい」と 言います。',
        options: ['と', 'とき', 'たら'],
        answer: 1,
        explain: 'Thời điểm: とき.',
      },
    ],
    order: [
      { vi: 'Hễ ấn nút này thì vé sẽ ra.', tokens: ['この ボタンを', '押すと、', '切符が', '出ます。'] },
      { vi: 'Khi đọc báo, tôi đeo kính.', tokens: ['新聞を', '読む とき、', 'めがねを', 'かけます。'] },
      { vi: 'Đi bộ trong công viên.', tokens: ['公園を', '歩きます。'] },
    ],
  },
  {
    n: 24,
    vocab: [
      ['くれます', '', 'cho (tôi)', 'v'],
      ['連れて 行きます', 'つれて いきます', 'dẫn đi', 'v'],
      ['送ります', 'おくります', 'đưa (người) về', 'v'],
      ['紹介します', 'しょうかいします', 'giới thiệu', 'v'],
      ['案内します', 'あんないします', 'hướng dẫn', 'v'],
      ['説明します', 'せつめいします', 'giải thích', 'v'],
      ['看病します', 'かんびょうします', 'chăm người ốm', 'v'],
      ['貸します', 'かします', 'cho mượn', 'v'],
      ['祖父', 'そふ', 'ông (của mình)', 'n'],
      ['祖母', 'そぼ', 'bà (của mình)', 'n'],
      ['準備', 'じゅんび', 'chuẩn bị', 'n'],
      ['熱', 'ねつ', 'sốt', 'n'],
      ['おかゆ', '', 'cháo', 'n'],
      ['同僚', 'どうりょう', 'đồng nghiệp', 'n'],
      ['自分で', 'じぶんで', 'tự mình', 'adv'],
      ['ほかに', '', 'ngoài ra', 'adv'],
      ['助かります', 'たすかります', 'được giúp đỡ, đỡ quá', 'exp'],
      ['お大事に', 'おだいじに', 'giữ gìn sức khỏe nhé', 'exp'],
    ],
    grammar: [
      {
        pattern: 'N（人）が わたしに N を くれます',
        meaning: 'Ai đó cho tôi N',
        explain:
          'くれます dùng khi người khác cho người nói (hoặc người nhà của người nói). Khác あげます (mình cho người khác).',
        examples: [
          ['{佐藤|さとう}さんが わたしに チョコレートを くれました。', 'Chị Sato đã cho tôi sô-cô-la.'],
          ['{祖母|そぼ}が {弟|おとうと}に {時計|とけい}を くれました。', 'Bà đã cho em trai tôi chiếc đồng hồ.'],
        ],
      },
      {
        pattern: 'V て あげます',
        meaning: 'Làm V cho (người khác)',
        explain:
          'Làm việc gì đó vì người khác. Với người trên, tránh nói trực tiếp vì nghe kể công; dùng V ましょうか.',
        examples: [
          ['{友達|ともだち}に ベトナム{料理|りょうり}を {作|つく}って あげました。', 'Tôi đã nấu món Việt cho bạn.'],
          ['{妹|いもうと}に {本|ほん}を {読|よ}んで あげます。', 'Tôi đọc sách cho em gái.'],
        ],
      },
      {
        pattern: 'N（人）に V て もらいます',
        meaning: 'Được N làm V cho',
        explain: 'Người nói là người nhận hành động, thể hiện lòng biết ơn.',
        examples: [
          ['{田中|たなか}さんに {駅|えき}まで {送|おく}って もらいました。', 'Tôi được chị Tanaka đưa đến ga.'],
          ['{先生|せんせい}に {作文|さくぶん}を {直|なお}して もらいました。', 'Tôi được thầy sửa bài văn.'],
        ],
      },
      {
        pattern: 'N（人）が V て くれます',
        meaning: 'N làm V cho tôi',
        explain: 'Người khác (chủ ngữ) làm gì đó cho người nói; nhấn mạnh người làm.',
        examples: [
          ['{母|はは}が セーターを {送|おく}って くれました。', 'Mẹ đã gửi cho tôi áo len.'],
          ['だれが {京都|きょうと}を {案内|あんない}して くれましたか。', 'Ai đã dẫn bạn đi tham quan Kyoto?'],
        ],
      },
    ],
    kaiwa: {
      title: 'Khi Minh bị ốm',
      context: 'Minh nghỉ ốm hai ngày. Hôm quay lại, anh cảm ơn mọi người trong phòng.',
      lines: [
        ['たなか', 'ミンさん、もう {大丈夫|だいじょうぶ}ですか。', 'Minh, em khỏe hẳn chưa?'],
        [
          'ミン',
          'はい、もう {元気|げんき}です。{田中|たなか}さんが くすりを {買|か}って きて くれましたから。',
          'Dạ, em khỏe rồi. Vì chị Tanaka đã mua thuốc cho em.',
        ],
        [
          'たなか',
          'いいえ。けんたさんも いろいろ して くれたでしょう？',
          'Có gì đâu. Kenta cũng giúp em nhiều đúng không?',
        ],
        [
          'ミン',
          'ええ。けんたさんに おかゆを {作|つく}って もらいました。とても おいしかったです。',
          'Vâng. Em được Kenta nấu cháo cho. Ngon lắm ạ.',
        ],
        ['やました', 'ミンさんの しごとは わたしが やりましたよ。', 'Việc của em thì anh đã làm giúp rồi.'],
        [
          'ミン',
          'ほんとうに たすかりました。みなさん、ありがとう ございました。',
          'Thật sự đỡ cho em quá. Cảm ơn mọi người ạ.',
        ],
        [
          'たなか',
          'こんどは わたしたちが {困|こま}った とき、てつだって くださいね。',
          'Lần sau khi bọn chị gặp khó khăn thì giúp bọn chị nhé.',
        ],
        ['ミン', 'はい、もちろんです。', 'Vâng, tất nhiên rồi ạ.'],
      ],
    },
    listening: {
      title: 'Ngày đầu ở Nhật',
      lines: [
        [
          'A',
          '{日本|にほん}に {来|き}た とき、だれが {手伝|てつだ}って くれましたか。',
          'Khi mới đến Nhật, ai đã giúp bạn?',
        ],
        [
          'B',
          '{大学|だいがく}の {先輩|せんぱい}です。{空港|くうこう}まで {迎|むか}えに {来|き}て くれました。',
          'Một anh khóa trên ở trường. Anh ấy ra sân bay đón tôi.',
        ],
        ['A', 'やさしいですね。', 'Tốt bụng nhỉ.'],
        ['B', 'ええ。アパートも {探|さが}して もらいました。', 'Vâng. Tôi còn được anh ấy tìm giúp căn hộ.'],
      ],
      questions: [
        {
          q: 'だれが Bさんを 手伝いましたか。',
          options: ['大学の 先生', '大学の 先輩', '会社の 同僚'],
          answer: 1,
          explain: '大学の 先輩です.',
        },
        {
          q: '先輩は Bさんに なにを して くれましたか。',
          options: ['空港まで 迎えに 来た・アパートを 探した', '料理を 作った', '日本語を 教えた'],
          answer: 0,
          explain: '空港まで 迎えに 来て くれました。アパートも 探して もらいました.',
        },
      ],
    },
    practice: [
      {
        q: '友達が わたしに 本を（　）。',
        options: ['あげました', 'くれました', 'もらいました'],
        answer: 1,
        explain: 'Người khác cho mình: くれます.',
      },
      {
        q: 'わたしは 弟に 自転車を 直して（　）。',
        options: ['あげました', 'くれました', 'もらいました'],
        answer: 0,
        explain: 'Mình làm cho em: V て あげます.',
      },
      {
        q: 'わたしは 山下さん（　）写真を 撮って もらいました。',
        options: ['が', 'に', 'を'],
        answer: 1,
        explain: 'Người làm cho mình: N に V て もらいます.',
      },
      {
        q: '母（　）手紙を 送って くれました。',
        options: ['が', 'に', 'を'],
        answer: 0,
        explain: 'V て くれます: người làm là chủ ngữ, dùng が.',
      },
      {
        q: 'Câu nào tự nhiên khi muốn giúp thầy giáo mang đồ?',
        options: ['先生、荷物を 持って あげます。', '先生、荷物を 持ちましょうか。', '先生、荷物を 持って くれます。'],
        answer: 1,
        explain: 'Với người trên, dùng ～ましょうか thay vì て あげます.',
      },
      {
        q: '田中さんが 駅まで 送って（　）。',
        options: ['くれました', 'もらいました', 'あげました'],
        answer: 0,
        explain: 'Chủ ngữ là người làm cho mình: くれました.',
      },
    ],
    order: [
      {
        vi: 'Tôi được chị Lan dạy tiếng Việt.',
        tokens: ['わたしは', 'ランさんに', 'ベトナム語を', '教えて もらいました。'],
      },
      { vi: 'Bố đã mua cho tôi máy ảnh.', tokens: ['父が', 'カメラを', '買って', 'くれました。'] },
      { vi: 'Tôi chụp ảnh cho bạn.', tokens: ['友達の', '写真を', '撮って', 'あげました。'] },
    ],
  },
  {
    n: 25,
    vocab: [
      ['考えます', 'かんがえます', 'suy nghĩ', 'v'],
      ['着きます', 'つきます', 'đến nơi', 'v'],
      ['留学します', 'りゅうがくします', 'du học', 'v'],
      ['取ります', 'とります', 'có (tuổi), lấy', 'v'],
      ['中止します', 'ちゅうしします', 'hủy bỏ', 'v'],
      ['田舎', 'いなか', 'quê, nông thôn', 'n'],
      ['お弁当', 'おべんとう', 'cơm hộp', 'n'],
      ['花見', 'はなみ', 'ngắm hoa anh đào', 'n'],
      ['天気予報', 'てんきよほう', 'dự báo thời tiết', 'n'],
      ['億', 'おく', 'trăm triệu', 'n'],
      ['もし', '', 'nếu', 'adv'],
      ['いくら', '', 'dù … bao nhiêu', 'adv'],
      ['意味', 'いみ', 'ý nghĩa', 'n'],
      ['転勤', 'てんきん', 'chuyển công tác', 'n'],
      ['連絡', 'れんらく', 'liên lạc', 'n'],
      ['頑張ります', 'がんばります', 'cố gắng', 'v'],
      ['～でも', '', 'dù ～', 'p'],
    ],
    grammar: [
      {
        pattern: 'Thể quá khứ thông thường + ら, ～',
        meaning: 'Nếu …',
        explain:
          'Thêm ら vào thể た: ふったら, たかかったら, ひまだったら, あめだったら. Vế sau có thể là ý chí, mong muốn, nhờ vả.',
        examples: [
          [
            'もし {雨|あめ}が {降|ふ}ったら、{花見|はなみ}は {中止|ちゅうし}します。',
            'Nếu trời mưa thì hủy buổi ngắm hoa.',
          ],
          ['{安|やす}かったら、{買|か}いたいです。', 'Nếu rẻ thì tôi muốn mua.'],
        ],
      },
      {
        pattern: 'V たら、～',
        meaning: 'Sau khi V thì …',
        explain: 'Khi chắc chắn V sẽ xảy ra, ～たら nghĩa là "sau khi / khi xong V".',
        examples: [
          ['{駅|えき}に {着|つ}いたら、{電話|でんわ}して ください。', 'Đến ga thì gọi điện cho tôi nhé.'],
          [
            '{大学|だいがく}を {出|で}たら、{日本|にほん}で {働|はたら}きたいです。',
            'Học xong đại học tôi muốn làm việc ở Nhật.',
          ],
        ],
      },
      {
        pattern: 'V て も・い-adj くても・な-adj/N でも',
        meaning: 'Dù … cũng',
        explain: 'Vế sau xảy ra trái với điều thường nghĩ. Hay đi với いくら (dù bao nhiêu) và もし.',
        examples: [
          ['{雨|あめ}が {降|ふ}っても、{出|で}かけます。', 'Dù trời mưa tôi cũng ra ngoài.'],
          ['いくら {考|かんが}えても、わかりません。', 'Dù nghĩ bao nhiêu tôi cũng không hiểu.'],
        ],
      },
      {
        pattern: 'もし / いくら',
        meaning: 'Nhấn mạnh giả định',
        explain: 'もし đi với ～たら để nhấn mạnh ý "nếu". いくら đi với ～ても để nhấn mạnh "dù thế nào".',
        examples: [
          ['もし １{億円|おくえん} あったら、なにを したいですか。', 'Nếu có 100 triệu yên, bạn muốn làm gì?'],
          ['いくら {高|たか}くても、この {本|ほん}が ほしいです。', 'Dù đắt thế nào tôi cũng muốn có quyển sách này.'],
        ],
      },
    ],
    kaiwa: {
      title: 'Kế hoạch ngắm hoa',
      context: 'Cả phòng định đi ngắm hoa anh đào vào thứ Bảy. Minh hỏi chị Tanaka về kế hoạch.',
      lines: [
        [
          'ミン',
          '{田中|たなか}さん、{土曜日|どようび}の お{花見|はなみ}、もし {雨|あめ}が {降|ふ}ったら、どう しますか。',
          'Chị Tanaka, buổi ngắm hoa thứ Bảy, nếu trời mưa thì làm sao ạ?',
        ],
        ['たなか', '{雨|あめ}が {降|ふ}ったら、{日曜日|にちようび}に します。', 'Nếu mưa thì chuyển sang Chủ nhật.'],
        ['ミン', '{日曜日|にちようび}も {雨|あめ}だったら？', 'Nếu Chủ nhật cũng mưa thì sao ạ?'],
        ['たなか', 'うーん、そのときは レストランで {食事|しょくじ}しましょう。', 'Ừm, khi đó mình đi ăn ở nhà hàng.'],
        [
          'ミン',
          'わかりました。わたしは お{弁当|べんとう}を {作|つく}って {行|い}きます。',
          'Em hiểu rồi. Em sẽ làm cơm hộp mang đi.',
        ],
        [
          'たなか',
          'ありがとう。{公園|こうえん}に {着|つ}いたら、れんらくして ください。',
          'Cảm ơn em. Đến công viên thì liên lạc với chị nhé.',
        ],
        [
          'ミン',
          'はい。でも、すこし {寒|さむ}くても {行|い}きたいですね。さくらは いまだけですから。',
          'Vâng. Nhưng dù hơi lạnh em vẫn muốn đi. Vì hoa anh đào chỉ có bây giờ thôi.',
        ],
        ['たなか', 'そうですね。{晴|は}れたら いいですね。', 'Đúng vậy. Trời nắng thì tốt quá nhỉ.'],
      ],
    },
    listening: {
      title: 'Nếu có nhiều tiền',
      lines: [
        [
          'A',
          'もし たくさん お{金|かね}が あったら、なにを したいですか。',
          'Nếu có thật nhiều tiền, bạn muốn làm gì?',
        ],
        ['B', 'せかいを {旅行|りょこう}したいです。Aさんは？', 'Tôi muốn du lịch vòng quanh thế giới. Còn bạn?'],
        ['A', 'わたしは いなかに {大|おお}きい うちを {買|か}いたいです。', 'Tôi muốn mua một ngôi nhà lớn ở quê.'],
        [
          'B',
          'いいですね。でも、いくら お{金|かね}が あっても、しごとは やめませんよ。',
          'Hay nhỉ. Nhưng dù có bao nhiêu tiền tôi cũng không bỏ việc đâu.',
        ],
      ],
      questions: [
        {
          q: 'Bさんは お金が あったら、なにを したいですか。',
          options: ['家を 買いたい', '世界を 旅行したい', '仕事を やめたい'],
          answer: 1,
          explain: 'せかいを 旅行したいです.',
        },
        {
          q: 'Bさんは お金が たくさん あったら、仕事を やめますか。',
          options: ['やめます', 'やめません', 'わかりません'],
          answer: 1,
          explain: 'いくら お金が あっても、しごとは やめません.',
        },
      ],
    },
    practice: [
      {
        q: '「降ります（mưa）」 + たら は どれですか。',
        options: ['降りたら', '降ったら', '降るたら'],
        answer: 1,
        explain: 'ふって → ふったら.',
      },
      {
        q: '暇（　）、遊びに 来て ください。',
        options: ['たら', 'だったら', 'かったら'],
        answer: 1,
        explain: 'な-adj: ～だったら.',
      },
      {
        q: '10時に なっ（　）、出かけましょう。',
        options: ['たら', 'ても', 'と'],
        answer: 0,
        explain: 'Chắc chắn sẽ đến 10 giờ → ～たら (khi).',
      },
      {
        q: '雨が 降っ（　）、試合を します。',
        options: ['たら', 'ても', 'と'],
        answer: 1,
        explain: 'Dù mưa vẫn đấu: ～ても.',
      },
      {
        q: 'この 料理は（　）食べても、太りません。',
        options: ['もし', 'いくら', 'もう'],
        answer: 1,
        explain: 'いくら ～ても: dù … bao nhiêu.',
      },
      {
        q: '安（　）、買いません。（dù rẻ cũng không mua）',
        options: ['かったら', 'くても', 'くて'],
        answer: 1,
        explain: 'い-adj: くても.',
      },
    ],
    order: [
      { vi: 'Nếu có thời gian, tôi muốn đi Hokkaido.', tokens: ['時間が', 'あったら、', '北海道へ', '行きたいです。'] },
      { vi: 'Về đến nhà thì hãy gửi email cho tôi.', tokens: ['うちに', '帰ったら、', 'メールを', 'ください。'] },
      { vi: 'Dù mệt tôi cũng chạy bộ mỗi ngày.', tokens: ['疲れて いても、', '毎日', '走ります。'] },
    ],
  },
];
