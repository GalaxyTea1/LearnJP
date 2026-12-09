import type { MinnaLesson } from './types';

export const lessons: MinnaLesson[] = [
  {
    n: 46,
    vocab: [
      ['渡します', 'わたします', 'đưa, trao', 'v'],
      ['帰って 来ます', 'かえって きます', 'trở về', 'v'],
      ['出ます', 'でます', '(xe buýt) xuất phát', 'v'],
      ['届きます', 'とどきます', 'được giao tới', 'v'],
      ['入学します', 'にゅうがくします', 'nhập học', 'v'],
      ['焼けます', 'やけます', '(bánh) được nướng chín', 'v'],
      ['留守', 'るす', 'vắng nhà', 'n'],
      ['宅配便', 'たくはいびん', 'dịch vụ giao hàng tận nhà', 'n'],
      ['原因', 'げんいん', 'nguyên nhân', 'n'],
      ['こちら', '', 'phía tôi, chúng tôi', 'pron'],
      ['～の 所', '～の ところ', 'chỗ của ～', 'n'],
      ['半年', 'はんとし', 'nửa năm', 'n'],
      ['ちょうど', '', 'vừa đúng', 'adv'],
      ['たった今', 'たったいま', 'vừa mới đây', 'adv'],
      ['今 いいですか', 'いま いいですか', 'bây giờ có tiện không', 'exp'],
      ['ガスサービスセンター', '', 'trung tâm dịch vụ ga', 'n'],
      ['ガスレンジ', '', 'bếp ga', 'n'],
      ['具合', 'ぐあい', 'tình trạng', 'n'],
      ['どちら様でしょうか', 'どちらさまでしょうか', 'xin hỏi ai đấy ạ', 'exp'],
      ['お待たせしました', 'おまたせしました', 'xin lỗi đã để chờ', 'exp'],
    ],
    grammar: [
      {
        pattern: 'V る／V て いる／V た + ところです',
        meaning: 'Sắp / đang / vừa mới làm V',
        explain:
          'Nhìn hành động ở một thời điểm cụ thể.\nV る ところ: ngay trước khi bắt đầu.\nV て いる ところ: đang giữa chừng.\nV た ところ: vừa xong ngay trước đó.',
        examples: [
          ['これから {昼|ひる}ごはんを {食|た}べる ところです。', 'Tôi sắp ăn trưa bây giờ.'],
          ['いま {原因|げんいん}を {調|しら}べて いる ところです。', 'Bây giờ chúng tôi đang tìm nguyên nhân.'],
          ['たった{今|いま} {会議|かいぎ}が {終|お}わった ところです。', 'Cuộc họp vừa mới kết thúc.'],
        ],
      },
      {
        pattern: 'V た ばかりです',
        meaning: 'Vừa mới V (theo cảm nhận của người nói)',
        explain:
          'Khác V た ところ (ngay sau đó theo thời gian thực), V た ばかり dùng được cả khi đã qua khá lâu nhưng người nói cảm thấy là mới.',
        examples: [
          ['{日本|にほん}に {来|き}た ばかりで、まだ よく わかりません。', 'Tôi mới đến Nhật nên vẫn chưa hiểu rõ.'],
          [
            'この パソコンは {先月|せんげつ} {買|か}った ばかりなのに、もう {壊|こわ}れました。',
            'Máy tính này mới mua tháng trước mà đã hỏng rồi.',
          ],
        ],
      },
      {
        pattern: 'Thể thông thường + はずです',
        meaning: 'Chắc chắn là … (có căn cứ)',
        explain: 'Người nói phán đoán chắc chắn dựa trên căn cứ, lý lẽ. Danh từ: N の はず. な-adj: ～な はず.',
        examples: [
          [
            '{荷物|にもつ}は きのう {送|おく}ったので、きょう {届|とど}く はずです。',
            'Hàng đã gửi hôm qua nên chắc chắn hôm nay sẽ tới.',
          ],
          ['{田中|たなか}さんは {休|やす}みの はずです。', 'Chị Tanaka chắc chắn hôm nay nghỉ.'],
        ],
      },
    ],
    kaiwa: {
      title: 'Bếp ga bị hỏng',
      context: 'Bếp ga nhà Minh không bật được. Minh gọi lên trung tâm dịch vụ.',
      lines: [
        ['ミン', 'もしもし、ガスレンジの {具合|ぐあい}が おかしいんですが…', 'A lô, bếp ga nhà tôi có vấn đề…'],
        ['かかりいん', 'どんな {具合|ぐあい}でしょうか。', 'Tình trạng như thế nào ạ?'],
        [
          'ミン',
          '{火|ひ}が すぐ {消|き}えて しまうんです。{半年|はんとし}まえに {買|か}った ばかりなのに。',
          'Lửa cứ tắt ngay. Mới mua nửa năm trước thôi mà.',
        ],
        [
          'かかりいん',
          'そうですか。いま、{係|かかり}の {者|もの}が そちらの {近|ちか}くに いる はずです。すぐ {連絡|れんらく}して みます。',
          'Vậy ạ. Bây giờ nhân viên phụ trách chắc đang ở gần nhà anh. Tôi sẽ liên lạc ngay.',
        ],
        [
          'ミン',
          'おねがいします。ちょうど {晩|ばん}ごはんを {作|つく}る ところだったんです。',
          'Nhờ chị. Tôi đang định nấu cơm tối.',
        ],
        [
          'かかりいん',
          '（１０{分|ぷん}{後|ご}）お{待|ま}たせしました。いま そちらへ {向|む}かって いる ところです。',
          '(10 phút sau) Xin lỗi để anh chờ. Nhân viên đang trên đường tới nhà anh.',
        ],
        ['ミン', 'たすかります。ありがとう ございます。', 'Đỡ quá. Cảm ơn chị.'],
      ],
    },
    listening: {
      title: 'Gọi điện cho bạn',
      lines: [
        ['A', 'もしもし、ランさん？ {今|いま} いいですか。', 'A lô, Lan à? Giờ có tiện không?'],
        ['B', 'ごめんなさい、いま うちを {出|で}る ところなんです。', 'Xin lỗi, giờ tớ đang chuẩn bị ra khỏi nhà.'],
        [
          'A',
          'じゃ、また あとで {電話|でんわ}します。{何時|なんじ}ごろ {帰|かえ}りますか。',
          'Vậy lát nữa tớ gọi lại. Khoảng mấy giờ cậu về?',
        ],
        ['B', '８{時|じ}には {帰|かえ}って いる はずです。', 'Chắc chắn 8 giờ là tớ về rồi.'],
      ],
      questions: [
        {
          q: 'Bさんは いま なにを して いますか。',
          options: ['うちを 出る ところ', 'ご飯を 食べて いる ところ', 'うちに 帰った ところ'],
          answer: 0,
          explain: 'うちを 出る ところなんです.',
        },
        {
          q: 'Bさんは 何時ごろ うちに いますか。',
          options: ['6時', '8時', '10時'],
          answer: 1,
          explain: '８時には 帰って いる はずです.',
        },
      ],
    },
    practice: [
      {
        q: 'A: もう 昼ご飯を 食べましたか。 B: いいえ、これから 食べる（　）です。',
        options: ['ところ', 'ばかり', 'はず'],
        answer: 0,
        explain: 'Sắp làm: V る ところです.',
      },
      {
        q: 'いま 資料を コピーして いる（　）です。',
        options: ['ところ', 'ばかり', 'はず'],
        answer: 0,
        explain: 'Đang làm: V て いる ところ.',
      },
      {
        q: 'たった今 駅に 着いた（　）です。',
        options: ['ところ', 'はず', 'つもり'],
        answer: 0,
        explain: 'Vừa xong: V た ところ.',
      },
      {
        q: '去年 結婚した（　）です。',
        options: ['ばかり', 'ところ', 'はず'],
        answer: 0,
        explain: 'Cảm thấy còn mới dù đã khá lâu: V た ばかり.',
      },
      {
        q: 'ミンさんは 日本に 5年 住んで いるから、漢字が 読める（　）です。',
        options: ['はず', 'ところ', 'ばかり'],
        answer: 0,
        explain: 'Phán đoán có căn cứ: はずです.',
      },
      {
        q: 'きょうは 日曜日だから、銀行は 休み（　）はずです。',
        options: ['の', 'な', 'だ'],
        answer: 0,
        explain: 'N の はずです.',
      },
    ],
    order: [
      { vi: 'Bây giờ tôi đang tìm nguyên nhân.', tokens: ['いま', '原因を', '調べて いる', 'ところです。'] },
      {
        vi: 'Tôi vừa mới vào công ty nên chưa quen.',
        tokens: ['会社に', '入った ばかりなので、', 'まだ', '慣れません。'],
      },
      { vi: 'Chắc chắn anh ấy biết chuyện đó.', tokens: ['彼は', 'その ことを', '知って いる', 'はずです。'] },
    ],
  },
  {
    n: 47,
    vocab: [
      ['集まります', 'あつまります', 'tập trung', 'v'],
      ['別れます', 'わかれます', 'chia tay', 'v'],
      ['長生きします', 'ながいきします', 'sống lâu', 'v'],
      ['します', '', 'có (mùi, vị, âm thanh)', 'v'],
      ['ひどい', '', 'tệ, nặng', 'a'],
      ['怖い', 'こわい', 'đáng sợ', 'a'],
      ['天気予報', 'てんきよほう', 'dự báo thời tiết', 'n'],
      ['発表', 'はっぴょう', 'phát biểu, công bố', 'n'],
      ['実験', 'じっけん', 'thí nghiệm', 'n'],
      ['人口', 'じんこう', 'dân số', 'n'],
      ['におい', '', 'mùi', 'n'],
      ['音', 'おと', 'âm thanh', 'n'],
      ['声', 'こえ', 'giọng', 'n'],
      ['味', 'あじ', 'vị', 'n'],
      ['気分', 'きぶん', 'tâm trạng', 'n'],
      ['調査', 'ちょうさ', 'điều tra, khảo sát', 'n'],
      ['恋人', 'こいびと', 'người yêu', 'n'],
      ['婚約します', 'こんやくします', 'đính hôn', 'v'],
      ['～に よると', '', 'theo ～', 'exp'],
      ['相手', 'あいて', 'đối phương', 'n'],
    ],
    grammar: [
      {
        pattern: 'Thể thông thường + そうです (truyền đạt)',
        meaning: 'Nghe nói là …',
        explain:
          'Truyền đạt lại thông tin nghe/đọc được mà không thêm ý kiến. Nguồn tin: ～に よると.\nKhác ～そうです bài 43 (dáng vẻ): ふりそうです (có vẻ sắp mưa) vs ふるそうです (nghe nói sẽ mưa).',
        examples: [
          [
            '{天気予報|てんきよほう}に よると、あしたは {寒|さむ}く なるそうです。',
            'Theo dự báo thời tiết, nghe nói mai trời sẽ lạnh.',
          ],
          ['{山下|やました}さんは {婚約|こんやく}したそうです。', 'Nghe nói anh Yamashita đã đính hôn.'],
        ],
      },
      {
        pattern: 'Thể thông thường + ようです',
        meaning: 'Có vẻ như … (phán đoán qua tình huống)',
        explain:
          'Phán đoán dựa trên những gì người nói quan sát được bằng giác quan. Danh từ: N の ようです. な-adj: ～な ようです.',
        examples: [
          [
            '{人|ひと}が {集|あつ}まって いますね。{事故|じこ}の ようです。',
            'Người tụ tập đông nhỉ. Có vẻ như là tai nạn.',
          ],
          ['{電気|でんき}が {消|き}えて います。だれも いない ようです。', 'Đèn đã tắt. Có vẻ như không có ai.'],
        ],
      },
      {
        pattern: '声／音／におい／味 が します',
        meaning: 'Nghe thấy giọng / có tiếng / có mùi / có vị',
        explain: 'Diễn tả điều cảm nhận được bằng giác quan.',
        examples: [
          ['{台所|だいどころ}から いい においが します。', 'Từ bếp có mùi thơm.'],
          ['{変|へん}な {音|おと}が しますね。', 'Có tiếng gì lạ nhỉ.'],
        ],
      },
    ],
    kaiwa: {
      title: 'Tin đồn ở văn phòng',
      context: 'Sáng thứ Hai, chị Tanaka kể cho Minh một tin vui.',
      lines: [
        [
          'たなか',
          'ミンさん、{聞|き}きましたか。{山下|やました}さん、{結婚|けっこん}するそうですよ。',
          'Minh, em nghe chưa? Nghe nói anh Yamashita sắp kết hôn đấy.',
        ],
        ['ミン', 'えっ、ほんとうですか。だれと ですか。', 'Hả, thật ạ? Với ai thế?'],
        [
          'たなか',
          '{大学|だいがく}の ときから {付|つ}き{合|あ}って いる {人|ひと}だそうです。',
          'Nghe nói là người anh ấy quen từ hồi đại học.',
        ],
        [
          'ミン',
          'そういえば、さいきん {山下|やました}さん、ずっと {楽|たの}しそうでした。',
          'Nhắc mới nhớ, dạo này anh Yamashita lúc nào cũng có vẻ vui.',
        ],
        [
          'たなか',
          'あ、{会議室|かいぎしつ}から {山下|やました}さんの {声|こえ}が しますね。',
          'A, có tiếng anh Yamashita từ phòng họp.',
        ],
        [
          'ミン',
          'みんなが {集|あつ}まって いる ようです。お{祝|いわ}いを {言|い}いに {行|い}きましょう。',
          'Hình như mọi người đang tập trung ở đó. Mình đi chúc mừng thôi.',
        ],
      ],
    },
    listening: {
      title: 'Tin tức buổi sáng',
      lines: [
        [
          'A',
          'けさの ニュースに よると、{来週|らいしゅう} {台風|たいふう}が {来|く}るそうです。',
          'Theo tin sáng nay, nghe nói tuần sau bão sẽ đến.',
        ],
        [
          'B',
          'え、{週末|しゅうまつ}の キャンプは どう なるんでしょう。',
          'Hả, vậy buổi cắm trại cuối tuần sẽ thế nào nhỉ?',
        ],
        [
          'A',
          '{係|かかり}の {人|ひと}は まだ {決|き}めて いない ようですよ。',
          'Có vẻ như người phụ trách vẫn chưa quyết định.',
        ],
      ],
      questions: [
        {
          q: 'ニュースに よると、来週 なにが 来ますか。',
          options: ['雪', '台風', '地震'],
          answer: 1,
          explain: '来週 台風が 来るそうです.',
        },
        {
          q: 'キャンプは どう なりましたか。',
          options: ['中止に なった', 'まだ 決まって いない', '予定どおり ある'],
          answer: 1,
          explain: 'まだ 決めて いない ようです.',
        },
      ],
    },
    practice: [
      {
        q: '天気予報（　）よると、あしたは 雪だそうです。',
        options: ['で', 'に', 'から'],
        answer: 1,
        explain: '～に よると.',
      },
      {
        q: 'あの 店は おいしい（　）です。（nghe nói）',
        options: ['そう', 'よう', 'ばかり'],
        answer: 0,
        explain: 'Truyền đạt: thể thông thường + そうです.',
      },
      {
        q: '「Nghe nói mai trời mưa」は どれですか。',
        options: ['あした 雨が 降りそうです', 'あした 雨が 降るそうです', 'あした 雨の ようです'],
        answer: 1,
        explain: 'Truyền đạt: 降る + そうです.',
      },
      { q: 'リンさんは 留守（　）ようです。', options: ['な', 'の', 'だ'], answer: 1, explain: 'N の ようです.' },
      { q: '外で 変な 音（　）します。', options: ['が', 'を', 'に'], answer: 0, explain: '音が します.' },
      {
        q: '部屋の 電気が ついて います。だれか いる（　）。',
        options: ['ようです', 'そうです', 'はずです'],
        answer: 0,
        explain: 'Phán đoán từ quan sát: ようです.',
      },
    ],
    order: [
      { vi: 'Nghe nói chị Tanaka đã chuyển nhà.', tokens: ['田中さんは', '引っ越した', 'そうです。'] },
      { vi: 'Có vẻ như cửa hàng đã đóng cửa.', tokens: ['店は', 'もう', '閉まった', 'ようです。'] },
      { vi: 'Món này có vị lạ.', tokens: ['この 料理は', '変な', '味が', 'します。'] },
    ],
  },
  {
    n: 48,
    vocab: [
      ['降ろします', 'おろします', 'cho xuống, hạ xuống', 'v'],
      ['届けます', 'とどけます', 'giao đến', 'v'],
      ['世話を します', 'せわを します', 'chăm sóc', 'v'],
      ['録音します', 'ろくおんします', 'ghi âm', 'v'],
      ['嫌［な］', 'いや［な］', 'ghét, khó chịu', 'a'],
      ['塾', 'じゅく', 'lớp học thêm', 'n'],
      ['生徒', 'せいと', 'học sinh', 'n'],
      ['ファイル', '', 'tập tài liệu', 'n'],
      ['自由に', 'じゆうに', 'tự do', 'adv'],
      ['～間', '～かん', 'trong khoảng ～', 'n'],
      ['いい ことですね', '', 'điều đó tốt quá', 'exp'],
      ['お忙しいですか', 'おいそがしいですか', 'anh/chị có bận không ạ', 'exp'],
      ['営業', 'えいぎょう', 'kinh doanh, bán hàng', 'n'],
      ['それまでに', '', 'trước lúc đó', 'exp'],
      ['かまいません', '', 'không sao, được', 'exp'],
      ['楽しみます', 'たのしみます', 'tận hưởng', 'v'],
      ['もともと', '', 'vốn dĩ', 'adv'],
      ['～世紀', '～せいき', 'thế kỷ ～', 'n'],
      ['代わりを します', 'かわりを します', 'làm thay', 'v'],
      ['スピード', '', 'tốc độ', 'n'],
    ],
    grammar: [
      {
        pattern: 'Thể sai khiến（使役形）',
        meaning: 'Bắt / cho phép (ai) làm V',
        explain:
          'Nhóm I: đổi âm い thành あ + せます: いきます → いかせます, いいます → いわせます.\nNhóm II: bỏ ます thêm させます: たべます → たべさせます.\nNhóm III: します → させます, きます → こさせます.\nĐộng từ sai khiến chia như nhóm II.',
        examples: [
          ['{部長|ぶちょう}は {部下|ぶか}を {出張|しゅっちょう}させます。', 'Trưởng phòng cho cấp dưới đi công tác.'],
        ],
      },
      {
        pattern: 'N（người）を V（tự động từ）させます',
        meaning: 'Bắt / cho N làm V (V không có tân ngữ)',
        explain: 'Với tự động từ (いきます, かえります, あそびます…), người bị sai khiến đi với を.',
        examples: [['{母|はは}は {子|こ}どもを {公園|こうえん}で {遊|あそ}ばせます。', 'Mẹ cho con chơi ở công viên.']],
      },
      {
        pattern: 'N1（người）に N2 を V（tha động từ）させます',
        meaning: 'Bắt / cho N1 làm V vào N2',
        explain: 'Khi động từ đã có tân ngữ を, người bị sai khiến đi với に để tránh hai を.',
        examples: [
          ['{子|こ}どもに {野菜|やさい}を {食|た}べさせます。', 'Tôi bắt con ăn rau.'],
          ['{生徒|せいと}に {自由|じゆう}に {作文|さくぶん}を {書|か}かせました。', 'Tôi cho học sinh viết văn tự do.'],
        ],
      },
      {
        pattern: 'V させて いただけませんか',
        meaning: 'Cho phép tôi làm V được không ạ?',
        explain: 'Xin phép người trên một cách rất lịch sự.',
        examples: [
          [
            '{熱|ねつ}が あるので、{早|はや}く {帰|かえ}らせて いただけませんか。',
            'Tôi bị sốt, cho phép tôi về sớm được không ạ?',
          ],
          ['その {仕事|しごと}、わたしに やらせて いただけませんか。', 'Việc đó, xin cho phép tôi làm được không ạ?'],
        ],
      },
    ],
    kaiwa: {
      title: 'Xin nghỉ phép',
      context: 'Em gái Minh sang Nhật chơi. Minh xin trưởng phòng cho nghỉ vài ngày.',
      lines: [
        ['ミン', '{部長|ぶちょう}、いま お{忙|いそが}しいですか。', 'Thưa trưởng phòng, bây giờ anh có bận không ạ?'],
        ['ぶちょう', 'いいえ。なんですか。', 'Không. Có chuyện gì vậy?'],
        [
          'ミン',
          'じつは {来月|らいげつ}、{妹|いもうと}が ベトナムから {来|く}るんです。３{日|か}{間|かん} {休|やす}ませて いただけませんか。',
          'Thật ra tháng sau em gái em từ Việt Nam sang. Anh cho em nghỉ 3 ngày được không ạ?',
        ],
        [
          'ぶちょう',
          'いいですよ。{妹|いもうと}さんに {日本|にほん}を {楽|たの}しませて あげて ください。',
          'Được chứ. Hãy để em gái cậu tận hưởng nước Nhật nhé.',
        ],
        [
          'ミン',
          'ありがとう ございます。{休|やす}みの {間|あいだ}の {仕事|しごと}は {田中|たなか}さんに {代|か}わりを {頼|たの}んで あります。',
          'Em cảm ơn anh. Công việc trong lúc em nghỉ em đã nhờ chị Tanaka làm thay.',
        ],
        [
          'ぶちょう',
          'そうですか。じゃ、それまでに レポートを {出|だ}して ください。',
          'Vậy à. Vậy trước lúc đó cậu nộp báo cáo nhé.',
        ],
        [
          'ミン',
          'はい。それから、{来週|らいしゅう}の {発表|はっぴょう}、わたしに させて いただけませんか。',
          'Vâng. Ngoài ra, buổi thuyết trình tuần sau, anh cho em làm được không ạ?',
        ],
        ['ぶちょう', 'もちろん。がんばって ください。', 'Tất nhiên. Cố lên nhé.'],
      ],
    },
    listening: {
      title: 'Phụ huynh trò chuyện',
      lines: [
        ['A', 'お{子|こ}さんに {塾|じゅく}へ {行|い}かせて いますか。', 'Chị có cho con đi học thêm không?'],
        [
          'B',
          'いいえ。{週末|しゅうまつ}は {外|そと}で {自由|じゆう}に {遊|あそ}ばせて います。',
          'Không. Cuối tuần tôi cho cháu chơi tự do ở ngoài.',
        ],
        [
          'A',
          'いい ことですね。うちは {毎日|まいにち} ピアノを {練習|れんしゅう}させて いるんです。',
          'Tốt thật. Nhà tôi thì bắt cháu luyện piano mỗi ngày.',
        ],
      ],
      questions: [
        {
          q: 'Bさんは 週末 子どもに なにを させて いますか。',
          options: ['塾へ 行かせる', '外で 自由に 遊ばせる', 'ピアノを 練習させる'],
          answer: 1,
          explain: '外で 自由に 遊ばせて います.',
        },
        {
          q: 'Aさんの 子どもは 毎日 なにを しますか。',
          options: ['ピアノの 練習', '塾', 'サッカー'],
          answer: 0,
          explain: '毎日 ピアノを 練習させて いる.',
        },
      ],
    },
    practice: [
      {
        q: '「待ちます」の 使役形は どれですか。',
        options: ['またせます', 'まちさせます', 'まさせます'],
        answer: 0,
        explain: 'ち → た + せます.',
      },
      {
        q: '「来ます」の 使役形は どれですか。',
        options: ['きさせます', 'こさせます', 'こらせます'],
        answer: 1,
        explain: 'Bất quy tắc: こさせます.',
      },
      {
        q: '先生は 学生（　）立たせました。',
        options: ['を', 'に', 'が'],
        answer: 0,
        explain: 'Tự động từ: người bị sai khiến đi với を.',
      },
      {
        q: '母は 弟（　）部屋を 掃除させました。',
        options: ['を', 'に', 'が'],
        answer: 1,
        explain: 'Đã có を (部屋を) → người đi với に.',
      },
      {
        q: 'すみません、ここに 車を 止め（　）いただけませんか。',
        options: ['させて', 'られて', 'て'],
        answer: 0,
        explain: 'Xin phép: V させて いただけませんか.',
      },
      {
        q: '「待たせて すみません」の 意味は？',
        options: ['Xin lỗi đã để anh chờ', 'Xin lỗi tôi phải chờ', 'Xin lỗi anh hãy chờ'],
        answer: 0,
        explain: '待たせる: bắt (người khác) chờ.',
      },
    ],
    order: [
      { vi: 'Tôi cho con trai đi học bơi.', tokens: ['息子を', '水泳教室に', '通わせて います。'] },
      { vi: 'Thầy bắt học sinh đọc sách.', tokens: ['先生は', '生徒に', '本を', '読ませました。'] },
      { vi: 'Cho phép tôi chụp ảnh được không ạ?', tokens: ['写真を', '撮らせて', 'いただけませんか。'] },
    ],
  },
  {
    n: 49,
    vocab: [
      ['いらっしゃいます', '', 'đi, đến, ở (tôn kính)', 'v'],
      ['召し上がります', 'めしあがります', 'ăn, uống (tôn kính)', 'v'],
      ['おっしゃいます', '', 'nói (tôn kính)', 'v'],
      ['なさいます', '', 'làm (tôn kính)', 'v'],
      ['ご覧に なります', 'ごらんに なります', 'xem (tôn kính)', 'v'],
      ['ご存じです', 'ごぞんじです', 'biết (tôn kính)', 'v'],
      ['お休みに なります', 'おやすみに なります', 'ngủ, nghỉ (tôn kính)', 'v'],
      ['勤めます', 'つとめます', 'làm việc (cho công ty)', 'v'],
      ['講演', 'こうえん', 'bài giảng, diễn thuyết', 'n'],
      ['社長', 'しゃちょう', 'giám đốc', 'n'],
      ['お客様', 'おきゃくさま', 'quý khách', 'n'],
      ['奥様', 'おくさま', 'phu nhân (vợ người khác)', 'n'],
      ['ご家族', 'ごかぞく', 'gia đình (người khác)', 'n'],
      ['受付', 'うけつけ', 'quầy lễ tân', 'n'],
      ['教授', 'きょうじゅ', 'giáo sư', 'n'],
      ['紹介', 'しょうかい', 'giới thiệu', 'n'],
      ['～様', '～さま', 'ngài ～ (kính)', 'exp'],
      ['しばらく', '', 'một lúc, một thời gian', 'adv'],
      ['お掛けください', 'おかけください', 'xin mời ngồi', 'exp'],
      ['よろしく お伝えください', 'よろしく おつたえください', 'cho tôi gửi lời hỏi thăm', 'exp'],
    ],
    grammar: [
      {
        pattern: 'Kính ngữ (尊敬語): động từ đặc biệt',
        meaning: 'Tôn trọng hành động của người trên',
        explain:
          'Dùng khi nói về hành động của người trên, khách hàng, người ngoài.\nいきます・きます・います → いらっしゃいます\nたべます・のみます → めしあがります\nいいます → おっしゃいます\nします → なさいます\nみます → ごらんに なります\nしって います → ごぞんじです\nいらっしゃいます, おっしゃいます, なさいます, くださいます: thể ます đổi る → い.',
        examples: [
          ['{社長|しゃちょう}は いま {会議室|かいぎしつ}に いらっしゃいます。', 'Giám đốc hiện đang ở phòng họp.'],
          [
            '{先生|せんせい}、もう {昼|ひる}ごはんを {召|め}し{上|あ}がりましたか。',
            'Thưa thầy, thầy đã dùng bữa trưa chưa ạ?',
          ],
        ],
      },
      {
        pattern: 'V れる・られる (tôn kính)',
        meaning: 'Kính ngữ cùng hình thức với bị động',
        explain:
          'Cách đơn giản: dùng dạng giống thể bị động. かきます → かかれます, きます → こられます, します → されます. Mức kính trọng nhẹ.',
        examples: [['{部長|ぶちょう}は もう {帰|かえ}られました。', 'Trưởng phòng đã về rồi ạ.']],
      },
      {
        pattern: 'お V ます に なります',
        meaning: 'Kính ngữ dạng お～に なります',
        explain:
          'Mức lịch sự cao hơn れる・られる. Không dùng cho động từ một âm tiết (みます, ねます) hay động từ nhóm III có する. Với động từ đặc biệt thì dùng dạng đặc biệt.',
        examples: [
          ['{社長|しゃちょう}は この {本|ほん}を お{書|か}きに なりました。', 'Giám đốc đã viết cuốn sách này.'],
        ],
      },
      {
        pattern: 'お V ます ください／ご N ください',
        meaning: 'Xin mời … (kính trọng)',
        explain: 'Lịch sự hơn ～て ください. Động từ nhóm III dạng N します → ご N ください: ごちゅうい ください.',
        examples: [
          ['こちらで お{待|ま}ち ください。', 'Xin quý khách vui lòng chờ ở đây.'],
          ['{足元|あしもと}に ご{注意|ちゅうい} ください。', 'Xin chú ý dưới chân.'],
        ],
      },
    ],
    kaiwa: {
      title: 'Đón khách ở công ty',
      context: 'Ông Kato, giáo sư đại học, đến công ty để giảng bài. Minh ra quầy lễ tân đón.',
      lines: [
        [
          'ミン',
          '{加藤|かとう}{先生|せんせい}で いらっしゃいますか。みんな {先生|せんせい}を {待|ま}って いました。',
          'Thầy có phải là giáo sư Kato không ạ? Mọi người đang chờ thầy.',
        ],
        ['かとう', 'はい、{加藤|かとう}です。きょうは よろしく。', 'Vâng, tôi là Kato. Hôm nay nhờ các bạn nhé.'],
        [
          'ミン',
          'こちらへ どうぞ。{会議室|かいぎしつ}で しばらく お{待|ま}ち ください。',
          'Mời thầy đi lối này. Xin thầy chờ một chút ở phòng họp.',
        ],
        ['かとう', 'ありがとう。{社長|しゃちょう}は もう いらっしゃって いますか。', 'Cảm ơn. Giám đốc đã đến chưa?'],
        [
          'ミン',
          'はい。{社長|しゃちょう}は {先生|せんせい}の {本|ほん}を ぜんぶ {読|よ}まれた そうです。',
          'Vâng. Nghe nói giám đốc đã đọc hết sách của thầy.',
        ],
        ['かとう', 'それは うれしいですね。', 'Thế thì tôi vui quá.'],
        [
          'ミン',
          'お{飲|の}み{物|もの}は なにを {召|め}し{上|あ}がりますか。コーヒーと お{茶|ちゃ}が あります。',
          'Thầy dùng đồ uống gì ạ? Có cà phê và trà.',
        ],
        ['かとう', 'じゃ、お{茶|ちゃ}を おねがいします。', 'Vậy cho tôi trà nhé.'],
      ],
    },
    listening: {
      title: 'Thông báo ở sảnh',
      lines: [
        [
          'A',
          'ご{来場|らいじょう}の みなさま、{本日|ほんじつ}は ありがとう ございます。',
          'Kính thưa quý vị, cảm ơn quý vị đã đến hôm nay.',
        ],
        [
          'A',
          '{講演|こうえん}は ２{時|じ}から {始|はじ}まります。{受付|うけつけ}で {名前|なまえ}を お{書|か}き ください。',
          'Buổi giảng bắt đầu từ 2 giờ. Xin quý vị viết tên tại quầy lễ tân.',
        ],
        [
          'A',
          'お{帰|かえ}りに なる {方|かた}は、{出口|でぐち}で アンケートを お{出|だ}し ください。',
          'Quý vị ra về xin vui lòng nộp phiếu khảo sát ở lối ra.',
        ],
      ],
      questions: [
        {
          q: '講演は 何時から 始まりますか。',
          options: ['1時', '2時', '3時'],
          answer: 1,
          explain: '２時から 始まります.',
        },
        {
          q: '帰る 人は なにを しますか。',
          options: ['受付で 名前を 書く', '出口で アンケートを 出す', 'お茶を 飲む'],
          answer: 1,
          explain: '出口で アンケートを お出し ください.',
        },
      ],
    },
    practice: [
      {
        q: '「言います」の 尊敬語は どれですか。',
        options: ['おっしゃいます', '申します', 'いらっしゃいます'],
        answer: 0,
        explain: 'いいます → おっしゃいます.',
      },
      {
        q: '「見ます」の 尊敬語は どれですか。',
        options: ['拝見します', 'ご覧に なります', 'お見に なります'],
        answer: 1,
        explain: 'みます → ごらんに なります.',
      },
      {
        q: '社長は 何時に（　）か。',
        options: ['いらっしゃいます', 'まいります', 'おります'],
        answer: 0,
        explain: 'Hành động của người trên: いらっしゃいます.',
      },
      {
        q: '先生は もう お帰り（　）なりました。',
        options: ['に', 'を', 'が'],
        answer: 0,
        explain: 'お V に なります.',
      },
      {
        q: 'こちらに お名前を お書き（　）。',
        options: ['ください', 'なります', 'します'],
        answer: 0,
        explain: 'お V ください.',
      },
      {
        q: '部長は 毎朝 新聞を 読ま（　）。',
        options: ['れます', 'せます', 'られます'],
        answer: 0,
        explain: 'Kính ngữ dạng bị động: 読まれます.',
      },
    ],
    order: [
      { vi: 'Thầy giáo đang ở văn phòng ạ.', tokens: ['先生は', '事務所に', 'いらっしゃいます。'] },
      { vi: 'Xin quý khách vui lòng chờ một chút.', tokens: ['少々', 'お待ち', 'ください。'] },
      { vi: 'Giám đốc đã đọc tài liệu này rồi ạ.', tokens: ['社長は', 'この 資料を', 'お読みに', 'なりました。'] },
    ],
  },
  {
    n: 50,
    vocab: [
      ['参ります', 'まいります', 'đi, đến (khiêm nhường)', 'v'],
      ['おります', '', 'ở, có mặt (khiêm nhường)', 'v'],
      ['いただきます', '', 'ăn, uống, nhận (khiêm nhường)', 'v'],
      ['申します', 'もうします', 'nói, tên là (khiêm nhường)', 'v'],
      ['いたします', '', 'làm (khiêm nhường)', 'v'],
      ['拝見します', 'はいけんします', 'xem (khiêm nhường)', 'v'],
      ['存じます', 'ぞんじます', 'biết (khiêm nhường)', 'v'],
      ['伺います', 'うかがいます', 'hỏi, nghe, đến thăm (khiêm nhường)', 'v'],
      ['お目に かかります', 'おめに かかります', 'gặp (khiêm nhường)', 'v'],
      ['ございます', '', 'có (lịch sự của あります)', 'v'],
      ['～で ございます', '', 'là ～ (lịch sự của です)', 'exp'],
      ['わたくし', '', 'tôi (trang trọng)', 'pron'],
      ['弊社', 'へいしゃ', 'công ty chúng tôi', 'n'],
      ['御社', 'おんしゃ', 'quý công ty', 'n'],
      ['ガイド', '', 'hướng dẫn viên', 'n'],
      ['お宅', 'おたく', 'nhà (của người khác)', 'n'],
      ['郊外', 'こうがい', 'ngoại ô', 'n'],
      ['感謝します', 'かんしゃします', 'cảm tạ', 'v'],
      ['心から', 'こころから', 'từ tận đáy lòng', 'adv'],
      ['緊張します', 'きんちょうします', 'hồi hộp, căng thẳng', 'v'],
    ],
    grammar: [
      {
        pattern: 'Khiêm nhường ngữ (謙譲語): động từ đặc biệt',
        meaning: 'Hạ mình để tôn trọng người nghe',
        explain:
          'Dùng khi nói về hành động của mình (hoặc người phía mình) đối với người trên, khách.\nいきます・きます → まいります\nいます → おります\nたべます・のみます・もらいます → いただきます\nいいます → もうします\nします → いたします\nみます → はいけんします\nしって います → ぞんじて おります\nききます・(nhà) いきます → うかがいます\nあいます → おめに かかります',
        examples: [
          ['はじめまして。ミンと {申|もう}します。', 'Xin chào. Tôi tên là Minh.'],
          ['あした {御社|おんしゃ}へ {伺|うかが}います。', 'Ngày mai tôi sẽ đến quý công ty.'],
        ],
      },
      {
        pattern: 'お V ます します／ご N します',
        meaning: 'Tôi (khiêm nhường) làm V cho người trên',
        explain:
          'Hành động của mình có liên quan, mang lại lợi ích cho người trên. Động từ nhóm III dạng N します → ご N します (ごあんない します). Không dùng cho động từ một âm tiết (みます, います).',
        examples: [
          ['お{荷物|にもつ}を お{持|も}ちします。', 'Để tôi xách hành lý giúp ngài.'],
          ['{会場|かいじょう}まで ご{案内|あんない}します。', 'Tôi xin dẫn ngài đến hội trường.'],
        ],
      },
      {
        pattern: 'ございます／～で ございます',
        meaning: 'Có / là (lịch sự trang trọng)',
        explain: 'あります → ございます. です → でございます. Hay dùng ở cửa hàng, khách sạn, điện thoại.',
        examples: [
          ['お{手洗|てあら}いは あちらに ございます。', 'Nhà vệ sinh ở phía kia ạ.'],
          ['はい、さくら{商事|しょうじ}で ございます。', 'Vâng, công ty Sakura xin nghe ạ.'],
        ],
      },
    ],
    kaiwa: {
      title: 'Bài phát biểu cảm ơn',
      context: 'Minh được chọn làm đại diện phát biểu trong buổi tiệc cuối năm của công ty.',
      lines: [
        ['しかい', 'では、ミンさん、おねがいします。', 'Xin mời anh Minh.'],
        [
          'ミン',
          'みなさま、こんばんは。{営業部|えいぎょうぶ}の ミンと {申|もう}します。',
          'Kính thưa quý vị, chào buổi tối. Tôi là Minh ở phòng kinh doanh.',
        ],
        [
          'ミン',
          'わたくしは ３{年|ねん}まえに ベトナムから {参|まい}りました。',
          'Tôi đến từ Việt Nam cách đây 3 năm.',
        ],
        [
          'ミン',
          'はじめは {日本語|にほんご}も よく わからなくて、ご{迷惑|めいわく}を おかけしました。',
          'Lúc đầu tôi chưa hiểu rõ tiếng Nhật nên đã gây phiền cho mọi người.',
        ],
        [
          'ミン',
          'でも、{部長|ぶちょう}や {田中|たなか}さんが いつも {親切|しんせつ}に {教|おし}えて くださいました。',
          'Nhưng trưởng phòng và chị Tanaka đã luôn tận tình chỉ bảo tôi.',
        ],
        [
          'ミン',
          'みなさまの おかげで、ことし N3に {合格|ごうかく}する ことが できました。',
          'Nhờ mọi người mà năm nay tôi đã đỗ N3.',
        ],
        [
          'ミン',
          'これからも {一生懸命|いっしょうけんめい} がんばります。{心|こころ}から {感謝|かんしゃ}いたします。',
          'Từ nay tôi vẫn sẽ cố gắng hết sức. Tôi xin chân thành cảm ơn.',
        ],
        ['ぶちょう', 'すばらしい スピーチでしたよ。', 'Bài phát biểu tuyệt lắm.'],
      ],
    },
    listening: {
      title: 'Gọi điện cho đối tác',
      lines: [
        ['A', 'はい、さくら{商事|しょうじ}で ございます。', 'Vâng, công ty Sakura xin nghe ạ.'],
        [
          'B',
          'わたくし、ABC{社|しゃ}の ミンと {申|もう}します。{山本|やまもと}{部長|ぶちょう}は いらっしゃいますか。',
          'Tôi là Minh ở công ty ABC. Trưởng phòng Yamamoto có ở đó không ạ?',
        ],
        [
          'A',
          '{申|もう}し{訳|わけ}ございません。{山本|やまもと}は ただいま {外出|がいしゅつ}して おります。',
          'Thành thật xin lỗi. Yamamoto hiện đang ra ngoài ạ.',
        ],
        ['B', 'では、あした こちらから お{電話|でんわ}いたします。', 'Vậy ngày mai tôi xin gọi lại ạ.'],
      ],
      questions: [
        {
          q: '山本部長は いま どこですか。',
          options: ['会議中', '外出中', '休み'],
          answer: 1,
          explain: 'ただいま 外出して おります.',
        },
        {
          q: 'ミンさんは どう しますか。',
          options: ['伝言を 頼む', 'あした 電話する', 'すぐ 行く'],
          answer: 1,
          explain: 'あした こちらから お電話いたします.',
        },
      ],
    },
    practice: [
      {
        q: '「行きます」の 謙譲語は どれですか。',
        options: ['いらっしゃいます', '参ります', 'おいでに なります'],
        answer: 1,
        explain: 'Khiêm nhường: まいります.',
      },
      {
        q: '「見ます」の 謙譲語は どれですか。',
        options: ['ご覧に なります', '拝見します', 'お見します'],
        answer: 1,
        explain: 'みます → はいけんします.',
      },
      {
        q: 'わたしは マリアと（　）。',
        options: ['おっしゃいます', '申します', 'いたします'],
        answer: 1,
        explain: 'Giới thiệu tên: ～と もうします.',
      },
      {
        q: '重そうですね。お荷物を お持ち（　）。',
        options: ['します', 'なります', 'ください'],
        answer: 0,
        explain: 'Khiêm nhường: お V します.',
      },
      {
        q: '会議室まで ご案内（　）。',
        options: ['いたします', 'なさいます', 'ください'],
        answer: 0,
        explain: 'ご N します／いたします.',
      },
      {
        q: 'トイレは 2階に（　）。',
        options: ['ございます', 'いらっしゃいます', 'おります'],
        answer: 0,
        explain: 'あります → ございます.',
      },
    ],
    order: [
      { vi: 'Tôi tên là Minh, đến từ Việt Nam.', tokens: ['ベトナムから', '参りました', 'ミンと', '申します。'] },
      { vi: 'Ngày mai tôi sẽ đến thăm nhà thầy.', tokens: ['あした', '先生の お宅に', '伺います。'] },
      { vi: 'Để tôi gửi tài liệu cho ngài.', tokens: ['資料を', 'お送り', 'します。'] },
    ],
  },
];
