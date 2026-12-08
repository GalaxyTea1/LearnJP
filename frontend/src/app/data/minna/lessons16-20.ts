import type { MinnaLesson } from './types';

export const lessons: MinnaLesson[] = [
  {
    n: 16,
    vocab: [
      ['乗ります', 'のります', 'lên (xe, tàu)', 'v'],
      ['降ります', 'おります', 'xuống (xe, tàu)', 'v'],
      ['乗り換えます', 'のりかえます', 'chuyển (tàu, xe)', 'v'],
      ['浴びます', 'あびます', 'tắm (vòi sen)', 'v'],
      ['入れます', 'いれます', 'cho vào', 'v'],
      ['出します', 'だします', 'lấy ra, nộp', 'v'],
      ['渡ります', 'わたります', 'băng qua', 'v'],
      ['曲がります', 'まがります', 'rẽ', 'v'],
      ['若い', 'わかい', 'trẻ', 'a'],
      ['長い', 'ながい', 'dài', 'a'],
      ['短い', 'みじかい', 'ngắn', 'a'],
      ['明るい', 'あかるい', 'sáng sủa', 'a'],
      ['暗い', 'くらい', 'tối', 'a'],
      ['背が 高い', 'せが たかい', 'cao (người)', 'a'],
      ['頭が いい', 'あたまが いい', 'thông minh', 'a'],
      ['体', 'からだ', 'cơ thể', 'n'],
      ['髪', 'かみ', 'tóc', 'n'],
      ['目', 'め', 'mắt', 'n'],
      ['交差点', 'こうさてん', 'ngã tư', 'n'],
      ['信号', 'しんごう', 'đèn giao thông', 'n'],
      ['橋', 'はし', 'cây cầu', 'n'],
      ['まっすぐ', '', 'thẳng', 'adv'],
      ['～目', '～め', 'thứ ～ (ふたつめ: cái thứ hai)', 'n'],
      ['どうやって', '', 'làm thế nào', 'pron'],
      ['どの ～', '', '～ nào', 'pron'],
    ],
    grammar: [
      {
        pattern: 'V1 て、V2 て、V3',
        meaning: 'Làm V1, rồi V2, rồi V3',
        explain: 'Nối các hành động xảy ra theo thứ tự. Thì của cả câu nằm ở động từ cuối.',
        examples: [
          ['{朝|あさ} おきて、シャワーを あびて、{会社|かいしゃ}へ {行|い}きます。', 'Sáng tôi dậy, tắm, rồi đi làm.'],
          [
            'きのうは {図書館|としょかん}へ {行|い}って、{本|ほん}を {借|か}りました。',
            'Hôm qua tôi đến thư viện và mượn sách.',
          ],
        ],
      },
      {
        pattern: 'い-adj くて / な-adj・N で',
        meaning: 'Nối tính từ, danh từ',
        explain: 'わかい → わかくて, いい → よくて. しずか → しずかで. がくせい → がくせいで.',
        examples: [
          ['この へやは ひろくて、あかるいです。', 'Phòng này rộng và sáng sủa.'],
          [
            '{山下|やました}さんは しんせつで、おもしろい {人|ひと}です。',
            'Anh Yamashita là người tốt bụng và vui tính.',
          ],
        ],
      },
      {
        pattern: 'V1 て から、V2',
        meaning: 'Sau khi V1 thì V2',
        explain: 'Nhấn mạnh V1 phải xong trước rồi mới V2.',
        examples: [
          ['{仕事|しごと}が {終|お}わって から、ジムへ {行|い}きます。', 'Sau khi xong việc, tôi đi tập gym.'],
          ['お{金|かね}を {入|い}れて から、ボタンを おします。', 'Cho tiền vào rồi mới nhấn nút.'],
        ],
      },
      {
        pattern: 'N1 は N2 が adj です',
        meaning: 'N1 có N2 (tính từ)',
        explain: 'Miêu tả đặc điểm một bộ phận của N1: リサさんは かみが ながいです (Lisa có tóc dài).',
        examples: [
          ['ハノイは たべものが おいしいです。', 'Hà Nội đồ ăn ngon.'],
          ['{兄|あに}は {背|せ}が {高|たか}いです。', 'Anh trai tôi cao.'],
        ],
      },
      {
        pattern: 'どうやって / どの N',
        meaning: 'Làm thế nào / N nào',
        explain: 'どうやって hỏi cách thức, đường đi. どの + N chọn một trong nhiều thứ (từ 3 trở lên).',
        examples: [
          ['{空港|くうこう}まで どうやって {行|い}きますか。', 'Đến sân bay đi thế nào?'],
          ['リサさんは どの {人|ひと}ですか。', 'Lisa là người nào?'],
        ],
      },
    ],
    kaiwa: {
      title: 'Đường đến nhà Minh',
      context: 'Chị Tanaka sẽ đến nhà Minh dự tiệc. Chị hỏi đường qua điện thoại.',
      lines: [
        ['たなか', 'ミンさんの うちまで どうやって {行|い}きますか。', 'Đến nhà Minh thì đi thế nào?'],
        [
          'ミン',
          'みどり{駅|えき}で {電車|でんしゃ}を {降|お}りて、きたぐちを {出|で}て ください。',
          'Chị xuống tàu ở ga Midori, rồi ra cửa Bắc.',
        ],
        ['たなか', 'きたぐちですね。それから？', 'Cửa Bắc nhỉ. Rồi sao nữa?'],
        [
          'ミン',
          'まっすぐ {行|い}って、ふたつめの {信号|しんごう}を {右|みぎ}へ {曲|ま}がって ください。',
          'Chị đi thẳng, đến đèn giao thông thứ hai thì rẽ phải.',
        ],
        ['たなか', 'ふたつめの {信号|しんごう}を {右|みぎ}ですね。', 'Đèn thứ hai rẽ phải nhỉ.'],
        [
          'ミン',
          'はい。{橋|はし}を {渡|わた}って から、{左|ひだり}に しろくて おおきい アパートが あります。',
          'Vâng. Qua cầu rồi thì bên trái có một tòa chung cư màu trắng, to.',
        ],
        ['たなか', 'わかりました。{駅|えき}から どのくらいですか。', 'Chị hiểu rồi. Từ ga mất bao lâu?'],
        ['ミン', 'あるいて １０{分|ぷん}ぐらいです。', 'Đi bộ khoảng 10 phút ạ.'],
      ],
    },
    listening: {
      title: 'Người nào là anh Kimura?',
      lines: [
        ['A', '{木村|きむら}さんは どの {人|ひと}ですか。', 'Anh Kimura là người nào?'],
        [
          'B',
          'あの {人|ひと}です。{背|せ}が {高|たか}くて、めがねを かけて います。',
          'Là người kia. Anh ấy cao và đeo kính.',
        ],
        ['A', 'かみが {短|みじか}いですか。', 'Anh ấy tóc ngắn ạ?'],
        ['B', 'ええ、そうです。わかくて、{頭|あたま}が いいですよ。', 'Vâng, đúng rồi. Anh ấy trẻ và thông minh lắm.'],
      ],
      questions: [
        {
          q: '木村さんは どんな 人ですか。',
          options: ['背が 低くて、髪が 長い', '背が 高くて、髪が 短い', '背が 高くて、髪が 長い'],
          answer: 1,
          explain: '背が 高くて…髪が 短い 人.',
        },
        {
          q: '木村さんに ついて 正しいのは どれですか。',
          options: ['若くて、頭が いい', '年を とって いる', 'めがねを かけて いない'],
          answer: 0,
          explain: 'わかくて、頭が いい 人.',
        },
      ],
    },
    practice: [
      {
        q: 'この 町は 静か（　）、きれいです。',
        options: ['くて', 'で', 'て'],
        answer: 1,
        explain: 'な-adj nối câu: で.',
      },
      {
        q: 'この 部屋は 狭（　）、暗いです。',
        options: ['くて', 'で', 'いて'],
        answer: 0,
        explain: 'い-adj nối câu: くて.',
      },
      {
        q: '手を 洗って（　）、ごはんを 食べます。',
        options: ['から', 'まで', 'に'],
        answer: 0,
        explain: 'V て から: sau khi.',
      },
      { q: 'マリアさんは 目（　）大きいです。', options: ['を', 'が', 'で'], answer: 1, explain: 'N1 は N2 が adj.' },
      {
        q: '駅まで（　）行きますか。 — バスで 行きます。',
        options: ['どの', 'どうやって', 'どちら'],
        answer: 1,
        explain: 'Hỏi cách thức: どうやって.',
      },
      {
        q: '交差点を 右へ（　）ください。',
        options: ['曲がって', '曲がりて', '曲がんで'],
        answer: 0,
        explain: 'り → って.',
      },
    ],
    order: [
      { vi: 'Tôi ăn sáng rồi đi học.', tokens: ['朝ごはんを', '食べて、', '学校へ', '行きます。'] },
      { vi: 'Sau khi tắm, tôi đi ngủ.', tokens: ['シャワーを', '浴びて から、', '寝ます。'] },
      { vi: 'Anh ấy trẻ và đẹp trai.', tokens: ['彼は', '若くて、', 'かっこいいです。'] },
    ],
  },
  {
    n: 17,
    vocab: [
      ['覚えます', 'おぼえます', 'nhớ', 'v'],
      ['忘れます', 'わすれます', 'quên', 'v'],
      ['なくします', '', 'làm mất', 'v'],
      ['払います', 'はらいます', 'trả (tiền)', 'v'],
      ['返します', 'かえします', 'trả lại', 'v'],
      ['脱ぎます', 'ぬぎます', 'cởi (giày, quần áo)', 'v'],
      ['持って 行きます', 'もって いきます', 'mang đi', 'v'],
      ['心配します', 'しんぱいします', 'lo lắng', 'v'],
      ['残業します', 'ざんぎょうします', 'làm thêm giờ', 'v'],
      ['出張します', 'しゅっちょうします', 'đi công tác', 'v'],
      ['大切［な］', 'たいせつ［な］', 'quan trọng', 'a'],
      ['大丈夫［な］', 'だいじょうぶ［な］', 'ổn, không sao', 'a'],
      ['危ない', 'あぶない', 'nguy hiểm', 'a'],
      ['ごみ', '', 'rác', 'n'],
      ['規則', 'きそく', 'quy tắc', 'n'],
      ['台所', 'だいどころ', 'nhà bếp', 'n'],
      ['お風呂', 'おふろ', 'bồn tắm', 'n'],
      ['夜', 'よる', 'đêm', 'n'],
      ['音', 'おと', 'âm thanh', 'n'],
      ['薬', 'くすり', 'thuốc', 'n'],
      ['～までに', '', 'trước ～ (hạn chót)', 'p'],
      ['ですから', '', 'vì vậy', 'exp'],
    ],
    grammar: [
      {
        pattern: 'Thể ない',
        meaning: 'Dạng phủ định thông thường',
        explain:
          'Nhóm I: đổi âm い trước ます thành あ + ない (かきます→かかない, のみます→のまない). Riêng い → わ: かいます→かわない.\nNhóm II: bỏ ます + ない (たべない).\nNhóm III: しない, こない.',
        examples: [['いきます→いかない、まちます→またない、みます→みない、きます→こない', 'đi, đợi, xem, đến']],
      },
      {
        pattern: 'V ないで ください',
        meaning: 'Xin đừng làm V',
        explain: 'Yêu cầu hoặc khuyên người khác đừng làm gì.',
        examples: [
          ['ここに ごみを すてないで ください。', 'Xin đừng vứt rác ở đây.'],
          ['しんぱいしないで ください。', 'Đừng lo lắng.'],
        ],
      },
      {
        pattern: 'V なければ なりません',
        meaning: 'Phải làm V',
        explain: 'Bỏ い của thể ない thêm ければ なりません. Diễn tả nghĩa vụ, quy định.',
        examples: [
          ['{毎日|まいにち} {薬|くすり}を {飲|の}まなければ なりません。', 'Phải uống thuốc mỗi ngày.'],
          ['{金曜日|きんようび}までに レポートを {出|だ}さなければ なりません。', 'Phải nộp báo cáo trước thứ Sáu.'],
        ],
      },
      {
        pattern: 'V なくても いいです',
        meaning: 'Không cần làm V cũng được',
        explain: 'Bỏ い thêm くても いいです.',
        examples: [
          ['あした {来|こ}なくても いいです。', 'Mai không đến cũng được.'],
          ['くつを {脱|ぬ}がなくても いいですよ。', 'Không cần cởi giày đâu.'],
        ],
      },
      {
        pattern: 'N（tân ngữ）は V',
        meaning: 'Đưa tân ngữ lên làm chủ đề',
        explain: 'Thay を bằng は để nhấn mạnh tân ngữ làm chủ đề.',
        examples: [['{荷物|にもつ}は ここに {置|お}いて ください。', 'Hành lý thì hãy để ở đây.']],
      },
      {
        pattern: 'N（thời điểm）までに V',
        meaning: 'Làm V trước thời hạn N',
        explain: 'まで: liên tục đến lúc đó. までに: hạn chót, làm xong trước thời điểm đó.',
        examples: [['１０{時|じ}までに かえって ください。', 'Hãy về trước 10 giờ.']],
      },
    ],
    kaiwa: {
      title: 'Nội quy nhà chung',
      context: 'Minh chuyển vào một share house. Quản lý là chị Ono giải thích nội quy.',
      lines: [
        [
          'おの',
          'これが このうちの {規則|きそく}です。よく {読|よ}んで ください。',
          'Đây là nội quy của nhà này. Em hãy đọc kỹ nhé.',
        ],
        ['ミン', 'はい。ごみは {毎日|まいにち} {出|だ}しても いいですか。', 'Vâng. Rác thì ngày nào cũng đổ được ạ?'],
        [
          'おの',
          'いいえ、もえる ごみは {月曜日|げつようび}と {木曜日|もくようび}だけです。{朝|あさ} ８{時|じ}までに {出|だ}さなければ なりません。',
          'Không, rác cháy được chỉ đổ thứ Hai và thứ Năm. Phải đổ trước 8 giờ sáng.',
        ],
        [
          'ミン',
          'わかりました。{台所|だいどころ}は {夜|よる}も {使|つか}っても いいですか。',
          'Em hiểu rồi. Bếp thì buổi tối cũng dùng được ạ?',
        ],
        [
          'おの',
          'ええ。でも、１１{時|じ}から あとは {大|おお}きい {音|おと}を {出|だ}さないで くださいね。',
          'Được. Nhưng sau 11 giờ thì đừng làm ồn nhé.',
        ],
        ['ミン', 'はい。おふろの そうじも しなければ なりませんか。', 'Vâng. Em có phải dọn cả bồn tắm không ạ?'],
        [
          'おの',
          'それは しなくても いいですよ。{毎週|まいしゅう} そうじの {人|ひと}が {来|き}ますから。',
          'Việc đó không cần đâu. Tuần nào cũng có người đến dọn.',
        ],
        ['ミン', 'よかった。ほかに なにか ありますか。', 'May quá. Còn việc gì khác em phải làm không ạ?'],
        ['おの', 'かぎを なくさないで くださいね。それだけです。', 'Đừng làm mất chìa khóa nhé. Chỉ vậy thôi.'],
      ],
    },
    listening: {
      title: 'Lời dặn của bác sĩ',
      lines: [
        [
          'A',
          'かぜですね。この {薬|くすり}を {一日|いちにち}に ３{回|かい} {飲|の}んで ください。',
          'Cảm rồi. Hãy uống thuốc này 3 lần một ngày.',
        ],
        ['B', 'あしたも {会社|かいしゃ}を {休|やす}まなければ なりませんか。', 'Mai tôi cũng phải nghỉ làm ạ?'],
        [
          'A',
          'いいえ、{休|やす}まなくても いいです。でも、{今晩|こんばん}は おふろに {入|はい}らないで ください。',
          'Không, không nghỉ cũng được. Nhưng tối nay đừng tắm bồn.',
        ],
      ],
      questions: [
        {
          q: '薬は 一日に 何回 飲みますか。',
          options: ['1回', '2回', '3回'],
          answer: 2,
          explain: '一日に ３回 飲んで ください.',
        },
        {
          q: 'Bさんは あした 会社を 休まなければ なりませんか。',
          options: ['はい、休まなければ なりません', 'いいえ、休まなくても いいです', 'わかりません'],
          answer: 1,
          explain: '休まなくても いいです.',
        },
        {
          q: '今晩 してはいけないことは なんですか。',
          options: ['薬を 飲む', 'おふろに 入る', '寝る'],
          answer: 1,
          explain: 'おふろに 入らないで ください.',
        },
      ],
    },
    practice: [
      {
        q: '「飲みます」の ない形は どれですか。',
        options: ['のみない', 'のまない', 'のめない'],
        answer: 1,
        explain: 'み → ま + ない.',
      },
      {
        q: '「買います」の ない形は どれですか。',
        options: ['かあない', 'かわない', 'かいない'],
        answer: 1,
        explain: 'い → わ: かわない.',
      },
      {
        q: 'ここで 写真を 撮ら（　）ください。',
        options: ['ないで', 'なくて', 'なければ'],
        answer: 0,
        explain: 'Xin đừng: ないで ください.',
      },
      {
        q: 'パスポートを 見せ（　）なりません。',
        options: ['なければ', 'ないで', 'なくても'],
        answer: 0,
        explain: 'Phải: なければ なりません.',
      },
      {
        q: 'あしたは 休みですから、早く 起き（　）いいです。',
        options: ['なくても', 'ないで', 'なければ'],
        answer: 0,
        explain: 'Không cần: なくても いいです.',
      },
      {
        q: '金曜日（　）本を 返して ください。',
        options: ['まで', 'までに', 'から'],
        answer: 1,
        explain: 'Hạn chót: までに.',
      },
    ],
    order: [
      { vi: 'Xin đừng quên ô.', tokens: ['かさを', '忘れないで', 'ください。'] },
      { vi: 'Ngày mai tôi phải đi công tác.', tokens: ['あした', '出張しなければ', 'なりません。'] },
      { vi: 'Không cần trả tiền cũng được.', tokens: ['お金を', '払わなくても', 'いいです。'] },
    ],
  },
  {
    n: 18,
    vocab: [
      ['できます', '', 'có thể', 'v'],
      ['洗います', 'あらいます', 'rửa', 'v'],
      ['弾きます', 'ひきます', 'chơi (đàn)', 'v'],
      ['歌います', 'うたいます', 'hát', 'v'],
      ['集めます', 'あつめます', 'sưu tầm', 'v'],
      ['捨てます', 'すてます', 'vứt', 'v'],
      ['換えます', 'かえます', 'đổi', 'v'],
      ['運転します', 'うんてんします', 'lái xe', 'v'],
      ['予約します', 'よやくします', 'đặt trước', 'v'],
      ['ピアノ', '', 'đàn piano', 'n'],
      ['趣味', 'しゅみ', 'sở thích', 'n'],
      ['日記', 'にっき', 'nhật ký', 'n'],
      ['外国', 'がいこく', 'nước ngoài', 'n'],
      ['現金', 'げんきん', 'tiền mặt', 'n'],
      ['カード', '', 'thẻ', 'n'],
      ['面接', 'めんせつ', 'phỏng vấn', 'n'],
      ['寝る 前', 'ねる まえ', 'trước khi ngủ', 'exp'],
      ['なかなか', '', 'mãi mà (không)', 'adv'],
      ['ぜひ', '', 'nhất định', 'adv'],
      ['ほんとうですか', '', 'thật không?', 'exp'],
    ],
    grammar: [
      {
        pattern: 'Thể từ điển（辞書形）',
        meaning: 'Dạng nguyên thể của động từ',
        explain:
          'Nhóm I: đổi âm い trước ます thành う (かきます→かく, のみます→のむ, かいます→かう).\nNhóm II: bỏ ます + る (たべる).\nNhóm III: する, くる.',
        examples: [['はなします→はなす、ねます→ねる、うんてんします→うんてんする', 'nói, ngủ, lái xe']],
      },
      {
        pattern: 'N / V る こと が できます',
        meaning: 'Có thể (làm) N / V',
        explain: 'Chỉ khả năng của người hoặc khả năng thực hiện trong một hoàn cảnh.',
        examples: [
          ['ミンさんは {日本語|にほんご}が できます。', 'Minh biết tiếng Nhật.'],
          ['この {店|みせ}で カードで {払|はら}う ことが できます。', 'Ở cửa hàng này có thể trả bằng thẻ.'],
        ],
      },
      {
        pattern: 'わたしの しゅみは N / V る こと です',
        meaning: 'Sở thích của tôi là …',
        explain: 'Thêm こと sau thể từ điển để biến động từ thành danh từ.',
        examples: [
          ['わたしの しゅみは {写真|しゃしん}を {撮|と}る ことです。', 'Sở thích của tôi là chụp ảnh.'],
          ['{兄|あに}の しゅみは きってを {集|あつ}める ことです。', 'Sở thích của anh tôi là sưu tầm tem.'],
        ],
      },
      {
        pattern: 'V る / N の / Khoảng thời gian + まえに',
        meaning: 'Trước khi …',
        explain: 'Động từ trước まえに luôn ở thể từ điển, dù câu ở quá khứ.',
        examples: [
          ['{寝|ね}る まえに、{日記|にっき}を {書|か}きます。', 'Trước khi ngủ tôi viết nhật ký.'],
          ['{食事|しょくじ}の まえに、{手|て}を {洗|あら}います。', 'Trước bữa ăn tôi rửa tay.'],
        ],
      },
      {
        pattern: 'なかなか + phủ định / ぜひ',
        meaning: 'Mãi mà không… / Nhất định',
        explain: 'なかなか ～ません: khó mà, mãi không làm được. ぜひ: thể hiện mong muốn mạnh.',
        examples: [
          ['{漢字|かんじ}が なかなか おぼえる ことが できません。', 'Mãi mà không nhớ được chữ Hán.'],
          ['ぜひ ベトナムへ {来|き}て ください。', 'Nhất định hãy đến Việt Nam nhé.'],
        ],
      },
    ],
    kaiwa: {
      title: 'Phỏng vấn làm thêm',
      context: 'Lan phỏng vấn xin làm thêm ở một nhà hàng. Quản lý là anh Kato.',
      lines: [
        ['かとう', 'ランさんは どのくらい {日本語|にほんご}が できますか。', 'Lan nói tiếng Nhật được đến mức nào?'],
        [
          'ラン',
          'かんたんな {会話|かいわ}が できます。{漢字|かんじ}は {少|すこ}し {読|よ}む ことが できます。',
          'Em nói được hội thoại đơn giản. Chữ Hán thì đọc được một chút.',
        ],
        ['かとう', 'えいごも できますか。', 'Tiếng Anh em cũng biết chứ?'],
        ['ラン', 'はい、できます。', 'Vâng, em biết ạ.'],
        [
          'かとう',
          'いいですね。この {店|みせ}は {外国|がいこく}の お{客|きゃく}さんが {多|おお}いですから。しゅみは なんですか。',
          'Tốt quá. Quán này nhiều khách nước ngoài. Sở thích của em là gì?',
        ],
        [
          'ラン',
          '{料理|りょうり}を {作|つく}る ことです。ベトナム{料理|りょうり}を {作|つく}る ことが できます。',
          'Là nấu ăn ạ. Em nấu được món Việt.',
        ],
        [
          'かとう',
          'ほんとうですか。{仕事|しごと}を はじめる まえに、{一度|いちど} {作|つく}って ください。',
          'Thật sao? Trước khi bắt đầu làm, em nấu thử cho anh một lần nhé.',
        ],
        ['ラン', 'はい、ぜひ！', 'Vâng, nhất định ạ!'],
      ],
    },
    listening: {
      title: 'Ở khách sạn',
      lines: [
        [
          'A',
          'すみません、ここで お{金|かね}を {換|か}える ことが できますか。',
          'Xin lỗi, ở đây có đổi tiền được không ạ?',
        ],
        [
          'B',
          'すみません、できません。{駅|えき}の {前|まえ}の {銀行|ぎんこう}で {換|か}える ことが できます。',
          'Xin lỗi, không được ạ. Có thể đổi ở ngân hàng trước ga.',
        ],
        ['A', '{銀行|ぎんこう}は {何時|なんじ}までですか。', 'Ngân hàng mở đến mấy giờ ạ?'],
        [
          'B',
          '３{時|じ}までです。{行|い}く まえに、パスポートを わすれないで ください。',
          'Đến 3 giờ ạ. Trước khi đi xin đừng quên hộ chiếu.',
        ],
      ],
      questions: [
        {
          q: 'お金は どこで 換える ことが できますか。',
          options: ['ホテル', '駅の 前の 銀行', '空港'],
          answer: 1,
          explain: '駅の 前の 銀行で 換える ことが できます.',
        },
        {
          q: '銀行へ 行く まえに、なにを 忘れては いけませんか。',
          options: ['カード', 'パスポート', 'かさ'],
          answer: 1,
          explain: 'パスポートを わすれないで ください.',
        },
      ],
    },
    practice: [
      {
        q: '「行きます」の 辞書形は どれですか。',
        options: ['いく', 'いきる', 'いける'],
        answer: 0,
        explain: 'き → く: いく.',
      },
      {
        q: '「来ます」の 辞書形は どれですか。',
        options: ['きる', 'くる', 'こる'],
        answer: 1,
        explain: 'Bất quy tắc: くる.',
      },
      {
        q: 'わたしは ピアノを 弾く（　）が できます。',
        options: ['の', 'こと', 'もの'],
        answer: 1,
        explain: 'V る ことが できます.',
      },
      {
        q: '寝る（　）、歯を みがきます。',
        options: ['まえに', 'あとで', 'から'],
        answer: 0,
        explain: 'Trước khi: V る まえに.',
      },
      {
        q: '食事（　）まえに、手を 洗います。',
        options: ['に', 'の', 'を'],
        answer: 1,
        explain: 'Danh từ: N の まえに.',
      },
      {
        q: 'わたしの 趣味は 映画を（　）ことです。',
        options: ['見ます', '見る', '見て'],
        answer: 1,
        explain: 'Trước こと dùng thể từ điển.',
      },
    ],
    order: [
      { vi: 'Tôi có thể lái ô tô.', tokens: ['わたしは', '車を', '運転する', 'ことが できます。'] },
      { vi: 'Sở thích của tôi là hát.', tokens: ['わたしの 趣味は', '歌を', '歌う', 'ことです。'] },
      {
        vi: 'Trước khi đi Nhật, tôi đã học tiếng Nhật.',
        tokens: ['日本へ', '来る まえに、', '日本語を', '勉強しました。'],
      },
    ],
  },
  {
    n: 19,
    vocab: [
      ['登ります', 'のぼります', 'leo (núi)', 'v'],
      ['泊まります', 'とまります', 'trọ lại', 'v'],
      ['掃除します', 'そうじします', 'dọn dẹp', 'v'],
      ['洗濯します', 'せんたくします', 'giặt đồ', 'v'],
      ['練習します', 'れんしゅうします', 'luyện tập', 'v'],
      ['なります', '', 'trở thành', 'v'],
      ['眠い', 'ねむい', 'buồn ngủ', 'a'],
      ['強い', 'つよい', 'mạnh', 'a'],
      ['弱い', 'よわい', 'yếu', 'a'],
      ['調子が いい', 'ちょうしが いい', 'tình trạng tốt', 'exp'],
      ['着物', 'きもの', 'kimono', 'n'],
      ['相撲', 'すもう', 'sumo', 'n'],
      ['温泉', 'おんせん', 'suối nước nóng', 'n'],
      ['旅館', 'りょかん', 'nhà trọ kiểu Nhật', 'n'],
      ['納豆', 'なっとう', 'đậu tương lên men', 'n'],
      ['一度', 'いちど', 'một lần', 'n'],
      ['一度も', 'いちども', 'chưa lần nào', 'adv'],
      ['だんだん', '', 'dần dần', 'adv'],
      ['もうすぐ', '', 'sắp', 'adv'],
      ['実は', 'じつは', 'thật ra là', 'exp'],
    ],
    grammar: [
      {
        pattern: 'Thể た',
        meaning: 'Dạng quá khứ thông thường',
        explain: 'Chia giống thể て, chỉ đổi て → た, で → だ: かいて→かいた, のんで→のんだ, たべて→たべた.',
        examples: [['いきます→いった、およぎます→およいだ、します→した', 'đi, bơi, làm']],
      },
      {
        pattern: 'V た ことが あります',
        meaning: 'Đã từng làm V',
        explain:
          'Nói về trải nghiệm trong quá khứ. Chưa từng: V た ことが ありません. いちども ～ません: chưa lần nào.',
        examples: [
          ['{富士山|ふじさん}に {登|のぼ}った ことが あります。', 'Tôi đã từng leo núi Phú Sĩ.'],
          ['{着物|きもの}を {着|き}た ことが ありません。', 'Tôi chưa từng mặc kimono.'],
        ],
      },
      {
        pattern: 'V1 たり、V2 たり します',
        meaning: 'Lúc thì V1, lúc thì V2 / Nào là V1, nào là V2',
        explain: 'Liệt kê vài hành động tiêu biểu, không theo thứ tự.',
        examples: [
          ['{日曜日|にちようび}は そうじしたり、せんたくしたり します。', 'Chủ nhật tôi dọn dẹp, giặt giũ v.v.'],
          [
            '{京都|きょうと}で お{寺|てら}を {見|み}たり、{写真|しゃしん}を {撮|と}ったり しました。',
            'Ở Kyoto tôi đã ngắm chùa, chụp ảnh v.v.',
          ],
        ],
      },
      {
        pattern: 'い-adj く / な-adj・N に なります',
        meaning: 'Trở nên …',
        explain: 'Diễn tả sự thay đổi trạng thái.',
        examples: [
          ['だんだん {暑|あつ}く なりました。', 'Trời dần nóng lên.'],
          ['{日本語|にほんご}が じょうずに なりました。', 'Tiếng Nhật đã giỏi lên.'],
        ],
      },
    ],
    kaiwa: {
      title: 'Lần đầu thử natto',
      context: 'Ở nhà ăn công ty, anh Yamashita hỏi Minh đã từng ăn natto chưa.',
      lines: [
        ['やました', 'ミンさん、なっとうを {食|た}べた ことが ありますか。', 'Minh này, em đã ăn natto bao giờ chưa?'],
        ['ミン', 'いいえ、いちども ありません。におい が ちょっと…', 'Chưa lần nào ạ. Mùi thì hơi…'],
        [
          'やました',
          'からだに いいですよ。{一度|いちど} {食|た}べませんか。',
          'Tốt cho sức khỏe lắm đấy. Em ăn thử một lần không?',
        ],
        ['ミン', '…あれ？ わりと おいしいです。', '…Ơ? Cũng khá ngon ạ.'],
        [
          'やました',
          'よかった。ミンさんは {日本|にほん}で なにを しましたか。',
          'Tốt quá. Ở Nhật em đã làm những gì rồi?',
        ],
        [
          'ミン',
          'おんせんに {入|はい}ったり、すもうを {見|み}たり しました。',
          'Em đã tắm suối nước nóng, xem sumo v.v.',
        ],
        ['やました', '{富士山|ふじさん}に {登|のぼ}った ことは？', 'Còn leo núi Phú Sĩ thì sao?'],
        [
          'ミン',
          'まだです。でも、ことしの {夏|なつ}に {登|のぼ}りたいです。',
          'Chưa ạ. Nhưng mùa hè năm nay em muốn leo.',
        ],
      ],
    },
    listening: {
      title: 'Kỳ nghỉ ở suối nước nóng',
      lines: [
        ['A', '{休|やす}みに なにを しましたか。', 'Kỳ nghỉ bạn đã làm gì?'],
        [
          'B',
          '{家族|かぞく}と おんせんへ {行|い}きました。{旅館|りょかん}に {泊|と}まって、ゆっくり {休|やす}みました。',
          'Mình đi suối nước nóng với gia đình. Ở nhà trọ kiểu Nhật và nghỉ ngơi thong thả.',
        ],
        [
          'A',
          'いいですね。わたしは {旅館|りょかん}に {泊|と}まった ことが ありません。',
          'Hay nhỉ. Mình chưa từng ở nhà trọ kiểu Nhật.',
        ],
        [
          'B',
          'ぜひ {行|い}って ください。{料理|りょうり}も おいしかったですよ。',
          'Nhất định nên đi nhé. Đồ ăn cũng ngon lắm.',
        ],
      ],
      questions: [
        {
          q: 'Bさんは 休みに どこへ 行きましたか。',
          options: ['山', 'おんせん', '海'],
          answer: 1,
          explain: '家族と おんせんへ 行きました.',
        },
        {
          q: 'Aさんは 旅館に 泊まった ことが ありますか。',
          options: ['あります', 'ありません', 'わかりません'],
          answer: 1,
          explain: '泊まった ことが ありません.',
        },
      ],
    },
    practice: [
      {
        q: '「飲みます」の た形は どれですか。',
        options: ['のみた', 'のんだ', 'のった'],
        answer: 1,
        explain: 'のんで → のんだ.',
      },
      {
        q: '沖縄へ 行った（　）が あります。',
        options: ['の', 'こと', 'もの'],
        answer: 1,
        explain: 'V た ことが あります.',
      },
      {
        q: '週末は 本を 読んだり、映画を（　）します。',
        options: ['見たり', '見て', '見ます'],
        answer: 0,
        explain: 'Cặp ～たり、～たり します.',
      },
      { q: '寒く（　）ましたね。', options: ['なり', 'に なり', 'で なり'], answer: 0, explain: 'い-adj く なります.' },
      { q: '弟は 医者（　）なりました。', options: ['く', 'に', 'が'], answer: 1, explain: 'Danh từ + に なります.' },
      {
        q: '馬に 乗った ことが ありますか。 — いいえ、（　）ありません。',
        options: ['一度', '一度も', 'もう'],
        answer: 1,
        explain: 'Chưa lần nào: いちども + phủ định.',
      },
    ],
    order: [
      { vi: 'Tôi đã từng gặp người nổi tiếng.', tokens: ['有名な 人に', '会った ことが', 'あります。'] },
      {
        vi: 'Tối qua tôi xem TV, nghe nhạc v.v.',
        tokens: ['ゆうべは', 'テレビを 見たり、', '音楽を 聞いたり', 'しました。'],
      },
      { vi: 'Phòng đã sạch sẽ.', tokens: ['へやが', 'きれいに', 'なりました。'] },
    ],
  },
  {
    n: 20,
    vocab: [
      ['要ります', 'いります', 'cần', 'v'],
      ['調べます', 'しらべます', 'tìm hiểu, tra cứu', 'v'],
      ['直します', 'なおします', 'sửa', 'v'],
      ['修理します', 'しゅうりします', 'sửa chữa', 'v'],
      ['暇［な］', 'ひま［な］', 'rảnh', 'a'],
      ['僕', 'ぼく', 'tớ (nam, thân mật)', 'pron'],
      ['君', 'きみ', 'cậu (thân mật)', 'pron'],
      ['うん', '', 'ừ', 'exp'],
      ['ううん', '', 'không (thân mật)', 'exp'],
      ['言葉', 'ことば', 'từ ngữ', 'n'],
      ['値段', 'ねだん', 'giá cả', 'n'],
      ['ビザ', '', 'thị thực, visa', 'n'],
      ['始め', 'はじめ', 'lúc bắt đầu', 'n'],
      ['終わり', 'おわり', 'lúc kết thúc', 'n'],
      ['こっち', '', 'phía này (thân mật)', 'pron'],
      ['そっち', '', 'phía đó (thân mật)', 'pron'],
      ['みんなで', '', 'mọi người cùng', 'adv'],
      ['～けど', '', '～ nhưng (thân mật)', 'p'],
    ],
    grammar: [
      {
        pattern: 'Thể lịch sự và thể thông thường',
        meaning: '丁寧形・普通形',
        explain:
          'Thể lịch sự (です・ます) dùng với người lạ, cấp trên. Thể thông thường dùng với bạn bè, gia đình và trong văn viết (nhật ký, báo).',
        examples: [
          ['あした {東京|とうきょう}へ {行|い}きます。→ あした {東京|とうきょう}へ {行|い}く。', 'Mai tôi đi Tokyo.'],
          ['{毎日|まいにち} いそがしいです。→ {毎日|まいにち} いそがしい。', 'Ngày nào cũng bận.'],
        ],
      },
      {
        pattern: 'Thể thông thường của động từ',
        meaning: 'V る・V ない・V た・V なかった',
        explain: 'いく / いかない / いった / いかなかった. ある → ない (không có).',
        examples: [
          ['きのう {雨|あめ}が {降|ふ}った？ — ううん、{降|ふ}らなかった。', 'Hôm qua mưa à? — Không, không mưa.'],
        ],
      },
      {
        pattern: 'Thể thông thường của tính từ, danh từ',
        meaning: 'adj・N + だ',
        explain:
          'い-adj: あつい / あつくない / あつかった / あつくなかった.\nな-adj, N: ひまだ / ひまじゃない / ひまだった / ひまじゃなかった. Khi hỏi, thường bỏ だ: ひま？',
        examples: [
          ['きょうは ひま？ — うん、ひまだよ。', 'Hôm nay rảnh không? — Ừ, rảnh.'],
          ['その {映画|えいが}、おもしろかった？', 'Phim đó hay không?'],
        ],
      },
      {
        pattern: 'Đặc điểm hội thoại thân mật',
        meaning: 'Lược bỏ か, trợ từ',
        explain:
          'Câu hỏi bỏ か, lên giọng cuối câu. Hay bỏ trợ từ を, へ, が. Dùng ～けど thay cho が (nhưng). うん/ううん thay はい/いいえ.',
        examples: [
          ['ごはん {食|た}べる？', 'Ăn cơm không?'],
          ['{行|い}きたいけど、{時間|じかん}が ない。', 'Muốn đi nhưng không có thời gian.'],
        ],
      },
    ],
    kaiwa: {
      title: 'Đi xem phim không?',
      context: 'Minh và Kenta (bạn cùng phòng) nói chuyện thân mật tối thứ Sáu.',
      lines: [
        ['けんた', 'ミン、あした ひま？', 'Minh, mai rảnh không?'],
        ['ミン', 'うん、ひまだよ。どうして？', 'Ừ, rảnh. Sao thế?'],
        [
          'けんた',
          'あたらしい アニメの {映画|えいが}、いっしょに {見|み}に {行|い}かない？',
          'Đi xem phim hoạt hình mới với tớ không?',
        ],
        ['ミン', 'いいね。{行|い}く {行|い}く。チケット、もう {買|か}った？', 'Hay đấy. Đi chứ. Đã mua vé chưa?'],
        [
          'けんた',
          'ううん、まだ。ネットで {買|か}う けど、{何時|なんじ}が いい？',
          'Chưa. Tớ sẽ mua trên mạng, mấy giờ thì được?',
        ],
        [
          'ミン',
          '{午後|ごご}が いいな。{午前|ごぜん}は せんたくするから。',
          'Buổi chiều thì hơn. Vì buổi sáng tớ giặt đồ.',
        ],
        ['けんた', 'わかった。じゃ、３{時|じ}の チケットを {買|か}うね。', 'Hiểu rồi. Vậy tớ mua vé suất 3 giờ nhé.'],
        ['ミン', 'オッケー。たのしみ！', 'OK. Mong quá!'],
      ],
    },
    listening: {
      title: 'Tin nhắn của bạn',
      lines: [
        ['A', 'きのうの パーティー、{行|い}った？', 'Hôm qua cậu đi tiệc không?'],
        ['B', 'ううん、{行|い}かなかった。{仕事|しごと}が いそがしかったから。', 'Không, không đi. Vì bận việc.'],
        ['A', 'そう。たのしかったよ。りょうりも おいしかった。', 'Thế à. Vui lắm đấy. Đồ ăn cũng ngon nữa.'],
        ['B', 'いいなあ。{次|つぎ}は {行|い}きたい。', 'Thích nhỉ. Lần sau tớ muốn đi.'],
      ],
      questions: [
        {
          q: 'Bさんは パーティーに 行きましたか。',
          options: ['行きました', '行きませんでした', 'わかりません'],
          answer: 1,
          explain: 'ううん、行かなかった.',
        },
        {
          q: 'どうして 行きませんでしたか。',
          options: ['病気でしたから', '仕事が 忙しかったから', '時間を 忘れたから'],
          answer: 1,
          explain: '仕事が いそがしかったから.',
        },
      ],
    },
    practice: [
      {
        q: '「行きません」の 普通形は どれですか。',
        options: ['行かない', '行きない', '行かなかった'],
        answer: 0,
        explain: 'Phủ định hiện tại: 行かない.',
      },
      {
        q: '「暇でした」の 普通形は どれですか。',
        options: ['暇かった', '暇だった', '暇じゃなかった'],
        answer: 1,
        explain: 'な-adj quá khứ: ～だった.',
      },
      {
        q: '「ありません」の 普通形は どれですか。',
        options: ['あらない', 'ない', 'ありない'],
        answer: 1,
        explain: 'ある → ない.',
      },
      {
        q: 'Câu hỏi thân mật nào đúng?',
        options: ['コーヒー、飲む？', 'コーヒー、飲むか？', 'コーヒー、飲みますか？'],
        answer: 0,
        explain: 'Hội thoại thân mật bỏ か, lên giọng cuối.',
      },
      {
        q: '「おもしろかったです」の 普通形は どれですか。',
        options: ['おもしろかった', 'おもしろいだった', 'おもしろかっただ'],
        answer: 0,
        explain: 'い-adj quá khứ không cần だ.',
      },
      {
        q: 'A: あした 来る？ B: （　）、行くよ。',
        options: ['うん', 'ううん', 'いいえ'],
        answer: 0,
        explain: 'Đồng ý thân mật: うん.',
      },
    ],
    order: [
      { vi: 'Hôm qua tớ không đi học.', tokens: ['きのう', '学校へ', '行かなかった。'] },
      { vi: 'Muốn mua nhưng đắt quá.', tokens: ['買いたい', 'けど、', '高い。'] },
      { vi: 'Cuối tuần cậu làm gì?', tokens: ['週末', 'なに', 'する？'] },
    ],
  },
];
