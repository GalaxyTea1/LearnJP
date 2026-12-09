import type { MinnaLesson } from './types';

export const lessons: MinnaLesson[] = [
  {
    n: 26,
    vocab: [
      ['見ます', 'みます', 'xem, khám (bệnh)', 'v'],
      ['探します', 'さがします', 'tìm kiếm', 'v'],
      ['遅れます', 'おくれます', 'trễ, muộn', 'v'],
      ['間に合います', 'まにあいます', 'kịp giờ', 'v'],
      ['やります', '', 'làm (thân mật)', 'v'],
      ['申し込みます', 'もうしこみます', 'đăng ký', 'v'],
      ['連絡します', 'れんらくします', 'liên lạc', 'v'],
      ['都合が いい', 'つごうが いい', 'thuận tiện', 'exp'],
      ['気分が 悪い', 'きぶんが わるい', 'thấy khó chịu trong người', 'exp'],
      ['履歴書', 'りれきしょ', 'sơ yếu lý lịch', 'n'],
      ['面接', 'めんせつ', 'phỏng vấn', 'n'],
      ['敬語', 'けいご', 'kính ngữ', 'n'],
      ['言葉づかい', 'ことばづかい', 'cách dùng từ', 'n'],
      ['先輩', 'せんぱい', 'đàn anh, đàn chị', 'n'],
      ['今度', 'こんど', 'lần tới', 'n'],
      ['ずいぶん', '', 'khá là, rất', 'adv'],
      ['直接', 'ちょくせつ', 'trực tiếp', 'adv'],
      ['いつでも', '', 'bất cứ lúc nào', 'adv'],
      ['どこでも', '', 'bất cứ đâu', 'adv'],
      ['だれでも', '', 'bất cứ ai', 'pron'],
      ['なんでも', '', 'bất cứ cái gì', 'pron'],
      ['こんな ～', '', '～ như thế này', 'exp'],
    ],
    grammar: [
      {
        pattern: 'Thể thông thường + んです',
        meaning: 'Giải thích, hỏi lý do, nhấn mạnh hoàn cảnh',
        explain:
          'んです dùng khi người nói muốn giải thích hoàn cảnh, hoặc hỏi để biết thêm về điều mình thấy. Danh từ và な-adj: thay だ bằng な (びょうきなんです).\nTrong văn viết dùng のです. Đừng lạm dụng: câu chỉ báo tin đơn thuần thì không cần んです.',
        examples: [
          ['どう したんですか。— {頭|あたま}が {痛|いた}いんです。', 'Bạn sao vậy? — Tôi bị đau đầu.'],
          [
            '{日本語|にほんご}が {上手|じょうず}ですね。どこで {習|なら}ったんですか。',
            'Bạn giỏi tiếng Nhật thật. Bạn đã học ở đâu vậy?',
          ],
        ],
      },
      {
        pattern: '～んですが、V て いただけませんか',
        meaning: 'Tôi … , anh/chị có thể làm V giúp tôi được không?',
        explain:
          'Dùng ～んですが để mở đầu, nêu hoàn cảnh, rồi nhờ vả rất lịch sự bằng ～て いただけませんか. Có thể bỏ lửng sau ～んですが khi người nghe đã hiểu ý.',
        examples: [
          [
            '{履歴書|りれきしょ}を {書|か}いたんですが、ちょっと {見|み}て いただけませんか。',
            'Tôi đã viết sơ yếu lý lịch, anh có thể xem giúp tôi một chút không?',
          ],
          ['{道|みち}が わからないんですが…', 'Tôi không biết đường…'],
        ],
      },
      {
        pattern: '疑問詞 + V たら いいですか',
        meaning: 'Nên làm V như thế nào / ở đâu / khi nào?',
        explain: 'Xin lời khuyên hoặc chỉ dẫn. Thường đi với ～んですが ở phía trước.',
        examples: [
          [
            '{敬語|けいご}を {勉強|べんきょう}したいんですが、どの {本|ほん}を {読|よ}んだら いいですか。',
            'Tôi muốn học kính ngữ, tôi nên đọc quyển nào?',
          ],
          ['どこに {連絡|れんらく}したら いいですか。', 'Tôi nên liên lạc với chỗ nào?'],
        ],
      },
      {
        pattern: '疑問詞 + でも',
        meaning: 'Bất cứ … cũng',
        explain: 'いつでも, どこでも, だれでも, なんでも: không giới hạn thời gian, nơi chốn, người, vật.',
        examples: [
          [
            'わからない ことが あったら、いつでも {聞|き}いて ください。',
            'Có gì không hiểu thì cứ hỏi bất cứ lúc nào.',
          ],
        ],
      },
    ],
    kaiwa: {
      title: 'Nhờ đàn anh xem hồ sơ',
      context: 'Lan sắp đi phỏng vấn xin việc. Cô nhờ anh Suzuki, đàn anh cùng trường, xem giúp sơ yếu lý lịch.',
      lines: [
        [
          'すずき',
          'ランさん、げんきが ないですね。どう したんですか。',
          'Lan này, trông em không được khỏe. Em sao vậy?',
        ],
        [
          'ラン',
          'じつは、{来週|らいしゅう} {面接|めんせつ}が あるんです。それで、ちょっと {心配|しんぱい}なんです。',
          'Thật ra tuần sau em có buổi phỏng vấn. Vì vậy em hơi lo.',
        ],
        ['すずき', 'そうなんですか。どこの {会社|かいしゃ}ですか。', 'Vậy à. Công ty nào thế?'],
        [
          'ラン',
          'りょこうの {会社|かいしゃ}です。あのう、{履歴書|りれきしょ}を {書|か}いたんですが、{見|み}て いただけませんか。',
          'Công ty du lịch ạ. À… em đã viết sơ yếu lý lịch, anh xem giúp em được không ạ?',
        ],
        [
          'すずき',
          'いいですよ。…うん、よく {書|か}けて いますね。でも、ここは もう すこし くわしく {書|か}いて ください。',
          'Được chứ. …Ừm, viết tốt đấy. Nhưng chỗ này em viết chi tiết thêm một chút nhé.',
        ],
        [
          'ラン',
          'わかりました。それから、{面接|めんせつ}の {練習|れんしゅう}は どう したら いいですか。',
          'Em hiểu rồi. Còn luyện phỏng vấn thì em nên làm thế nào ạ?',
        ],
        [
          'すずき',
          '{大学|だいがく}の キャリアセンターで {練習|れんしゅう}できますよ。だれでも {使|つか}えます。',
          'Em có thể luyện ở trung tâm hướng nghiệp của trường. Ai cũng dùng được.',
        ],
        [
          'ラン',
          'そうなんですか。ありがとう ございます。{今度|こんど} {何|なに}か おごります。',
          'Thế ạ. Em cảm ơn anh. Lần tới em mời anh món gì đó.',
        ],
      ],
    },
    listening: {
      title: 'Ở quầy lễ tân',
      lines: [
        [
          'A',
          'すみません、さっき この {辺|へん}で スマホを なくしたんですが…',
          'Xin lỗi, lúc nãy tôi làm mất điện thoại ở quanh đây…',
        ],
        ['B', 'どんな スマホですか。', 'Điện thoại như thế nào ạ?'],
        ['A', 'くろい スマホです。カバーは あかいんです。', 'Điện thoại màu đen. Ốp màu đỏ ạ.'],
        [
          'B',
          'まだ {届|とど}いて いませんね。この {紙|かみ}に {名前|なまえ}と {電話|でんわ}{番号|ばんごう}を {書|か}いて ください。{見|み}つかったら、{連絡|れんらく}します。',
          'Chưa có ai mang đến. Anh viết tên và số điện thoại vào tờ giấy này. Tìm thấy chúng tôi sẽ liên lạc.',
        ],
      ],
      questions: [
        {
          q: 'Aさんは なにを なくしましたか。',
          options: ['さいふ', 'スマホ', 'かぎ'],
          answer: 1,
          explain: 'スマホを なくしたんですが… (mất điện thoại).',
        },
        {
          q: 'スマホの カバーは なにいろですか。',
          options: ['くろ', 'あか', 'しろ'],
          answer: 1,
          explain: 'カバーは あかいんです.',
        },
        {
          q: 'Aさんは これから なにを しますか。',
          options: ['紙に 名前と 電話番号を 書く', '警察へ 行く', 'あした また 来る'],
          answer: 0,
          explain: 'B nhờ viết tên và số điện thoại vào giấy.',
        },
      ],
    },
    practice: [
      {
        q: '顔色が 悪いですね。どう（　）んですか。',
        options: ['する', 'した', 'して'],
        answer: 1,
        explain: 'Hỏi chuyện đã xảy ra: どう したんですか.',
      },
      {
        q: 'あしたは 休みます。病気（　）んです。',
        options: ['だ', 'な', 'の'],
        answer: 1,
        explain: 'Danh từ + な + んです.',
      },
      {
        q: 'この 漢字の 読み方が わからないんですが、教えて（　）。',
        options: ['いただけませんか', 'いただきますか', 'もらいますか'],
        answer: 0,
        explain: 'Nhờ vả lịch sự: ～て いただけませんか.',
      },
      {
        q: 'パソコンを 買いたいんですが、どこで（　）いいですか。',
        options: ['買ったら', '買えば', '買って'],
        answer: 0,
        explain: 'Xin lời khuyên: 疑問詞 + V たら いいですか.',
      },
      {
        q: '質問が あったら、（　）聞いて ください。',
        options: ['いつか', 'いつでも', 'いつも'],
        answer: 1,
        explain: 'Bất cứ lúc nào: いつでも.',
      },
      {
        q: 'Câu nào dùng んです tự nhiên nhất?',
        options: [
          'わたしは ミンなんです。（lần đầu tự giới thiệu）',
          'あ、雨が 降って いるんですか。（thấy người khác cầm ô ướt）',
          'きょうは 月曜日なんです。（chỉ đọc lịch）',
        ],
        answer: 1,
        explain: 'んです dùng khi hỏi về điều mình vừa thấy, muốn biết thêm.',
      },
    ],
    order: [
      {
        vi: 'Tôi muốn đăng ký lớp học, tôi nên làm thế nào?',
        tokens: ['クラスに', '申し込みたいんですが、', 'どう したら', 'いいですか。'],
      },
      { vi: 'Bạn đã mua đôi giày đó ở đâu vậy?', tokens: ['その くつ、', 'どこで', '買ったんですか。'] },
      {
        vi: 'Tôi không biết đường, anh có thể chỉ giúp tôi không?',
        tokens: ['道が', 'わからないんですが、', '教えて', 'いただけませんか。'],
      },
    ],
  },
  {
    n: 27,
    vocab: [
      ['飼います', 'かいます', 'nuôi (thú)', 'v'],
      ['建てます', 'たてます', 'xây', 'v'],
      ['走ります', 'はしります', 'chạy', 'v'],
      ['休みを 取ります', 'やすみを とります', 'xin nghỉ', 'v'],
      ['見えます', 'みえます', 'nhìn thấy được', 'v'],
      ['聞こえます', 'きこえます', 'nghe thấy được', 'v'],
      ['できます', '', 'được xây xong, được làm ra', 'v'],
      ['開きます', 'ひらきます', 'mở (lớp, cửa hàng)', 'v'],
      ['ペット', '', 'thú cưng', 'n'],
      ['鳥', 'とり', 'chim', 'n'],
      ['声', 'こえ', 'giọng, tiếng (người, động vật)', 'n'],
      ['波', 'なみ', 'sóng', 'n'],
      ['景色', 'けしき', 'phong cảnh', 'n'],
      ['昼間', 'ひるま', 'ban ngày', 'n'],
      ['昔', 'むかし', 'ngày xưa', 'n'],
      ['道具', 'どうぐ', 'dụng cụ', 'n'],
      ['自動販売機', 'じどうはんばいき', 'máy bán hàng tự động', 'n'],
      ['ベランダ', '', 'ban công', 'n'],
      ['はっきり', '', 'rõ ràng', 'adv'],
      ['ほとんど', '', 'hầu hết, hầu như', 'adv'],
      ['しか', '', 'chỉ (đi với phủ định)', 'p'],
    ],
    grammar: [
      {
        pattern: 'Động từ thể khả năng',
        meaning: 'Có thể làm V',
        explain:
          'Nhóm I: đổi âm い trước ます thành え: かきます → かけます, のみます → のめます.\nNhóm II: bỏ ます thêm られます: たべます → たべられます.\nNhóm III: します → できます, きます → こられます.\nĐộng từ khả năng chia như nhóm II, và tân ngữ thường dùng が thay cho を.',
        examples: [
          ['ミンさんは {漢字|かんじ}が {読|よ}めます。', 'Minh đọc được chữ Hán.'],
          ['この {店|みせ}では カードが {使|つか}えません。', 'Ở cửa hàng này không dùng được thẻ.'],
        ],
      },
      {
        pattern: '見えます・聞こえます',
        meaning: 'Tự nhiên nhìn thấy / nghe thấy',
        explain:
          'Đối tượng tự lọt vào mắt, tai (dùng が). Khác với 見られます / 聞けます: có cơ hội, điều kiện để xem, nghe.',
        examples: [
          ['へやの まどから {海|うみ}が {見|み}えます。', 'Từ cửa sổ phòng nhìn thấy biển.'],
          ['{鳥|とり}の {声|こえ}が {聞|き}こえます。', 'Nghe thấy tiếng chim.'],
        ],
      },
      {
        pattern: 'N が できます',
        meaning: 'N được làm ra, xây xong, mở ra',
        explain: 'できます còn có nghĩa "hoàn thành, xuất hiện": tòa nhà mới, cửa hàng mới, bạn mới.',
        examples: [['{駅|えき}の {前|まえ}に あたらしい スーパーが できました。', 'Trước ga đã mở một siêu thị mới.']],
      },
      {
        pattern: 'N しか V ません',
        meaning: 'Chỉ có N (nhấn mạnh ít)',
        explain: 'しか luôn đi với phủ định. Khác だけ (trung tính), しか mang sắc thái "ít, không đủ".',
        examples: [
          ['{日本語|にほんご}は ひらがなしか {書|か}けません。', 'Tôi chỉ viết được Hiragana thôi.'],
          ['{財布|さいふ}に ５００{円|えん}しか ありません。', 'Trong ví chỉ còn có 500 yên.'],
        ],
      },
      {
        pattern: 'N は (đối chiếu)',
        meaning: 'Còn N thì …',
        explain: 'は dùng để so sánh, đối chiếu hai thứ. Có thể đứng sau trợ từ khác: では, には, へは.',
        examples: [
          ['ビールは {飲|の}めますが、ワインは {飲|の}めません。', 'Bia thì tôi uống được, còn rượu vang thì không.'],
        ],
      },
    ],
    kaiwa: {
      title: 'Căn hộ mới của Kenta',
      context: 'Kenta chuyển đến căn hộ mới ở tầng cao. Minh đến chơi.',
      lines: [
        ['ミン', 'わあ、ひろい ベランダですね。', 'Ồ, ban công rộng nhỉ.'],
        [
          'けんた',
          'うん。はれた {日|ひ}は ここから {富士山|ふじさん}が {見|み}えるんだよ。',
          'Ừ. Ngày nắng từ đây nhìn thấy cả núi Phú Sĩ đấy.',
        ],
        [
          'ミン',
          'すごい！ でも、{電車|でんしゃ}の {音|おと}が ちょっと {聞|き}こえるね。',
          'Tuyệt! Nhưng hơi nghe thấy tiếng tàu điện nhỉ.',
        ],
        [
          'けんた',
          'まどを しめたら、ほとんど {聞|き}こえないよ。それに、{駅|えき}まで ３{分|ぷん}で {行|い}けるし。',
          'Đóng cửa sổ thì hầu như không nghe thấy. Với lại đi ra ga chỉ mất 3 phút.',
        ],
        ['ミン', 'いいなあ。この アパート、ペットは {飼|か}える？', 'Thích nhỉ. Căn hộ này nuôi thú cưng được không?'],
        ['けんた', 'ねこは {飼|か}えるけど、{犬|いぬ}は だめなんだ。', 'Mèo thì được, còn chó thì không.'],
        [
          'ミン',
          'そうか。きょうは ぼくが {料理|りょうり}を {作|つく}るけど、カレーしか {作|つく}れないよ。',
          'Vậy à. Hôm nay tớ nấu ăn, nhưng tớ chỉ nấu được mỗi cà ri thôi.',
        ],
        [
          'けんた',
          'じゅうぶんだよ。{近|ちか}くに いい スーパーも できたから、{買|か}いに {行|い}かない？',
          'Thế là đủ rồi. Gần đây cũng mới mở siêu thị tốt, đi mua đồ không?',
        ],
      ],
    },
    listening: {
      title: 'Lớp học đàn',
      lines: [
        ['A', 'ギターが ひけますか。', 'Bạn chơi được ghi-ta không?'],
        [
          'B',
          'すこし ひけます。でも、かんたんな {曲|きょく}しか ひけません。',
          'Tôi chơi được một chút. Nhưng chỉ chơi được những bài đơn giản thôi.',
        ],
        [
          'A',
          '{駅|えき}の {近|ちか}くに ギター{教室|きょうしつ}が できましたよ。{土曜日|どようび}も {習|なら}えますよ。',
          'Gần ga đã mở một lớp dạy ghi-ta đấy. Thứ Bảy cũng học được.',
        ],
        ['B', 'ほんとうですか。じゃ、{行|い}って みます。', 'Thật sao? Vậy tôi sẽ đến xem.'],
      ],
      questions: [
        {
          q: 'Bさんは ギターが どのくらい ひけますか。',
          options: ['上手に ひけます', 'かんたんな 曲しか ひけません', 'ぜんぜん ひけません'],
          answer: 1,
          explain: 'かんたんな 曲しか ひけません.',
        },
        {
          q: 'ギター教室は どこに できましたか。',
          options: ['駅の 近く', '学校の 中', 'Bさんの うちの となり'],
          answer: 0,
          explain: '駅の 近くに ギター教室が できました.',
        },
      ],
    },
    practice: [
      {
        q: '「話します」の 可能形は どれですか。',
        options: ['はなされます', 'はなせます', 'はなしられます'],
        answer: 1,
        explain: 'し → せ + ます: はなせます.',
      },
      {
        q: '「来ます」の 可能形は どれですか。',
        options: ['きられます', 'こられます', 'これます'],
        answer: 1,
        explain: 'Bất quy tắc: こられます.',
      },
      {
        q: 'わたしは さしみ（　）食べられません。',
        options: ['を', 'が', 'に'],
        answer: 1,
        explain: 'Động từ khả năng thường đi với が.',
      },
      {
        q: '静かに して ください。先生の 声が よく（　）。',
        options: ['聞けません', '聞こえません', '聞きません'],
        answer: 1,
        explain: 'Âm thanh tự lọt vào tai: 聞こえます.',
      },
      {
        q: 'きのうは 3時間（　）寝ませんでした。',
        options: ['だけ', 'しか', 'も'],
        answer: 1,
        explain: 'しか + phủ định: chỉ ngủ có 3 tiếng.',
      },
      {
        q: '近くに 新しい 図書館が（　）。',
        options: ['できました', 'しました', 'ありました'],
        answer: 0,
        explain: 'Được xây xong, mở ra: できました.',
      },
    ],
    order: [
      { vi: 'Từ phòng tôi nhìn thấy núi.', tokens: ['わたしの へやから', '山が', '見えます。'] },
      { vi: 'Tôi chỉ có một ngày nghỉ.', tokens: ['休みは', '１日', 'しか', 'ありません。'] },
      { vi: 'Bạn có bơi được 1 km không?', tokens: ['１キロ', '泳げますか。'] },
    ],
  },
  {
    n: 28,
    vocab: [
      ['売れます', 'うれます', 'bán chạy', 'v'],
      ['踊ります', 'おどります', 'nhảy, múa', 'v'],
      ['かみます', '', 'nhai', 'v'],
      ['選びます', 'えらびます', 'chọn', 'v'],
      ['通います', 'かよいます', 'đi lại thường xuyên (học, làm)', 'v'],
      ['メモします', '', 'ghi chép', 'v'],
      ['まじめ［な］', '', 'nghiêm túc, chăm chỉ', 'a'],
      ['熱心［な］', 'ねっしん［な］', 'nhiệt tình', 'a'],
      ['優しい', 'やさしい', 'hiền, dịu dàng', 'a'],
      ['偉い', 'えらい', 'giỏi giang, đáng nể', 'a'],
      ['ちょうど いい', '', 'vừa vặn, vừa đẹp', 'exp'],
      ['習慣', 'しゅうかん', 'thói quen', 'n'],
      ['経験', 'けいけん', 'kinh nghiệm', 'n'],
      ['力', 'ちから', 'sức lực, năng lực', 'n'],
      ['人気', 'にんき', 'được yêu thích', 'n'],
      ['味', 'あじ', 'vị', 'n'],
      ['アルバイト', '', 'việc làm thêm', 'n'],
      ['番組', 'ばんぐみ', 'chương trình (TV)', 'n'],
      ['それで', '', 'vì thế, cho nên', 'exp'],
      ['それに', '', 'thêm vào đó', 'exp'],
    ],
    grammar: [
      {
        pattern: 'V1 ます ながら V2',
        meaning: 'Vừa V1 vừa V2',
        explain:
          'Một người làm hai việc cùng lúc. V2 là hành động chính. Cũng dùng cho hai việc kéo dài song song: はたらきながら べんきょうします.',
        examples: [
          ['{音楽|おんがく}を {聞|き}きながら、{料理|りょうり}を します。', 'Tôi vừa nghe nhạc vừa nấu ăn.'],
          [
            'ランさんは アルバイトを しながら、{大学|だいがく}に {通|かよ}って います。',
            'Lan vừa làm thêm vừa đi học đại học.',
          ],
        ],
      },
      {
        pattern: 'V て います (thói quen)',
        meaning: 'Thường xuyên làm V',
        explain: 'Diễn tả thói quen lặp lại trong một thời gian dài. Quá khứ: V て いました.',
        examples: [
          ['{毎朝|まいあさ} ジョギングを して います。', 'Sáng nào tôi cũng chạy bộ.'],
          [
            '{子|こ}どもの とき、{毎晩|まいばん} ８{時|じ}に {寝|ね}て いました。',
            'Hồi nhỏ tối nào tôi cũng ngủ lúc 8 giờ.',
          ],
        ],
      },
      {
        pattern: 'Thể thông thường + し、～',
        meaning: 'Vừa … lại vừa …, nào là … nào là …',
        explain:
          'Liệt kê nhiều lý do hoặc nhiều đặc điểm cùng chiều. Danh từ, な-adj thêm だ: しずかだし. Thường dùng も: やすいし、おいしいし、それに… Có thể chỉ nêu một lý do với し để ngầm hiểu còn lý do khác.',
        examples: [
          [
            'この カフェは {静|しず}かだし、コーヒーも おいしいし、よく {来|き}ます。',
            'Quán này vừa yên tĩnh, cà phê lại ngon nên tôi hay đến.',
          ],
          [
            '{雨|あめ}も {降|ふ}って いるし、きょうは うちに いましょう。',
            'Trời lại đang mưa nữa, hôm nay ở nhà thôi.',
          ],
        ],
      },
      {
        pattern: 'それで',
        meaning: 'Vì thế, cho nên',
        explain: 'Nối câu trước (nguyên nhân) và câu sau (kết quả).',
        examples: [
          [
            '{駅|えき}から {近|ちか}いし、{家賃|やちん}も {安|やす}いです。それで、この アパートに {決|き}めました。',
            'Gần ga mà tiền nhà lại rẻ. Vì thế tôi quyết định chọn căn hộ này.',
          ],
        ],
      },
    ],
    kaiwa: {
      title: 'Quán cà phê quen',
      context: 'Chị Tanaka thấy Minh hay ở một quán cà phê sau giờ làm và hỏi chuyện.',
      lines: [
        ['たなか', 'ミンさん、よく あの カフェに いますね。', 'Minh này, em hay ở quán cà phê đó nhỉ.'],
        [
          'ミン',
          'ええ、{仕事|しごと}の あと、{毎日|まいにち} あそこで {勉強|べんきょう}して いるんです。',
          'Vâng, sau giờ làm ngày nào em cũng học ở đó.',
        ],
        ['たなか', 'どうして あの カフェなんですか。', 'Sao lại là quán đó?'],
        [
          'ミン',
          'しずかだし、Wi-Fiも あるし、それに コーヒーも {安|やす}いんです。',
          'Vì yên tĩnh, có Wi-Fi, mà cà phê lại rẻ nữa ạ.',
        ],
        ['たなか', 'えらいですね。なにを {勉強|べんきょう}して いるんですか。', 'Giỏi thật. Em đang học gì vậy?'],
        [
          'ミン',
          'N3の {勉強|べんきょう}です。いつも ラジオを {聞|き}きながら、メモして います。',
          'Em học N3 ạ. Em hay vừa nghe radio vừa ghi chép.',
        ],
        [
          'たなか',
          'わたしも {英語|えいご}を {勉強|べんきょう}したいんですが、{時間|じかん}も ないし…',
          'Chị cũng muốn học tiếng Anh, nhưng lại không có thời gian…',
        ],
        ['ミン', 'じゃ、{今度|こんど} いっしょに {勉強|べんきょう}しませんか。', 'Vậy lần tới chị học cùng em không?'],
      ],
    },
    listening: {
      title: 'Chọn quà',
      lines: [
        ['A', 'この かさ、プレゼントに どうですか。', 'Cây ô này làm quà thì sao?'],
        ['B', 'いいですね。{軽|かる}いし、{色|いろ}も きれいだし。', 'Được đấy. Vừa nhẹ, màu lại đẹp.'],
        [
          'A',
          'それに、{店|みせ}の {人|ひと}が いま いちばん {売|う}れて いると {言|い}って いました。',
          'Thêm nữa, người bán hàng nói đây là loại đang bán chạy nhất.',
        ],
        ['B', 'じゃ、これに しましょう。', 'Vậy chọn cái này đi.'],
      ],
      questions: [
        {
          q: 'Bさんは どうして この かさが いいと 思いましたか。',
          options: ['安いし、大きいし', '軽いし、色も きれいだし', '丈夫だし、便利だし'],
          answer: 1,
          explain: '軽いし、色も きれいだし.',
        },
        {
          q: '二人は 最後に どう しましたか。',
          options: ['ほかの 店へ 行く', 'この かさを 買う', 'なにも 買わない'],
          answer: 1,
          explain: 'じゃ、これに しましょう (chọn cái này).',
        },
      ],
    },
    practice: [
      {
        q: 'テレビを 見（　）、ごはんを 食べないで ください。',
        options: ['ながら', 'たり', 'て'],
        answer: 0,
        explain: 'Vừa … vừa …: V ます + ながら.',
      },
      {
        q: '「歌います」+ ながら は どれですか。',
        options: ['歌うながら', '歌いながら', '歌ってながら'],
        answer: 1,
        explain: 'Bỏ ます thêm ながら: 歌いながら.',
      },
      {
        q: '毎晩 日記を（　）。（thói quen）',
        options: ['書いて います', '書きながら', '書いたり'],
        answer: 0,
        explain: 'Thói quen: V て います.',
      },
      {
        q: 'この 町は 静か（　）し、緑も 多いし、住みやすいです。',
        options: ['な', 'だ', 'で'],
        answer: 1,
        explain: 'な-adj + だ + し.',
      },
      {
        q: '雨も 降って いるし、寒いし…。（　）、きょうは 出かけません。',
        options: ['それで', 'でも', 'それとも'],
        answer: 0,
        explain: 'Kết quả của các lý do: それで.',
      },
      {
        q: '田中さんは 優しいし、（　）おもしろいです。',
        options: ['も', 'が', 'を'],
        answer: 0,
        explain: 'Liệt kê với し thường đi với も: ～し、～も.',
      },
    ],
    order: [
      { vi: 'Tôi vừa làm việc vừa học tiếng Nhật.', tokens: ['働きながら', '日本語を', '勉強して います。'] },
      { vi: 'Căn phòng này vừa rộng lại sáng sủa.', tokens: ['この へやは', '広いし、', '明るいです。'] },
      { vi: 'Tối nào tôi cũng chạy bộ.', tokens: ['毎晩', 'ジョギングを', 'して います。'] },
    ],
  },
  {
    n: 29,
    vocab: [
      ['開きます', 'あきます', '(cửa) mở', 'v'],
      ['閉まります', 'しまります', '(cửa) đóng', 'v'],
      ['つきます', '', '(đèn) sáng', 'v'],
      ['消えます', 'きえます', '(đèn) tắt', 'v'],
      ['壊れます', 'こわれます', 'hỏng', 'v'],
      ['割れます', 'われます', 'vỡ', 'v'],
      ['折れます', 'おれます', 'gãy', 'v'],
      ['破れます', 'やぶれます', 'rách', 'v'],
      ['汚れます', 'よごれます', 'bẩn', 'v'],
      ['外れます', 'はずれます', 'tuột ra, bung ra', 'v'],
      ['止まります', 'とまります', 'dừng', 'v'],
      ['間違えます', 'まちがえます', 'nhầm, sai', 'v'],
      ['落とします', 'おとします', 'đánh rơi', 'v'],
      ['かかります', '', '(khóa) được khóa', 'v'],
      ['こぼします', '', 'làm đổ (chất lỏng)', 'v'],
      ['コピー機', 'コピーき', 'máy photocopy', 'n'],
      ['紙', 'かみ', 'giấy', 'n'],
      ['袋', 'ふくろ', 'túi', 'n'],
      ['枝', 'えだ', 'cành cây', 'n'],
      ['あ、いけない', '', 'chết rồi, hỏng rồi', 'exp'],
      ['しかたが ありません', '', 'đành chịu', 'exp'],
    ],
    grammar: [
      {
        pattern: 'N が V て います (trạng thái)',
        meaning: 'N đang ở trạng thái …',
        explain:
          'Với tự động từ (あきます, こわれます, きえます…), V て います diễn tả trạng thái là kết quả của một sự thay đổi. Chủ thể đi với が; khi làm chủ đề thì dùng は.',
        examples: [
          ['まどが {開|あ}いて います。', 'Cửa sổ đang mở.'],
          ['この コピー{機|き}は {壊|こわ}れて います。', 'Máy photocopy này đang bị hỏng.'],
        ],
      },
      {
        pattern: 'V て しまいました',
        meaning: 'Lỡ làm V mất rồi (tiếc nuối)',
        explain: 'Diễn tả sự tiếc nuối, bối rối vì một việc không mong muốn đã xảy ra.',
        examples: [
          ['{書類|しょるい}に コーヒーを こぼして しまいました。', 'Tôi lỡ làm đổ cà phê lên tài liệu mất rồi.'],
          ['{電車|でんしゃ}に かさを {忘|わす}れて しまいました。', 'Tôi để quên ô trên tàu mất rồi.'],
        ],
      },
      {
        pattern: 'V て しまいました／しまいます',
        meaning: 'Làm xong hết V',
        explain: 'Nhấn mạnh việc hoàn thành trọn vẹn. しまいます cho việc sẽ làm xong trong tương lai.',
        examples: [
          ['{宿題|しゅくだい}は もう やって しまいました。', 'Tôi đã làm xong hết bài tập rồi.'],
          ['この {仕事|しごと}は きょう じゅうに やって しまいます。', 'Việc này tôi sẽ làm xong trong hôm nay.'],
        ],
      },
      {
        pattern: 'どこかで・どこかに',
        meaning: 'Ở đâu đó',
        explain: 'Không thể lược bỏ で, に sau どこか khi chỉ nơi xảy ra hoặc nơi tồn tại.',
        examples: [['どこかで {財布|さいふ}を {落|お}として しまいました。', 'Tôi đánh rơi ví ở đâu đó mất rồi.']],
      },
    ],
    kaiwa: {
      title: 'Buổi sáng rắc rối',
      context: 'Sáng sớm ở văn phòng, Minh cần in tài liệu cho cuộc họp lúc 10 giờ.',
      lines: [
        [
          'ミン',
          '{山下|やました}さん、この コピー{機|き}、{動|うご}かないんですが…',
          'Anh Yamashita, máy photocopy này không chạy…',
        ],
        [
          'やました',
          'ああ、きのうから {壊|こわ}れて いるんですよ。{紙|かみ}が つまって いるんです。',
          'À, nó hỏng từ hôm qua rồi. Giấy bị kẹt.',
        ],
        [
          'ミン',
          'こまったなあ。１０{時|じ}の {会議|かいぎ}の {資料|しりょう}を コピーしなければ ならないんです。',
          'Khổ quá. Em phải photo tài liệu cho cuộc họp lúc 10 giờ.',
        ],
        ['やました', '３{階|かい}の コピー{機|き}を {使|つか}ったら どうですか。', 'Em dùng máy ở tầng 3 thì sao?'],
        [
          'ミン',
          'そうします。あ、いけない！ {資料|しりょう}に コーヒーを こぼして しまいました。',
          'Em sẽ làm vậy. Ôi chết! Em lỡ làm đổ cà phê lên tài liệu rồi.',
        ],
        [
          'やました',
          'だいじょうぶですか。パソコンに データが {残|のこ}って いますか。',
          'Có sao không? Dữ liệu còn trong máy tính chứ?',
        ],
        [
          'ミン',
          'はい、{残|のこ}って います。もう {一度|いちど} {印刷|いんさつ}して きます。',
          'Vâng, vẫn còn ạ. Em đi in lại lần nữa.',
        ],
        ['やました', 'まだ ９{時|じ}ですから、{間|ま}に{合|あ}いますよ。', 'Mới 9 giờ, kịp mà.'],
      ],
    },
    listening: {
      title: 'Trước khi ra khỏi nhà',
      lines: [
        [
          'A',
          'でかける まえに、ちょっと {確認|かくにん}しましょう。まどは？',
          'Trước khi ra ngoài, kiểm tra chút đã. Cửa sổ thì sao?',
        ],
        ['B', 'まどは ぜんぶ しまって います。', 'Cửa sổ đóng hết rồi.'],
        ['A', 'でんきは？', 'Còn đèn?'],
        ['B', 'あ、だいどころの でんきが ついて います。けして きます。', 'À, đèn bếp vẫn đang sáng. Tớ đi tắt.'],
        ['A', 'かぎは？', 'Chìa khóa thì sao?'],
        ['B', 'かぎは… あれ？ どこかに おいて しまいました。', 'Chìa khóa thì… Ơ? Tớ để đâu mất rồi.'],
      ],
      questions: [
        {
          q: 'まどは どう なって いますか。',
          options: ['開いて います', '閉まって います', '壊れて います'],
          answer: 1,
          explain: 'まどは ぜんぶ しまって います.',
        },
        {
          q: 'どこの 電気が ついて いましたか。',
          options: ['へや', '台所', 'トイレ'],
          answer: 1,
          explain: '台所の 電気が ついて います.',
        },
        {
          q: 'Bさんは なにが 見つかりませんか。',
          options: ['かぎ', 'さいふ', 'かさ'],
          answer: 0,
          explain: 'かぎは… どこかに おいて しまいました.',
        },
      ],
    },
    practice: [
      {
        q: 'ドア（　）開いて いますよ。',
        options: ['を', 'が', 'に'],
        answer: 1,
        explain: 'Tự động từ trạng thái: N が V て います.',
      },
      {
        q: 'この いすは 壊れて（　）。',
        options: ['います', 'あります', 'おきます'],
        answer: 0,
        explain: 'Trạng thái của tự động từ: V て います.',
      },
      {
        q: 'パスポートを なくして（　）。どう しよう。',
        options: ['しまいました', 'おきました', 'みました'],
        answer: 0,
        explain: 'Tiếc nuối: V て しまいました.',
      },
      {
        q: '「割れます」の 意味は どれですか。',
        options: ['vỡ', 'gãy', 'rách'],
        answer: 0,
        explain: '割れます: vỡ (kính, cốc).',
      },
      {
        q: 'この 本は きのう ぜんぶ 読んで（　）。',
        options: ['しまいました', 'います', 'あります'],
        answer: 0,
        explain: 'Làm xong hết: V て しまいました.',
      },
      {
        q: '（　）かぎを 置いて しまいました。見つかりません。',
        options: ['どこか', 'どこかに', 'どこも'],
        answer: 1,
        explain: 'Chỉ nơi để đồ thì không bỏ được に: どこかに 置きました.',
      },
    ],
    order: [
      { vi: 'Đèn phòng họp vẫn đang sáng.', tokens: ['会議室の', '電気が', 'ついて います。'] },
      { vi: 'Tôi lỡ làm vỡ cái cốc mất rồi.', tokens: ['コップを', '割って', 'しまいました。'] },
      { vi: 'Tôi đánh rơi điện thoại ở đâu đó.', tokens: ['どこかで', 'スマホを', '落として しまいました。'] },
    ],
  },
  {
    n: 30,
    vocab: [
      ['はります', '', 'dán', 'v'],
      ['かけます', '', 'treo', 'v'],
      ['飾ります', 'かざります', 'trang trí', 'v'],
      ['並べます', 'ならべます', 'xếp hàng, bày ra', 'v'],
      ['植えます', 'うえます', 'trồng', 'v'],
      ['戻します', 'もどします', 'để lại chỗ cũ', 'v'],
      ['まとめます', '', 'tổng hợp, gom lại', 'v'],
      ['片づけます', 'かたづけます', 'dọn dẹp, sắp xếp', 'v'],
      ['しまいます', '', 'cất vào', 'v'],
      ['決めます', 'きめます', 'quyết định', 'v'],
      ['予習します', 'よしゅうします', 'chuẩn bị bài trước', 'v'],
      ['復習します', 'ふくしゅうします', 'ôn bài', 'v'],
      ['そのままに します', '', 'để nguyên như vậy', 'v'],
      ['飲み物', 'のみもの', 'đồ uống', 'n'],
      ['紙皿', 'かみざら', 'đĩa giấy', 'n'],
      ['ポスター', '', 'áp phích', 'n'],
      ['カレンダー', '', 'lịch', 'n'],
      ['引き出し', 'ひきだし', 'ngăn kéo', 'n'],
      ['予定表', 'よていひょう', 'bảng kế hoạch', 'n'],
      ['歓迎会', 'かんげいかい', 'tiệc chào mừng', 'n'],
      ['とか', '', 'chẳng hạn như', 'p'],
    ],
    grammar: [
      {
        pattern: 'N が V て あります',
        meaning: 'N đã được (ai đó) làm V sẵn',
        explain:
          'Dùng tha động từ. Diễn tả trạng thái là kết quả của hành động có chủ ý của ai đó. Khác với V て います (tự động từ, chỉ nói trạng thái).\nまどが あいて います: cửa sổ đang mở. まどが あけて あります: cửa sổ đã được (ai đó) mở sẵn.',
        examples: [
          ['かべに カレンダーが かけて あります。', 'Trên tường có treo một tờ lịch.'],
          ['テーブルに {紙皿|かみざら}が {並|なら}べて あります。', 'Đĩa giấy đã được bày sẵn trên bàn.'],
        ],
      },
      {
        pattern: 'N は 場所 に V て あります',
        meaning: 'N được (làm V) ở …',
        explain: 'Khi N là chủ đề, dùng は và đặt nơi chốn ở sau.',
        examples: [
          [
            '{予定表|よていひょう}は {引|ひ}き{出|だ}しに しまって あります。',
            'Bảng kế hoạch đã được cất trong ngăn kéo.',
          ],
        ],
      },
      {
        pattern: 'V て おきます',
        meaning: 'Làm V trước, sẵn / để nguyên',
        explain:
          '1) Làm trước để chuẩn bị: パーティーの まえに のみものを かって おきます.\n2) Làm xong để thuận tiện sau đó: つかった ものは もとの ところに もどして おいて ください.\n3) Để nguyên trạng thái: まどは あけて おいて ください.\nKhi nói thường rút gọn thành ～とく (かっとく).',
        examples: [
          ['{旅行|りょこう}の まえに ホテルを {予約|よやく}して おきます。', 'Trước chuyến đi tôi đặt khách sạn sẵn.'],
          ['いすは そのままに して おいて ください。', 'Cứ để nguyên ghế như vậy.'],
        ],
      },
      {
        pattern: 'まだ V て います',
        meaning: 'Vẫn còn đang …',
        explain: 'Trạng thái hay hành động vẫn tiếp diễn.',
        examples: [['まだ {雨|あめ}が {降|ふ}って いますか。', 'Trời vẫn còn mưa à?']],
      },
      {
        pattern: 'N とか N',
        meaning: 'N chẳng hạn như …',
        explain: 'Giống や nhưng thân mật hơn, dùng trong hội thoại.',
        examples: [['ジュースとか ビールとか {買|か}って おきましょう。', 'Mua sẵn nước ngọt, bia chẳng hạn.']],
      },
    ],
    kaiwa: {
      title: 'Chuẩn bị tiệc chào mừng',
      context: 'Chiều nay phòng tổ chức tiệc chào mừng nhân viên mới. Minh hỏi chị Tanaka còn việc gì cần làm.',
      lines: [
        [
          'ミン',
          '{田中|たなか}さん、{歓迎会|かんげいかい}の {準備|じゅんび}、なにか {手伝|てつだ}いましょうか。',
          'Chị Tanaka, chuẩn bị tiệc chào mừng em giúp gì được không ạ?',
        ],
        [
          'たなか',
          'ありがとう。いすは もう {並|なら}べて あります。テーブルの {上|うえ}にも {紙皿|かみざら}が {置|お}いて あります。',
          'Cảm ơn em. Ghế đã xếp xong rồi. Đĩa giấy cũng đã để sẵn trên bàn.',
        ],
        ['ミン', 'のみものは？', 'Còn đồ uống thì sao ạ?'],
        [
          'たなか',
          'まだ {買|か}って いないんです。ジュースとか お{茶|ちゃ}とか {買|か}って おいて くれませんか。',
          'Chưa mua. Em mua sẵn giúp chị nước ngọt, trà chẳng hạn nhé.',
        ],
        ['ミン', 'はい。ビールも {買|か}って おきましょうか。', 'Vâng. Em mua sẵn cả bia luôn nhé?'],
        [
          'たなか',
          'ビールは {部長|ぶちょう}が {持|も}って きますから、いいです。',
          'Bia thì trưởng phòng sẽ mang đến, nên không cần đâu.',
        ],
        [
          'ミン',
          'わかりました。かべに ポスターも はって おきますね。',
          'Em hiểu rồi. Em dán sẵn áp phích lên tường luôn nhé.',
        ],
        [
          'たなか',
          'たすかります。おわったら、はさみは {引|ひ}き{出|だ}しに しまって おいて ください。',
          'Đỡ cho chị quá. Xong rồi thì cất kéo vào ngăn kéo giúp chị.',
        ],
      ],
    },
    listening: {
      title: 'Trước buổi họp',
      lines: [
        ['A', '{会議室|かいぎしつ}の {準備|じゅんび}は できて いますか。', 'Phòng họp chuẩn bị xong chưa?'],
        [
          'B',
          'はい。{資料|しりょう}は もう つくえの {上|うえ}に {置|お}いて あります。',
          'Rồi ạ. Tài liệu đã để sẵn trên bàn.',
        ],
        ['A', 'プロジェクターは？', 'Còn máy chiếu?'],
        ['B', 'つけて あります。エアコンも つけて おきました。', 'Đã bật sẵn rồi. Điều hòa em cũng bật sẵn rồi.'],
        [
          'A',
          'ありがとう。{会議|かいぎ}の あとは、そのままに して おいて いいですよ。',
          'Cảm ơn. Họp xong cứ để nguyên vậy cũng được.',
        ],
      ],
      questions: [
        {
          q: '資料は どこに ありますか。',
          options: ['引き出しの 中', 'つくえの 上', 'Bさんの かばんの 中'],
          answer: 1,
          explain: '資料は つくえの 上に 置いて あります.',
        },
        {
          q: '会議の あと、Bさんは なにを しなくても いいですか。',
          options: ['資料を 作る', '片づける', 'エアコンを つける'],
          answer: 1,
          explain: 'そのままに して おいて いい → không cần dọn.',
        },
      ],
    },
    practice: [
      {
        q: '窓に カーテンが（　）あります。',
        options: ['かかって', 'かけて', 'かかり'],
        answer: 1,
        explain: 'V て あります dùng tha động từ: かけて あります.',
      },
      {
        q: '（Tự nhiên mở）ドアが（　）。',
        options: ['開けて あります', '開いて います', '開けて います'],
        answer: 1,
        explain: 'Chỉ nói trạng thái, dùng tự động từ: 開いて います.',
      },
      {
        q: '友達が 来る まえに、部屋を 掃除して（　）。',
        options: ['おきます', 'しまいます', 'あります'],
        answer: 0,
        explain: 'Làm trước để chuẩn bị: ～て おきます.',
      },
      {
        q: 'はさみを 使ったら、元の 所に 戻して（　）ください。',
        options: ['おいて', 'あって', 'いて'],
        answer: 0,
        explain: '～て おいて ください.',
      },
      {
        q: 'もう 12時ですよ。（　）起きて いるんですか。',
        options: ['もう', 'まだ', 'ずっと'],
        answer: 1,
        explain: 'Vẫn còn: まだ ～て います.',
      },
      {
        q: '週末は 映画（　）買い物とか します。',
        options: ['とか', 'と', 'も'],
        answer: 0,
        explain: '～とか ～とか: liệt kê ví dụ.',
      },
    ],
    order: [
      { vi: 'Trên bàn có đặt sẵn một bó hoa.', tokens: ['テーブルの 上に', '花が', '飾って あります。'] },
      { vi: 'Trước giờ học, tôi chuẩn bị bài trước.', tokens: ['授業の まえに、', '予習して', 'おきます。'] },
      { vi: 'Hãy cứ để cửa sổ mở.', tokens: ['窓は', '開けて', 'おいて ください。'] },
    ],
  },
];
