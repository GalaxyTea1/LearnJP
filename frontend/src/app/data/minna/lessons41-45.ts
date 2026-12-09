import type { MinnaLesson } from './types';

export const lessons: MinnaLesson[] = [
  {
    n: 41,
    vocab: [
      ['いただきます', '', 'nhận (khiêm nhường của もらいます)', 'v'],
      ['くださいます', '', 'cho (tôn kính của くれます)', 'v'],
      ['やります', '', 'cho (người dưới, động vật, cây)', 'v'],
      ['上げます', 'あげます', 'nâng lên', 'v'],
      ['下げます', 'さげます', 'hạ xuống', 'v'],
      ['親切に します', 'しんせつに します', 'đối xử tử tế', 'v'],
      ['招待します', 'しょうたいします', 'mời', 'v'],
      ['案内します', 'あんないします', 'hướng dẫn, dẫn đường', 'v'],
      ['かわいい', '', 'dễ thương', 'a'],
      ['お祝い', 'おいわい', 'quà mừng', 'n'],
      ['お年玉', 'おとしだま', 'tiền mừng tuổi', 'n'],
      ['お見舞い', 'おみまい', 'thăm người ốm', 'n'],
      ['興味', 'きょうみ', 'hứng thú', 'n'],
      ['情報', 'じょうほう', 'thông tin', 'n'],
      ['文法', 'ぶんぽう', 'ngữ pháp', 'n'],
      ['祖父', 'そふ', 'ông (của mình)', 'n'],
      ['祖母', 'そぼ', 'bà (của mình)', 'n'],
      ['孫', 'まご', 'cháu', 'n'],
      ['おじ', '', 'chú, bác (của mình)', 'n'],
      ['おば', '', 'cô, dì (của mình)', 'n'],
      ['管理人', 'かんりにん', 'người quản lý tòa nhà', 'n'],
    ],
    grammar: [
      {
        pattern: 'N（người trên）に いただきます',
        meaning: 'Nhận từ người trên',
        explain: 'Khiêm nhường ngữ của もらいます, dùng khi người cho là người trên (thầy giáo, sếp, người lớn tuổi).',
        examples: [
          ['わたしは {先生|せんせい}に {辞書|じしょ}を いただきました。', 'Tôi đã nhận quyển từ điển từ thầy giáo.'],
        ],
      },
      {
        pattern: 'N（người trên）が くださいます',
        meaning: 'Người trên cho tôi',
        explain: 'Tôn kính ngữ của くれます. Thể ます là くださいます (không phải くだります).',
        examples: [['{社長|しゃちょう}が わたしに お{土産|みやげ}を くださいました。', 'Giám đốc đã cho tôi quà.']],
      },
      {
        pattern: 'N（người dưới, động vật, cây）に やります',
        meaning: 'Cho (em, con, vật nuôi)',
        explain: 'Dùng cho người dưới, động vật, cây cối. Ngày nay nhiều người dùng あげます thay cho やります.',
        examples: [['{毎朝|まいあさ} {花|はな}に {水|みず}を やります。', 'Sáng nào tôi cũng tưới nước cho hoa.']],
      },
      {
        pattern: 'V て いただきます／V て くださいます／V て やります',
        meaning: 'Được người trên làm cho / người trên làm cho / làm cho người dưới',
        explain: 'Mở rộng của ～て もらいます／くれます／あげます (bài 24) theo quan hệ trên dưới.',
        examples: [
          [
            'わたしは {部長|ぶちょう}に {駅|えき}まで {送|おく}って いただきました。',
            'Tôi được trưởng phòng đưa đến ga.',
          ],
          ['{先生|せんせい}が {作文|さくぶん}を {直|なお}して くださいました。', 'Thầy đã sửa bài văn cho tôi.'],
          ['{息子|むすこ}に {絵本|えほん}を {読|よ}んで やりました。', 'Tôi đọc truyện tranh cho con trai.'],
        ],
      },
      {
        pattern: 'V て いただけませんか',
        meaning: 'Có thể làm V giúp tôi được không ạ?',
        explain: 'Nhờ vả lịch sự hơn ～て くださいませんか.',
        examples: [
          [
            'すみませんが、この {書類|しょるい}を チェックして いただけませんか。',
            'Xin lỗi, anh có thể kiểm tra giúp tôi tài liệu này không ạ?',
          ],
        ],
      },
    ],
    kaiwa: {
      title: 'Nhà của thầy Ono',
      context: 'Minh được thầy Ono, giáo viên tiếng Nhật cũ, mời đến nhà chơi ngày Tết.',
      lines: [
        [
          'ミン',
          '{先生|せんせい}、きょうは {招待|しょうたい}して いただいて、ありがとう ございます。',
          'Thưa thầy, em cảm ơn thầy đã mời em hôm nay.',
        ],
        ['おの', 'よく {来|き}て くれましたね。さあ、どうぞ。', 'Em đến chơi thầy vui lắm. Nào, mời em vào.'],
        ['ミン', 'これ、ベトナムの お{茶|ちゃ}です。どうぞ。', 'Đây là trà Việt Nam ạ. Em biếu thầy.'],
        [
          'おの',
          'ありがとう。そういえば、{去年|きょねん} {君|きみ}が くれた コーヒー、おいしかったよ。',
          'Cảm ơn em. Nhắc mới nhớ, cà phê em cho năm ngoái ngon lắm.',
        ],
        [
          'ミン',
          'うれしいです。{先生|せんせい}に いただいた {文法|ぶんぽう}の {本|ほん}、いまも {毎日|まいにち} {使|つか}って います。',
          'Em vui quá. Quyển ngữ pháp thầy cho em, giờ em vẫn dùng mỗi ngày.',
        ],
        ['おのの おくさん', 'あら、{孫|まご}が {来|き}ましたよ。', 'Ồ, cháu đến rồi đấy.'],
        [
          'おの',
          '{孫|まご}に お{年玉|としだま}を やらなければ。ミンくん、あとで {町|まち}を {案内|あんない}して あげよう。',
          'Phải mừng tuổi cho cháu đã. Minh này, lát nữa thầy dẫn em đi dạo phố nhé.',
        ],
        [
          'ミン',
          'ありがとう ございます。ぜひ {案内|あんない}して いただきたいです。',
          'Em cảm ơn thầy. Em rất muốn được thầy dẫn đi ạ.',
        ],
      ],
    },
    listening: {
      title: 'Món quà của giám đốc',
      lines: [
        ['A', 'その ネクタイ、すてきですね。', 'Cà vạt đó đẹp nhỉ.'],
        [
          'B',
          'ありがとう。{誕生日|たんじょうび}に {社長|しゃちょう}が くださったんです。',
          'Cảm ơn. Giám đốc tặng tôi nhân dịp sinh nhật đấy.',
        ],
        [
          'A',
          'いいですね。わたしは {部長|ぶちょう}に {本|ほん}を {貸|か}して いただきました。',
          'Thích thật. Tôi thì được trưởng phòng cho mượn sách.',
        ],
      ],
      questions: [
        {
          q: 'Bさんの ネクタイは だれが くれましたか。',
          options: ['部長', '社長', '友達'],
          answer: 1,
          explain: '社長が くださったんです.',
        },
        {
          q: 'Aさんは 部長に なにを して いただきましたか。',
          options: ['本を 貸して もらった', 'ネクタイを もらった', '駅まで 送って もらった'],
          answer: 0,
          explain: '部長に 本を 貸して いただきました.',
        },
      ],
    },
    practice: [
      {
        q: 'わたしは 先生（　）本を いただきました。',
        options: ['が', 'に', 'を'],
        answer: 1,
        explain: 'Người cho đi với に (hoặc から).',
      },
      {
        q: '課長が わたしに 地図を かいて（　）。',
        options: ['いただきました', 'くださいました', 'やりました'],
        answer: 1,
        explain: 'Người trên là chủ ngữ làm cho tôi: ～て くださいました.',
      },
      {
        q: '犬に えさを（　）。',
        options: ['やります', 'くださいます', 'いただきます'],
        answer: 0,
        explain: 'Cho động vật: やります.',
      },
      {
        q: '「くださいます」の ない形は？',
        options: ['くださらない', 'くだらない', 'くださない'],
        answer: 0,
        explain: 'くださる → くださらない.',
      },
      {
        q: 'わたしは 部長に 仕事を 手伝って（　）。',
        options: ['いただきました', 'くださいました', 'やりました'],
        answer: 0,
        explain: 'Tôi là chủ ngữ, được người trên giúp: ～て いただきました.',
      },
      {
        q: 'すみません、写真を 撮って（　）。',
        options: ['いただけませんか', 'やりませんか', 'くださいましたか'],
        answer: 0,
        explain: 'Nhờ lịch sự: ～て いただけませんか.',
      },
    ],
    order: [
      {
        vi: 'Tôi được thầy giáo sửa bài văn cho.',
        tokens: ['わたしは', '先生に', '作文を', '直して いただきました。'],
      },
      { vi: 'Bà đã đan áo len cho tôi.', tokens: ['祖母が', 'セーターを', '編んで くださいました。'] },
      { vi: 'Tôi đã đọc sách cho con gái.', tokens: ['娘に', '本を', '読んで やりました。'] },
    ],
  },
  {
    n: 42,
    vocab: [
      ['包みます', 'つつみます', 'gói', 'v'],
      ['沸かします', 'わかします', 'đun sôi', 'v'],
      ['混ぜます', 'まぜます', 'trộn', 'v'],
      ['計算します', 'けいさんします', 'tính toán', 'v'],
      ['並びます', 'ならびます', 'xếp hàng', 'v'],
      ['丈夫［な］', 'じょうぶ［な］', 'chắc chắn, bền', 'a'],
      ['アパート', '', 'căn hộ', 'n'],
      ['弁護士', 'べんごし', 'luật sư', 'n'],
      ['音楽家', 'おんがくか', 'nhạc sĩ', 'n'],
      ['子どもたち', 'こどもたち', 'bọn trẻ', 'n'],
      ['自然', 'しぜん', 'thiên nhiên', 'n'],
      ['教育', 'きょういく', 'giáo dục', 'n'],
      ['文化', 'ぶんか', 'văn hóa', 'n'],
      ['社会', 'しゃかい', 'xã hội', 'n'],
      ['政治', 'せいじ', 'chính trị', 'n'],
      ['法律', 'ほうりつ', 'pháp luật', 'n'],
      ['平和', 'へいわ', 'hòa bình', 'n'],
      ['目的', 'もくてき', 'mục đích', 'n'],
      ['留学', 'りゅうがく', 'du học', 'n'],
      ['ボーナス', '', 'tiền thưởng', 'n'],
      ['半分', 'はんぶん', 'một nửa', 'n'],
    ],
    grammar: [
      {
        pattern: 'V る・N の + ために、～',
        meaning: 'Để …, vì (mục đích)',
        explain:
          'Diễn tả mục đích. V là động từ có chủ ý. So với ように (bài 36): ように đi với động từ không chủ ý, khả năng, phủ định.\nN の ために còn có nghĩa "vì lợi ích của N": かぞくの ために はたらきます.',
        examples: [
          [
            '{自分|じぶん}の {店|みせ}を {持|も}つ ために、{貯金|ちょきん}して います。',
            'Tôi đang tiết kiệm để có cửa hàng riêng.',
          ],
          [
            '{健康|けんこう}の ために、{毎朝|まいあさ} {走|はし}って います。',
            'Vì sức khỏe, sáng nào tôi cũng chạy bộ.',
          ],
        ],
      },
      {
        pattern: 'V る の に／N に + 使います・いいです・便利です・かかります',
        meaning: 'Dùng để V / tốn … để V',
        explain: 'Chỉ công dụng hoặc chi phí, thời gian cần cho việc V.',
        examples: [
          ['この はさみは {花|はな}を {切|き}るのに {使|つか}います。', 'Cái kéo này dùng để cắt hoa.'],
          ['{引|ひ}っ{越|こ}しするのに ５{万|まん}{円|えん} かかりました。', 'Chuyển nhà tốn 5 vạn yên.'],
          ['この かばんは {旅行|りょこう}に {便利|べんり}です。', 'Cái túi này tiện cho đi du lịch.'],
        ],
      },
      {
        pattern: 'Số lượng + は／も',
        meaning: 'Ít nhất … / tới tận …',
        explain: 'は: ước lượng tối thiểu (ít nhất). も: nhấn mạnh số lượng nhiều hơn mong đợi.',
        examples: [
          [
            '{東京|とうきょう}で {住|す}むには、１か{月|げつ} １５{万|まん}{円|えん}は {必要|ひつよう}です。',
            'Sống ở Tokyo mỗi tháng cần ít nhất 15 vạn yên.',
          ],
          [
            'ラーメンを {食|た}べるのに、１{時間|じかん}も {並|なら}びました。',
            'Để ăn ramen mà xếp hàng tới tận 1 tiếng.',
          ],
        ],
      },
    ],
    kaiwa: {
      title: 'Dùng tiền thưởng',
      context: 'Cuối năm có tiền thưởng. Minh và Kenta bàn sẽ dùng vào việc gì.',
      lines: [
        ['けんた', 'ボーナス、なにに {使|つか}う？', 'Tiền thưởng cậu dùng vào việc gì?'],
        [
          'ミン',
          '{半分|はんぶん}は {国|くに}の {家族|かぞく}に {送|おく}る。のこりは {大学院|だいがくいん}に {入|はい}る ために {貯金|ちょきん}する つもり。',
          'Một nửa tớ gửi về cho gia đình. Phần còn lại tớ định để dành để học cao học.',
        ],
        [
          'けんた',
          'えらいなあ。ぼくは コーヒーの {機械|きかい}を {買|か}おうと {思|おも}って いるんだ。カフェを {開|ひら}く ために、{練習|れんしゅう}したいから。',
          'Giỏi thật. Tớ định mua máy pha cà phê. Để mở quán thì tớ muốn luyện tập.',
        ],
        ['ミン', 'いい {機械|きかい}は {高|たか}いでしょう？', 'Máy tốt thì đắt nhỉ?'],
        [
          'けんた',
          'うん、２０{万|まん}{円|えん}は かかるよ。でも、おいしい コーヒーを いれるのに {必要|ひつよう}なんだ。',
          'Ừ, ít nhất 20 vạn yên đấy. Nhưng để pha cà phê ngon thì cần.',
        ],
        [
          'ミン',
          '{開店|かいてん}したら、ぼくが {最初|さいしょ}の お{客|きゃく}さんに なるよ。',
          'Khi mở quán, tớ sẽ là vị khách đầu tiên.',
        ],
      ],
    },
    listening: {
      title: 'Giới thiệu sản phẩm',
      lines: [
        ['A', 'こちらの なべは とても {便利|べんり}ですよ。', 'Cái nồi này rất tiện đấy ạ.'],
        [
          'A',
          'お{湯|ゆ}を {沸|わ}かすのにも、スープを {作|つく}るのにも {使|つか}えます。',
          'Dùng để đun nước hay nấu canh đều được.',
        ],
        ['B', 'お{湯|ゆ}を {沸|わ}かすのに どのくらい かかりますか。', 'Đun sôi nước mất bao lâu ạ?'],
        ['A', '３{分|ぷん}しか かかりません。', 'Chỉ mất 3 phút thôi ạ.'],
      ],
      questions: [
        {
          q: 'この なべは なにに 使えますか。',
          options: ['お湯を 沸かす・スープを 作る', 'ご飯を 炊くだけ', 'パンを 焼く'],
          answer: 0,
          explain: 'お湯を 沸かすのにも、スープを 作るのにも 使えます.',
        },
        {
          q: 'お湯を 沸かすのに 何分 かかりますか。',
          options: ['3分', '5分', '10分'],
          answer: 0,
          explain: '３分しか かかりません.',
        },
      ],
    },
    practice: [
      {
        q: '日本の 文化を 研究する（　）、日本へ 来ました。',
        options: ['ために', 'ように', 'のに'],
        answer: 0,
        explain: 'Động từ có chủ ý + mục đích: ために.',
      },
      { q: '家族（　）ために、働いて います。', options: ['が', 'の', 'に'], answer: 1, explain: 'N の ために.' },
      {
        q: 'この ナイフは パンを 切る（　）使います。',
        options: ['ために', 'のに', 'ように'],
        answer: 1,
        explain: 'Công dụng: V る のに 使います.',
      },
      {
        q: 'この 辞書は 漢字を 調べる（　）便利です。',
        options: ['のに', 'ために は', 'ので'],
        answer: 0,
        explain: '～のに 便利です.',
      },
      {
        q: '家を 建てるのに、3000万円（　）かかりました。',
        options: ['も', 'しか', 'だけ'],
        answer: 0,
        explain: 'Nhấn mạnh nhiều: も.',
      },
      {
        q: 'この 仕事は 1週間（　）かかるでしょう。（ít nhất）',
        options: ['は', 'も', 'しか'],
        answer: 0,
        explain: 'Ước lượng tối thiểu: は.',
      },
    ],
    order: [
      {
        vi: 'Tôi học tiếng Nhật để làm việc ở Nhật.',
        tokens: ['日本で', '働く ために、', '日本語を', '勉強して います。'],
      },
      { vi: 'Cái hộp này dùng để đựng thư.', tokens: ['この 箱は', '手紙を 入れるのに', '使います。'] },
      { vi: 'Đến sân bay mất tới 2 tiếng.', tokens: ['空港まで', '2時間も', 'かかりました。'] },
    ],
  },
  {
    n: 43,
    vocab: [
      ['増えます', 'ふえます', 'tăng lên', 'v'],
      ['減ります', 'へります', 'giảm đi', 'v'],
      ['上がります', 'あがります', '(giá) tăng', 'v'],
      ['下がります', 'さがります', '(giá) giảm', 'v'],
      ['切れます', 'きれます', 'đứt', 'v'],
      ['とれます', '', 'bung, tuột ra', 'v'],
      ['落ちます', 'おちます', 'rơi', 'v'],
      ['なくなります', '', 'hết', 'v'],
      ['変［な］', 'へん［な］', 'kỳ lạ', 'a'],
      ['幸せ［な］', 'しあわせ［な］', 'hạnh phúc', 'a'],
      ['うまい', '', 'ngon, giỏi', 'a'],
      ['まずい', '', 'dở', 'a'],
      ['つまらない', '', 'chán', 'a'],
      ['優しい', 'やさしい', 'hiền', 'a'],
      ['ガソリン', '', 'xăng', 'n'],
      ['火', 'ひ', 'lửa', 'n'],
      ['ひも', '', 'dây', 'n'],
      ['ボタン', '', 'cúc áo', 'n'],
      ['今にも', 'いまにも', 'sắp sửa', 'adv'],
      ['ちょっと 行って きます', '', 'tôi đi một chút rồi về', 'exp'],
    ],
    grammar: [
      {
        pattern: 'V ます + そうです',
        meaning: 'Có vẻ sắp V',
        explain: 'Dự đoán việc sắp xảy ra dựa vào những gì nhìn thấy. Hay đi với 今にも, もうすぐ.',
        examples: [
          ['{今|いま}にも {雨|あめ}が {降|ふ}りそうです。', 'Trời có vẻ sắp mưa đến nơi.'],
          ['シャツの ボタンが とれそうです。', 'Cúc áo sơ mi có vẻ sắp bung.'],
        ],
      },
      {
        pattern: 'い-adj（～い）／な-adj + そうです',
        meaning: 'Trông có vẻ …',
        explain:
          'Đánh giá qua vẻ bề ngoài. い-adj bỏ い: おいしそう. いい → よさそう. ない → なさそう. Không dùng cho tính từ nhìn là biết ngay (きれい, あかい).',
        examples: [
          ['この ケーキは おいしそうですね。', 'Bánh này trông ngon nhỉ.'],
          ['{田中|たなか}さんは {幸|しあわ}せそうです。', 'Chị Tanaka trông có vẻ hạnh phúc.'],
        ],
      },
      {
        pattern: '～そうな N／～そうに V',
        meaning: 'N trông có vẻ … / làm V với vẻ …',
        explain: 'そう chia như な-adj.',
        examples: [
          ['{子|こ}どもたちが {楽|たの}しそうに {遊|あそ}んで います。', 'Bọn trẻ đang chơi trông có vẻ vui.'],
        ],
      },
      {
        pattern: 'V て きます',
        meaning: 'Đi làm V rồi quay lại',
        explain: 'Đi đến một nơi, làm việc gì đó rồi trở về chỗ cũ.',
        examples: [
          ['ちょっと たばこを {買|か}って きます。', 'Tôi đi mua thuốc lá một chút rồi về.'],
          ['{駅|えき}で {時刻表|じこくひょう}を もらって きました。', 'Tôi đã ra ga lấy bảng giờ tàu về.'],
        ],
      },
    ],
    kaiwa: {
      title: 'Quán ăn mới',
      context: 'Giờ nghỉ trưa, Minh và chị Tanaka đi qua một quán ăn mới.',
      lines: [
        ['たなか', 'あ、{新|あたら}しい {店|みせ}が できましたね。', 'A, có quán mới mở nhỉ.'],
        [
          'ミン',
          'メニューの {写真|しゃしん}を {見|み}て ください。この カレー、からそうですね。',
          'Chị xem ảnh thực đơn này. Món cà ri này trông cay nhỉ.',
        ],
        [
          'たなか',
          'でも、おいしそう。{店|みせ}の {人|ひと}も やさしそうですよ。',
          'Nhưng trông ngon. Người bán cũng có vẻ hiền.',
        ],
        [
          'ミン',
          'あれ、{空|そら}が {暗|くら}く なりましたね。{今|いま}にも {雨|あめ}が {降|ふ}りそうです。',
          'Ơ, trời tối lại rồi. Có vẻ sắp mưa đến nơi.',
        ],
        ['たなか', 'かさ、{持|も}って いないんです。', 'Chị không mang ô.'],
        [
          'ミン',
          'じゃ、{会社|かいしゃ}へ {戻|もど}って、かさを {取|と}って きます。さきに {入|はい}って いて ください。',
          'Vậy em quay về công ty lấy ô rồi lại đây. Chị vào trước đi ạ.',
        ],
        ['たなか', 'ありがとう。{席|せき}を とって おきますね。', 'Cảm ơn em. Chị giữ chỗ sẵn nhé.'],
      ],
    },
    listening: {
      title: 'Trước khi ra ngoài',
      lines: [
        ['A', 'ちょっと コンビニへ {行|い}って きます。', 'Tớ ra cửa hàng tiện lợi một chút rồi về.'],
        [
          'B',
          'あ、{牛乳|ぎゅうにゅう}が なくなりそうだから、{買|か}って きて くれる？',
          'À, sữa sắp hết rồi, mua giúp tớ được không?',
        ],
        ['A', 'いいよ。ほかには？', 'Được. Còn gì nữa không?'],
        [
          'B',
          'パンも。あ、そとは {寒|さむ}そうだから、コートを {着|き}て いって。',
          'Cả bánh mì nữa. À, ngoài trời trông lạnh, mặc áo khoác vào nhé.',
        ],
      ],
      questions: [
        {
          q: 'Aさんは どこへ 行きますか。',
          options: ['スーパー', 'コンビニ', '駅'],
          answer: 1,
          explain: 'コンビニへ 行って きます.',
        },
        {
          q: 'Aさんは なにを 買って きますか。',
          options: ['牛乳と パン', '牛乳だけ', 'コートと パン'],
          answer: 0,
          explain: '牛乳 と パンも.',
        },
      ],
    },
    practice: [
      {
        q: '荷物が 落ち（　）です。気を つけて。',
        options: ['そう', 'よう', 'らしい'],
        answer: 0,
        explain: 'V ます + そうです: sắp rơi.',
      },
      {
        q: 'この 料理は 辛（　）ですね。',
        options: ['いそう', 'そう', 'くそう'],
        answer: 1,
        explain: 'い-adj bỏ い + そう.',
      },
      {
        q: '「いい」+ そうです は？',
        options: ['いいそう', 'よさそう', 'よいそう'],
        answer: 1,
        explain: 'いい → よさそう.',
      },
      {
        q: 'あの 人は 元気（　）です。',
        options: ['そう', 'なそう', 'だそう'],
        answer: 0,
        explain: 'な-adj + そう (không có な).',
      },
      {
        q: '子どもが うれし（　）笑って います。',
        options: ['そうな', 'そうに', 'そうで'],
        answer: 1,
        explain: 'Bổ nghĩa động từ: ～そうに.',
      },
      {
        q: '飲み物を 買って（　）。すぐ 戻ります。',
        options: ['きます', 'いきます', 'みます'],
        answer: 0,
        explain: 'Đi rồi về: ～て きます.',
      },
    ],
    order: [
      { vi: 'Sợi dây này có vẻ sắp đứt.', tokens: ['この ひもは', '切れ', 'そうです。'] },
      { vi: 'Đó là một bộ phim trông có vẻ thú vị.', tokens: ['おもしろ', 'そうな', '映画ですね。'] },
      { vi: 'Tôi đi lấy đồ ở bưu điện rồi về.', tokens: ['郵便局で', '荷物を', 'もらって きます。'] },
    ],
  },
  {
    n: 44,
    vocab: [
      ['泣きます', 'なきます', 'khóc', 'v'],
      ['笑います', 'わらいます', 'cười', 'v'],
      ['眠ります', 'ねむります', 'ngủ', 'v'],
      ['乾きます', 'かわきます', 'khô', 'v'],
      ['ぬれます', '', 'ướt', 'v'],
      ['滑ります', 'すべります', 'trơn, trượt', 'v'],
      ['起きます', 'おきます', 'xảy ra', 'v'],
      ['調節します', 'ちょうせつします', 'điều chỉnh', 'v'],
      ['安全［な］', 'あんぜん［な］', 'an toàn', 'a'],
      ['危険［な］', 'きけん［な］', 'nguy hiểm', 'a'],
      ['濃い', 'こい', 'đậm', 'a'],
      ['薄い', 'うすい', 'nhạt, mỏng', 'a'],
      ['厚い', 'あつい', 'dày', 'a'],
      ['太い', 'ふとい', 'to, mập', 'a'],
      ['細い', 'ほそい', 'mảnh, gầy', 'a'],
      ['空気', 'くうき', 'không khí', 'n'],
      ['涙', 'なみだ', 'nước mắt', 'n'],
      ['和食', 'わしょく', 'món Nhật', 'n'],
      ['洋食', 'ようしょく', 'món Âu', 'n'],
      ['おかず', '', 'thức ăn kèm cơm', 'n'],
      ['量', 'りょう', 'lượng', 'n'],
      ['～倍', '～ばい', 'gấp ～ lần', 'n'],
      ['シングル', '', 'phòng đơn', 'n'],
      ['ツイン', '', 'phòng đôi', 'n'],
    ],
    grammar: [
      {
        pattern: 'V ます／い-adj（～い）／な-adj + すぎます',
        meaning: 'Quá …',
        explain:
          'Vượt quá mức thích hợp, thường mang nghĩa tiêu cực. すぎます chia như động từ nhóm II: のみすぎて, たかすぎない.',
        examples: [
          ['ゆうべ お{酒|さけ}を {飲|の}みすぎました。', 'Tối qua tôi uống rượu quá nhiều.'],
          ['この ズボンは {長|なが}すぎます。', 'Cái quần này dài quá.'],
        ],
      },
      {
        pattern: 'V ます + やすい／にくい',
        meaning: 'Dễ V / khó V',
        explain: 'Chia như い-adj. Có thể chỉ tính chất của vật (dễ dùng) hoặc khuynh hướng (dễ vỡ, dễ bị cảm).',
        examples: [
          ['この ペンは {書|か}きやすいです。', 'Cây bút này dễ viết.'],
          ['この コップは {割|わ}れにくいです。', 'Cái cốc này khó vỡ.'],
        ],
      },
      {
        pattern: 'N を い-adj（～く）／な-adj（～に）／N に します',
        meaning: 'Làm cho N trở nên …',
        explain: 'Chủ ý thay đổi trạng thái của N. So sánh: ～く／～に なります (tự thay đổi, bài 19).',
        examples: [
          ['{音|おと}を {小|ちい}さく して ください。', 'Hãy vặn nhỏ âm thanh.'],
          ['{部屋|へや}を きれいに しました。', 'Tôi đã dọn phòng sạch sẽ.'],
          ['{髪|かみ}を {短|みじか}く して ください。', 'Hãy cắt tóc ngắn cho tôi.'],
        ],
      },
      {
        pattern: 'N に します',
        meaning: 'Chọn, quyết định N',
        explain: 'Khi lựa chọn (gọi món, chọn phòng…).',
        examples: [['わたしは コーヒーに します。', 'Tôi chọn cà phê.']],
      },
    ],
    kaiwa: {
      title: 'Ở tiệm cắt tóc',
      context: 'Minh đi cắt tóc lần đầu ở Nhật.',
      lines: [
        ['びようし', 'きょうは どう しますか。', 'Hôm nay anh muốn cắt thế nào ạ?'],
        [
          'ミン',
          '{髪|かみ}が {長|なが}すぎるので、{短|みじか}く して ください。',
          'Tóc tôi dài quá, cắt ngắn giúp tôi.',
        ],
        ['びようし', 'どのくらい {短|みじか}く しましょうか。', 'Cắt ngắn khoảng bao nhiêu ạ?'],
        ['ミン', 'この {写真|しゃしん}と {同|おな}じように して ください。', 'Làm giống như ảnh này giúp tôi.'],
        [
          'びようし',
          'わかりました。この {髪型|かみがた}は {洗|あら}いやすいし、{乾|かわ}きやすいですよ。',
          'Vâng. Kiểu tóc này dễ gội, lại nhanh khô.',
        ],
        [
          'ミン',
          'いいですね。あ、{前|まえ}は あまり {短|みじか}く しないで ください。',
          'Hay quá. À, phía trước đừng cắt ngắn quá nhé.',
        ],
        [
          'びようし',
          'はい。シャンプーは ミントと ラベンダーが ありますが…',
          'Vâng. Dầu gội có loại bạc hà và oải hương…',
        ],
        ['ミン', 'じゃ、ミントに します。', 'Vậy tôi chọn bạc hà.'],
      ],
    },
    listening: {
      title: 'Đặt phòng khách sạn',
      lines: [
        [
          'A',
          'シングルと ツインが ありますが、どちらに しますか。',
          'Có phòng đơn và phòng đôi, quý khách chọn loại nào?',
        ],
        ['B', 'シングルに します。', 'Tôi chọn phòng đơn.'],
        ['A', 'こちらの へやは {駅|えき}に {近|ちか}くて、{便利|べんり}ですよ。', 'Phòng này gần ga, tiện lắm ạ.'],
        [
          'B',
          'でも、{電車|でんしゃ}の {音|おと}で {眠|ねむ}りにくくないですか。',
          'Nhưng tiếng tàu có làm khó ngủ không?',
        ],
        ['A', 'まどが {厚|あつ}いので、だいじょうぶです。', 'Cửa sổ dày nên không sao ạ.'],
      ],
      questions: [
        {
          q: 'Bさんは どちらの へやに しましたか。',
          options: ['シングル', 'ツイン', 'まだ 決めて いない'],
          answer: 0,
          explain: 'シングルに します.',
        },
        {
          q: 'どうして 電車の 音は だいじょうぶですか。',
          options: ['電車が 少ないから', 'まどが 厚いから', '駅から 遠いから'],
          answer: 1,
          explain: 'まどが 厚いので.',
        },
      ],
    },
    practice: [
      {
        q: 'この 問題は 難し（　）、わかりません。',
        options: ['すぎて', 'いすぎて', 'くすぎて'],
        answer: 0,
        explain: 'い-adj bỏ い + すぎます.',
      },
      {
        q: 'ゆうべ 食べ（　）、おなかが 痛いです。',
        options: ['すぎて', 'やすくて', 'にくくて'],
        answer: 0,
        explain: 'Ăn quá nhiều: 食べすぎて.',
      },
      {
        q: 'この 靴は 歩き（　）です。',
        options: ['やすい', 'すぎ', 'そう'],
        answer: 0,
        explain: 'Dễ đi: 歩きやすい.',
      },
      {
        q: '雪の 日は 道が 滑り（　）です。気を つけて。',
        options: ['やすい', 'にくい', 'すぎる'],
        answer: 0,
        explain: 'Dễ trơn: 滑りやすい.',
      },
      {
        q: 'テレビの 音を 大き（　）して ください。',
        options: ['く', 'に', 'で'],
        answer: 0,
        explain: 'い-adj → ～く します.',
      },
      {
        q: '部屋を 静か（　）して ください。',
        options: ['く', 'に', 'で'],
        answer: 1,
        explain: 'な-adj → ～に します.',
      },
    ],
    order: [
      { vi: 'Cái túi này nặng quá.', tokens: ['この かばんは', '重', 'すぎます。'] },
      { vi: 'Chữ của thầy giáo dễ đọc.', tokens: ['先生の 字は', '読み', 'やすいです。'] },
      { vi: 'Hãy làm cà phê nhạt hơn một chút.', tokens: ['コーヒーを', 'もう 少し', '薄く', 'して ください。'] },
    ],
  },
  {
    n: 45,
    vocab: [
      ['信じます', 'しんじます', 'tin', 'v'],
      ['キャンセルします', '', 'hủy', 'v'],
      ['知らせます', 'しらせます', 'thông báo', 'v'],
      ['保証書', 'ほしょうしょ', 'giấy bảo hành', 'n'],
      ['領収書', 'りょうしゅうしょ', 'hóa đơn', 'n'],
      ['キャンプ', '', 'cắm trại', 'n'],
      ['中止', 'ちゅうし', 'hủy bỏ, ngừng', 'n'],
      ['点', 'てん', 'điểm', 'n'],
      ['うまく いきません', '', 'không suôn sẻ', 'exp'],
      ['非常ボタン', 'ひじょうボタン', 'nút khẩn cấp', 'n'],
      ['係員', 'かかりいん', 'nhân viên phụ trách', 'n'],
      ['エレベーター', '', 'thang máy', 'n'],
      ['途中', 'とちゅう', 'giữa chừng', 'n'],
      ['遅刻', 'ちこく', 'đi trễ', 'n'],
      ['間違い電話', 'まちがいでんわ', 'gọi nhầm số', 'n'],
      ['せっかく', '', 'đã cất công', 'adv'],
      ['一生懸命', 'いっしょうけんめい', 'hết sức mình', 'adv'],
      ['なのに', '', 'thế mà', 'exp'],
      ['ひどい', '', 'tệ, quá đáng', 'a'],
      ['悔しい', 'くやしい', 'tiếc, cay cú', 'a'],
    ],
    grammar: [
      {
        pattern: 'V る／V ない／V た／い-adj／な-adj な／N の + 場合は、～',
        meaning: 'Trường hợp …, thì …',
        explain: 'Nêu một tình huống giả định, rồi chỉ dẫn cách xử lý. Hay dùng trong hướng dẫn, quy định.',
        examples: [
          [
            '{火事|かじ}の {場合|ばあい}は、エレベーターを {使|つか}わないで ください。',
            'Trường hợp hỏa hoạn, đừng dùng thang máy.',
          ],
          [
            '{会議|かいぎ}に {間|ま}に{合|あ}わない {場合|ばあい}は、{連絡|れんらく}して ください。',
            'Trường hợp không kịp cuộc họp thì hãy liên lạc.',
          ],
        ],
      },
      {
        pattern: 'Thể thông thường + のに、～',
        meaning: 'Thế mà, mặc dù … vậy mà',
        explain:
          'Kết quả trái với mong đợi, kèm cảm xúc bất mãn, tiếc nuối, ngạc nhiên. Danh từ, な-adj: だ → な (やすみなのに).\nVế sau không dùng ý chí, nhờ vả, mệnh lệnh. Khác が/けど ở chỗ có cảm xúc mạnh.',
        examples: [
          ['{約束|やくそく}を したのに、{彼|かれ}は {来|き}ませんでした。', 'Đã hẹn rồi thế mà anh ấy không đến.'],
          ['{日曜日|にちようび}なのに、{仕事|しごと}を しなければ なりません。', 'Chủ nhật mà vẫn phải làm việc.'],
        ],
      },
      {
        pattern: 'せっかく V た のに、～',
        meaning: 'Đã cất công … vậy mà …',
        explain:
          'せっかく nhấn mạnh công sức đã bỏ ra, đi với のに để bày tỏ sự tiếc nuối khi kết quả không như mong muốn.',
        examples: [
          [
            'せっかく {早|はや}く {来|き}たのに、{店|みせ}は {休|やす}みでした。',
            'Đã cất công đến sớm vậy mà quán lại nghỉ.',
          ],
          ['せっかく {作|つく}ったのに、{誰|だれ}も {食|た}べませんでした。', 'Đã cất công nấu vậy mà chẳng ai ăn.'],
        ],
      },
    ],
    kaiwa: {
      title: 'Kỳ thi đầu tiên',
      context: 'Minh vừa nhận kết quả bài thi thử N3. Lan hỏi thăm.',
      lines: [
        [
          'ラン',
          'ミンさん、{模擬試験|もぎしけん}の {結果|けっか}は どうでしたか。',
          'Minh ơi, kết quả thi thử thế nào?',
        ],
        [
          'ミン',
          'だめでした。{毎晩|まいばん} {一生懸命|いっしょうけんめい} {勉強|べんきょう}したのに、５{点|てん} たりなかったんです。',
          'Trượt rồi. Tối nào tớ cũng học hết sức, vậy mà thiếu 5 điểm.',
        ],
        ['ラン', 'それは くやしいですね。どこが むずかしかったですか。', 'Tiếc thật. Phần nào khó thế?'],
        [
          'ミン',
          '{聴解|ちょうかい}です。{時間|じかん}が {足|た}りない {場合|ばあい}は、つぎの {問題|もんだい}に {進|すす}んだ ほうが いいのに、ずっと {考|かんが}えて しまって…',
          'Phần nghe. Trường hợp không đủ thời gian thì nên chuyển sang câu sau, vậy mà tớ cứ nghĩ mãi…',
        ],
        [
          'ラン',
          'まだ ３か{月|げつ} ありますよ。いっしょに {練習|れんしゅう}しませんか。',
          'Vẫn còn 3 tháng mà. Cùng luyện với tớ không?',
        ],
        [
          'ミン',
          'ありがとう。こんどは {絶対|ぜったい}に {合格|ごうかく}します！',
          'Cảm ơn cậu. Lần này tớ nhất định sẽ đỗ!',
        ],
      ],
    },
    listening: {
      title: 'Thông báo cắm trại',
      lines: [
        ['A', 'あしたの キャンプに ついて {連絡|れんらく}します。', 'Tôi thông báo về buổi cắm trại ngày mai.'],
        [
          'A',
          '{雨|あめ}の {場合|ばあい}は {中止|ちゅうし}です。{朝|あさ} ７{時|じ}に メールで {知|し}らせます。',
          'Trường hợp mưa sẽ hủy. 7 giờ sáng chúng tôi sẽ báo qua email.',
        ],
        [
          'A',
          '{遅|おく}れる {場合|ばあい}は、{係員|かかりいん}に {電話|でんわ}して ください。',
          'Trường hợp đến muộn, hãy gọi cho người phụ trách.',
        ],
      ],
      questions: [
        {
          q: '雨の 場合は どう なりますか。',
          options: ['時間を 変える', '中止に なる', '場所を 変える'],
          answer: 1,
          explain: '雨の 場合は 中止です.',
        },
        {
          q: '遅れる 場合は どう しますか。',
          options: ['メールを 送る', '係員に 電話する', '先に 行く'],
          answer: 1,
          explain: '係員に 電話して ください.',
        },
      ],
    },
    practice: [
      {
        q: '地震（　）場合は、机の 下に 入って ください。',
        options: ['が', 'の', 'な'],
        answer: 1,
        explain: 'N の 場合は.',
      },
      {
        q: 'サイズが 合わない（　）は、交換できます。',
        options: ['場合', 'ので', 'のに'],
        answer: 0,
        explain: '～場合は: trường hợp.',
      },
      {
        q: '薬を 飲んだ（　）、熱が 下がりません。',
        options: ['のに', 'ので', 'から'],
        answer: 0,
        explain: 'Trái với mong đợi: のに.',
      },
      {
        q: 'きょうは 休み（　）のに、会社へ 行きました。',
        options: ['だ', 'な', 'の'],
        answer: 1,
        explain: 'Danh từ + な + のに.',
      },
      {
        q: 'Câu nào dùng のに đúng?',
        options: [
          '寒いのに、窓を 閉めて ください。',
          '寒いのに、彼は 半袖で 出かけました。',
          '寒いのに、コートを 着ましょう。',
        ],
        answer: 1,
        explain: 'Vế sau của のに không dùng nhờ vả, rủ rê.',
      },
      {
        q: 'せっかく 作った（　）、だれも 食べませんでした。',
        options: ['のに', 'ので', '場合'],
        answer: 0,
        explain: 'せっかく ～のに: đã cất công mà…',
      },
    ],
    order: [
      {
        vi: 'Trường hợp bị mất thẻ, hãy liên lạc ngay.',
        tokens: ['カードを', 'なくした 場合は、', 'すぐ', '連絡して ください。'],
      },
      { vi: 'Đã đặt chỗ rồi vậy mà không có tên tôi.', tokens: ['予約したのに、', 'わたしの 名前が', 'ありません。'] },
      { vi: 'Đã là tháng Tư rồi vậy mà vẫn lạnh.', tokens: ['もう 4月なのに、', 'まだ', '寒いです。'] },
    ],
  },
];
