import type { MinnaLesson } from './types';

export const lessons: MinnaLesson[] = [
  {
    n: 31,
    vocab: [
      ['続けます', 'つづけます', 'tiếp tục', 'v'],
      ['見つけます', 'みつけます', 'tìm thấy', 'v'],
      ['受けます', 'うけます', 'dự (thi)', 'v'],
      ['入学します', 'にゅうがくします', 'nhập học', 'v'],
      ['卒業します', 'そつぎょうします', 'tốt nghiệp', 'v'],
      ['出席します', 'しゅっせきします', 'tham dự', 'v'],
      ['休憩します', 'きゅうけいします', 'nghỉ giải lao', 'v'],
      ['貯金します', 'ちょきんします', 'tiết kiệm tiền', 'v'],
      ['連休', 'れんきゅう', 'kỳ nghỉ dài', 'n'],
      ['作文', 'さくぶん', 'bài văn', 'n'],
      ['試験', 'しけん', 'kỳ thi', 'n'],
      ['資格', 'しかく', 'chứng chỉ', 'n'],
      ['将来', 'しょうらい', 'tương lai', 'n'],
      ['目標', 'もくひょう', 'mục tiêu', 'n'],
      ['自分の', 'じぶんの', 'của bản thân', 'exp'],
      ['店', 'みせ', 'cửa hàng', 'n'],
      ['まだ', '', 'vẫn chưa', 'adv'],
      ['ずっと', '', 'suốt, mãi', 'adv'],
      ['来年', 'らいねん', 'năm sau', 'n'],
      ['今年', 'ことし', 'năm nay', 'n'],
    ],
    grammar: [
      {
        pattern: 'Thể ý chí（意向形）',
        meaning: 'Dạng "nào, thôi" — thân mật của ～ましょう',
        explain:
          'Nhóm I: đổi âm い trước ます thành お + う: かきます → かこう, のみます → のもう.\nNhóm II: bỏ ます thêm よう: たべます → たべよう.\nNhóm III: します → しよう, きます → こよう.\nDùng trong hội thoại thân mật thay cho ～ましょう / ～ましょうか.',
        examples: [
          ['ちょっと {休|やす}もう。', 'Nghỉ một chút đi.'],
          ['てつだおうか。', 'Để tớ giúp nhé?'],
        ],
      },
      {
        pattern: 'V（ý chí）と 思って います',
        meaning: 'Tôi đang định làm V',
        explain:
          'Diễn tả ý định đã có từ trước và vẫn đang tiếp tục. ～と 思います dùng cho ý định vừa nảy ra lúc nói. Với người thứ ba, dùng ～と 思って います.',
        examples: [
          ['{来年|らいねん} N3を {受|う}けようと {思|おも}って います。', 'Năm sau tôi định thi N3.'],
          ['{連休|れんきゅう}は {国|くに}へ {帰|かえ}ろうと {思|おも}って います。', 'Kỳ nghỉ dài tôi định về nước.'],
        ],
      },
      {
        pattern: 'V る・V ない つもりです',
        meaning: 'Có ý định (chắc chắn) làm / không làm V',
        explain: 'Ý định rõ ràng, chắc chắn hơn ～ようと 思って います.',
        examples: [
          [
            '{大学|だいがく}を {卒業|そつぎょう}したら、{日本|にほん}で {働|はたら}く つもりです。',
            'Tốt nghiệp đại học xong tôi định làm việc ở Nhật.',
          ],
          ['もう たばこは {吸|す}わない つもりです。', 'Tôi quyết không hút thuốc nữa.'],
        ],
      },
      {
        pattern: 'V る・N の 予定です',
        meaning: 'Theo kế hoạch / dự kiến sẽ …',
        explain: 'Lịch trình đã được quyết định, thường không phụ thuộc ý muốn cá nhân.',
        examples: [
          ['{会議|かいぎ}は ３{時|じ}に {終|お}わる {予定|よてい}です。', 'Cuộc họp dự kiến kết thúc lúc 3 giờ.'],
          [
            '{来週|らいしゅう}は {大阪|おおさか}へ {出張|しゅっちょう}の {予定|よてい}です。',
            'Tuần sau tôi có lịch đi công tác Osaka.',
          ],
        ],
      },
      {
        pattern: 'まだ V て いません',
        meaning: 'Vẫn chưa làm V',
        explain: 'Việc chưa xảy ra nhưng định làm. Khác V ませんでした (đã không làm).',
        examples: [['レポートは まだ {書|か}いて いません。', 'Báo cáo thì tôi vẫn chưa viết.']],
      },
    ],
    kaiwa: {
      title: 'Mục tiêu năm mới',
      context: 'Ngày cuối năm, Minh và Kenta ngồi nói chuyện về kế hoạch cho năm tới.',
      lines: [
        [
          'けんた',
          'もうすぐ {来年|らいねん}だね。ミンは なにか {目標|もくひょう}、ある？',
          'Sắp sang năm mới rồi nhỉ. Minh có mục tiêu gì không?',
        ],
        [
          'ミン',
          'うん。７{月|がつ}に N3を {受|う}けようと {思|おも}って いるんだ。',
          'Có. Tớ định thi N3 vào tháng 7.',
        ],
        ['けんた', 'へえ、もう {申|もう}し{込|こ}んだ？', 'Ồ, đăng ký chưa?'],
        [
          'ミン',
          'まだ {申|もう}し{込|こ}んで いないけど、{来月|らいげつ} {申|もう}し{込|こ}む つもり。',
          'Chưa, nhưng tớ định tháng sau sẽ đăng ký.',
        ],
        [
          'けんた',
          'がんばって。ぼくは {貯金|ちょきん}しようと {思|おも}って いるんだ。',
          'Cố lên. Tớ thì định tiết kiệm tiền.',
        ],
        ['ミン', 'なにか {買|か}うの？', 'Cậu định mua gì à?'],
        [
          'けんた',
          'ううん。{将来|しょうらい}、{自分|じぶん}の カフェを {開|ひら}く つもりなんだ。',
          'Không. Sau này tớ định mở quán cà phê của riêng mình.',
        ],
        ['ミン', 'すごい！ {開|ひら}いたら、{毎日|まいにち} {行|い}くよ。', 'Tuyệt quá! Mở rồi ngày nào tớ cũng đến.'],
      ],
    },
    listening: {
      title: 'Lịch của trưởng phòng',
      lines: [
        [
          'A',
          '{部長|ぶちょう}は あした {会社|かいしゃ}に {来|き}ますか。',
          'Ngày mai trưởng phòng có đến công ty không?',
        ],
        [
          'B',
          'あしたは {大阪|おおさか}へ {出張|しゅっちょう}の {予定|よてい}です。',
          'Ngày mai trưởng phòng có lịch đi công tác Osaka.',
        ],
        ['A', '{何時|なんじ}ごろ {帰|かえ}る {予定|よてい}ですか。', 'Dự kiến khoảng mấy giờ về?'],
        [
          'B',
          '{夜|よる} ８{時|じ}ごろ {東京|とうきょう}に {着|つ}く {予定|よてい}です。',
          'Dự kiến khoảng 8 giờ tối đến Tokyo.',
        ],
      ],
      questions: [
        {
          q: '部長は あした どこへ 行きますか。',
          options: ['東京', '大阪', '京都'],
          answer: 1,
          explain: '大阪へ 出張の 予定です.',
        },
        {
          q: '部長は 何時ごろ 東京に 着きますか。',
          options: ['朝 8時', '夜 8時', '夜 10時'],
          answer: 1,
          explain: '夜 ８時ごろ 東京に 着く 予定です.',
        },
      ],
    },
    practice: [
      {
        q: '「飲みます」の 意向形は どれですか。',
        options: ['のもう', 'のみよう', 'のまう'],
        answer: 0,
        explain: 'み → も + う: のもう.',
      },
      {
        q: '「寝ます」の 意向形は どれですか。',
        options: ['ねよう', 'ねろう', 'ねおう'],
        answer: 0,
        explain: 'Nhóm II: bỏ ます thêm よう.',
      },
      {
        q: '夏休みに 運転免許を 取ろうと（　）。',
        options: ['思って います', '思います か', 'つもりです'],
        answer: 0,
        explain: 'Ý định có từ trước: ～ようと 思って います.',
      },
      {
        q: '結婚しても、仕事を 続ける（　）です。',
        options: ['よう', 'つもり', '予定の'],
        answer: 1,
        explain: 'Ý định chắc chắn: V る つもりです.',
      },
      {
        q: '飛行機は 10時に 着く（　）です。',
        options: ['つもり', '予定', 'よう'],
        answer: 1,
        explain: 'Lịch trình đã định: 予定です.',
      },
      {
        q: 'A: 宿題は もう しましたか。 B: いいえ、まだ（　）。',
        options: ['しません', 'しませんでした', 'して いません'],
        answer: 2,
        explain: 'Vẫn chưa làm: まだ ～て いません.',
      },
    ],
    order: [
      { vi: 'Tôi định học tiếp lên cao học.', tokens: ['大学院に', '進もうと', '思って います。'] },
      { vi: 'Từ năm sau tôi định dậy sớm.', tokens: ['来年から', '早く', '起きる', 'つもりです。'] },
      { vi: 'Lễ tốt nghiệp dự kiến vào tháng 3.', tokens: ['卒業式は', '3月の', '予定です。'] },
    ],
  },
  {
    n: 32,
    vocab: [
      ['運動します', 'うんどうします', 'vận động, tập thể dục', 'v'],
      ['無理を します', 'むりを します', 'làm quá sức', 'v'],
      ['気を つけます', 'きを つけます', 'cẩn thận', 'v'],
      ['晴れます', 'はれます', 'trời nắng', 'v'],
      ['曇ります', 'くもります', 'trời nhiều mây', 'v'],
      ['止みます', 'やみます', '(mưa) tạnh', 'v'],
      ['冷やします', 'ひやします', 'làm lạnh', 'v'],
      ['続きます', 'つづきます', 'tiếp diễn', 'v'],
      ['十分［な］', 'じゅうぶん［な］', 'đầy đủ', 'a'],
      ['おかしい', '', 'lạ, bất thường', 'a'],
      ['うるさい', '', 'ồn ào', 'a'],
      ['空', 'そら', 'bầu trời', 'n'],
      ['太陽', 'たいよう', 'mặt trời', 'n'],
      ['風', 'かぜ', 'gió', 'n'],
      ['南', 'みなみ', 'phía nam', 'n'],
      ['北', 'きた', 'phía bắc', 'n'],
      ['山登り', 'やまのぼり', 'leo núi', 'n'],
      ['地図', 'ちず', 'bản đồ', 'n'],
      ['水', 'みず', 'nước', 'n'],
      ['もしかしたら', '', 'biết đâu, có khi', 'adv'],
      ['それは いけませんね', '', 'thế thì không ổn rồi', 'exp'],
    ],
    grammar: [
      {
        pattern: 'V た ほうが いいです',
        meaning: 'Nên làm V',
        explain: 'Đưa ra lời khuyên. Dùng thể た dù nói về tương lai. Với người trên nên tránh dùng trực tiếp.',
        examples: [
          [
            '{熱|ねつ}が ありますから、{病院|びょういん}へ {行|い}った ほうが いいですよ。',
            'Bạn bị sốt nên đi bệnh viện thì hơn.',
          ],
          [
            '{山|やま}は {寒|さむ}いですから、コートを {持|も}って {行|い}った ほうが いいです。',
            'Trên núi lạnh nên mang áo khoác đi thì hơn.',
          ],
        ],
      },
      {
        pattern: 'V ない ほうが いいです',
        meaning: 'Không nên làm V',
        explain: 'Lời khuyên phủ định. Dùng thể ない.',
        examples: [['{無理|むり}を しない ほうが いいですよ。', 'Đừng làm quá sức thì hơn.']],
      },
      {
        pattern: 'Thể thông thường + でしょう',
        meaning: 'Có lẽ … (dự đoán)',
        explain:
          'Dự đoán của người nói, hay dùng trong dự báo thời tiết. Danh từ, な-adj không có だ: あめでしょう. Hay đi với たぶん, きっと.',
        examples: [
          ['あしたは {北|きた}の {風|かぜ}が {強|つよ}いでしょう。', 'Ngày mai có lẽ gió bắc thổi mạnh.'],
          ['{田中|たなか}さんは たぶん {来|こ}ないでしょう。', 'Chị Tanaka có lẽ sẽ không đến.'],
        ],
      },
      {
        pattern: 'Thể thông thường + かも しれません',
        meaning: 'Có thể là … (không chắc)',
        explain: 'Khả năng xảy ra thấp hơn でしょう. Danh từ, な-adj không có だ. Hay đi với もしかしたら.',
        examples: [
          ['{午後|ごご}から {雨|あめ}が {降|ふ}るかも しれません。', 'Từ chiều có thể sẽ mưa.'],
          ['もしかしたら、{道|みち}を {間違|まちが}えたかも しれません。', 'Biết đâu tôi đã đi nhầm đường rồi.'],
        ],
      },
    ],
    kaiwa: {
      title: 'Kế hoạch leo núi',
      context: 'Minh định leo núi một mình vào Chủ nhật. Anh Yamashita, người hay đi leo núi, cho lời khuyên.',
      lines: [
        [
          'ミン',
          '{日曜日|にちようび}、ひとりで たかお{山|さん}に {登|のぼ}ろうと {思|おも}って いるんです。',
          'Chủ nhật em định leo núi Takao một mình.',
        ],
        [
          'やました',
          'いいですね。でも、{天気予報|てんきよほう}を {見|み}ましたか。{午後|ごご}から {雨|あめ}が {降|ふ}るかも しれませんよ。',
          'Hay đấy. Nhưng em xem dự báo thời tiết chưa? Từ chiều có thể mưa đấy.',
        ],
        [
          'ミン',
          'そうなんですか。じゃ、{朝|あさ} {早|はや}く {出|で}た ほうが いいですね。',
          'Vậy ạ. Vậy em nên xuất phát sớm nhỉ.',
        ],
        [
          'やました',
          'ええ。それから、{水|みず}を {十分|じゅうぶん} {持|も}って {行|い}った ほうが いいですよ。',
          'Ừ. Thêm nữa, nên mang đủ nước.',
        ],
        [
          'ミン',
          'はい。くつは この スニーカーで だいじょうぶでしょうか。',
          'Vâng. Giày thì đôi giày thể thao này được không ạ?',
        ],
        [
          'やました',
          'たかお{山|さん}なら たぶん だいじょうぶでしょう。でも、{雨|あめ}の {日|ひ}は {無理|むり}を しない ほうが いいです。',
          'Núi Takao thì chắc là ổn. Nhưng ngày mưa thì đừng cố quá.',
        ],
        ['ミン', 'わかりました。{気|き}を つけます。', 'Em hiểu rồi. Em sẽ cẩn thận.'],
      ],
    },
    listening: {
      title: 'Dự báo thời tiết',
      lines: [
        [
          'A',
          'あしたの {天気|てんき}です。{東京|とうきょう}は {朝|あさ}は {晴|は}れるでしょう。',
          'Thời tiết ngày mai. Tokyo buổi sáng có lẽ trời nắng.',
        ],
        [
          'A',
          'でも、{午後|ごご}から くもって、{夜|よる}は {雨|あめ}が {降|ふ}るかも しれません。',
          'Nhưng từ chiều trời nhiều mây, buổi tối có thể có mưa.',
        ],
        [
          'A',
          '{出|で}かける {方|かた}は かさを {持|も}って {行|い}った ほうが いいでしょう。',
          'Những ai ra ngoài nên mang theo ô.',
        ],
      ],
      questions: [
        {
          q: 'あしたの 朝の 天気は どうですか。',
          options: ['雨', '晴れ', 'くもり'],
          answer: 1,
          explain: '朝は 晴れるでしょう.',
        },
        {
          q: '出かける 人は なにを 持って 行った ほうが いいですか。',
          options: ['コート', 'かさ', '水'],
          answer: 1,
          explain: 'かさを 持って 行った ほうが いいでしょう.',
        },
      ],
    },
    practice: [
      {
        q: '疲れて いますから、早く（　）ほうが いいですよ。',
        options: ['寝る', '寝た', '寝て'],
        answer: 1,
        explain: 'Lời khuyên: V た ほうが いい.',
      },
      {
        q: 'お酒を 飲んだら、運転し（　）ほうが いいです。',
        options: ['ない', 'なかった', 'なくて'],
        answer: 0,
        explain: 'Không nên: V ない ほうが いい.',
      },
      {
        q: 'あしたは 雪（　）。',
        options: ['でしょう', 'だでしょう', 'のでしょう'],
        answer: 0,
        explain: 'Danh từ + でしょう (không có だ).',
      },
      {
        q: '会議に 遅れる（　）しれません。',
        options: ['かも', 'でも', 'から'],
        answer: 0,
        explain: '～かも しれません.',
      },
      {
        q: '田中さんは 今 忙しい（　）。（có lẽ, khá chắc）',
        options: ['でしょう', 'かもしれませんでした', 'ほうがいいです'],
        answer: 0,
        explain: 'Dự đoán khá chắc: でしょう.',
      },
      {
        q: '（　）、あの 人は 先生かも しれません。',
        options: ['きっと', 'もしかしたら', 'ぜひ'],
        answer: 1,
        explain: 'もしかしたら đi với かも しれません.',
      },
    ],
    order: [
      { vi: 'Bạn nên nghỉ ngơi thì hơn.', tokens: ['ゆっくり', '休んだ', 'ほうが', 'いいですよ。'] },
      { vi: 'Ngày mai có thể sẽ có tuyết.', tokens: ['あしたは', '雪が', '降るかも', 'しれません。'] },
      { vi: 'Có lẽ anh ấy đã về nhà rồi.', tokens: ['彼は', 'もう', 'うちへ 帰ったでしょう。'] },
    ],
  },
  {
    n: 33,
    vocab: [
      ['逃げます', 'にげます', 'chạy trốn', 'v'],
      ['騒ぎます', 'さわぎます', 'làm ồn', 'v'],
      ['あきらめます', '', 'từ bỏ', 'v'],
      ['投げます', 'なげます', 'ném', 'v'],
      ['守ります', 'まもります', 'giữ, bảo vệ', 'v'],
      ['伝えます', 'つたえます', 'truyền đạt, nhắn', 'v'],
      ['注意します', 'ちゅういします', 'chú ý, nhắc nhở', 'v'],
      ['使用中', 'しようちゅう', 'đang sử dụng', 'n'],
      ['禁煙', 'きんえん', 'cấm hút thuốc', 'n'],
      ['立入禁止', 'たちいりきんし', 'cấm vào', 'n'],
      ['非常口', 'ひじょうぐち', 'lối thoát hiểm', 'n'],
      ['無料', 'むりょう', 'miễn phí', 'n'],
      ['割引', 'わりびき', 'giảm giá', 'n'],
      ['意味', 'いみ', 'ý nghĩa', 'n'],
      ['記号', 'きごう', 'ký hiệu', 'n'],
      ['ルール', '', 'luật', 'n'],
      ['ボール', '', 'quả bóng', 'n'],
      ['伝言', 'でんごん', 'lời nhắn', 'n'],
      ['急に', 'きゅうに', 'đột ngột', 'adv'],
      ['あとで', '', 'sau đó, lát nữa', 'adv'],
    ],
    grammar: [
      {
        pattern: 'Thể mệnh lệnh（命令形）',
        meaning: 'Hãy làm V! (ra lệnh mạnh)',
        explain:
          'Nhóm I: đổi âm い trước ます thành え: いきます → いけ, まもります → まもれ.\nNhóm II: bỏ ます thêm ろ: たべます → たべろ.\nNhóm III: します → しろ, きます → こい.\nNgười dùng: nam giới với người dưới, khi cổ vũ thể thao (がんばれ！), khẩn cấp (にげろ！), biển báo giao thông (とまれ).',
        examples: [
          ['がんばれ！ あきらめるな！', 'Cố lên! Đừng bỏ cuộc!'],
          ['はやく {逃|に}げろ！', 'Chạy mau lên!'],
        ],
      },
      {
        pattern: 'Thể cấm chỉ（禁止形）',
        meaning: 'Không được làm V!',
        explain: 'Thể từ điển + な: いくな, たべるな, するな. Dùng trong cùng hoàn cảnh với thể mệnh lệnh.',
        examples: [['ここで {騒|さわ}ぐな。', 'Không được làm ồn ở đây.']],
      },
      {
        pattern: 'X は Y と 読みます／X は Y という 意味です',
        meaning: 'X đọc là Y / X có nghĩa là Y',
        explain: 'Hỏi cách đọc: どう 読みますか. Hỏi nghĩa: どういう 意味ですか.',
        examples: [
          ['この {漢字|かんじ}は「きんえん」と {読|よ}みます。', 'Chữ Hán này đọc là "kin\'en".'],
          [
            '「{禁煙|きんえん}」は たばこを {吸|す}っては いけないという {意味|いみ}です。',
            '"Kin\'en" có nghĩa là không được hút thuốc.',
          ],
        ],
      },
      {
        pattern: '「câu」/ thể thông thường + と 言って いました',
        meaning: '(Ai đó) đã nói là …',
        explain: 'Truyền đạt lại lời của người thứ ba.',
        examples: [
          ['{田中|たなか}さんは あした {休|やす}むと {言|い}って いました。', 'Chị Tanaka nói là mai sẽ nghỉ.'],
        ],
      },
      {
        pattern: 'Thể thông thường + と 伝えて いただけませんか',
        meaning: 'Nhắn giúp tôi là … được không?',
        explain: 'Nhờ truyền đạt lời nhắn một cách lịch sự.',
        examples: [
          [
            '{会議|かいぎ}は ３{時|じ}からだと {伝|つた}えて いただけませんか。',
            'Anh nhắn giúp tôi là cuộc họp bắt đầu từ 3 giờ được không?',
          ],
        ],
      },
    ],
    kaiwa: {
      title: 'Trận bóng của công ty',
      context: 'Minh đi xem đội bóng công ty thi đấu. Đội đang thua 0–1. Sau trận, chị Tanaka gọi điện.',
      lines: [
        ['やました', '{山下|やました}チーム、がんばれ！ まけるな！', 'Đội ơi, cố lên! Đừng thua!'],
        ['ミン', 'ケンタさん、{走|はし}れ！ シュートしろ！', 'Kenta ơi, chạy đi! Sút đi!'],
        ['やました', 'やった！ １{対|たい}１だ！', 'Được rồi! 1–1 rồi!'],
        [
          'ミン',
          '（{試合|しあい}の あとで、{電話|でんわ}）はい、ミンです。',
          '(Sau trận đấu, điện thoại) Vâng, Minh nghe ạ.',
        ],
        [
          'たなか',
          'ミンさん、すみません。{山下|やました}さんは そこに いますか。',
          'Minh à, xin lỗi. Anh Yamashita có ở đó không?',
        ],
        ['ミン', 'いま シャワーを {浴|あ}びて います。', 'Anh ấy đang tắm ạ.'],
        [
          'たなか',
          'じゃ、あしたの {会議|かいぎ}は １０{時|じ}からに なったと {伝|つた}えて いただけませんか。',
          'Vậy em nhắn giúp chị là cuộc họp ngày mai đổi sang từ 10 giờ nhé.',
        ],
        [
          'ミン',
          'わかりました。あしたの {会議|かいぎ}は １０{時|じ}からですね。{伝|つた}えて おきます。',
          'Em hiểu rồi. Họp mai từ 10 giờ nhỉ. Em sẽ nhắn lại.',
        ],
      ],
    },
    listening: {
      title: 'Biển báo trong tòa nhà',
      lines: [
        ['A', 'すみません、この {字|じ}は なんと {読|よ}むんですか。', 'Xin lỗi, chữ này đọc là gì vậy?'],
        ['B', '「たちいりきんし」と {読|よ}みます。', 'Đọc là "tachiiri kinshi".'],
        ['A', 'どういう {意味|いみ}ですか。', 'Nghĩa là gì ạ?'],
        ['B', '{入|はい}っては いけないという {意味|いみ}です。', 'Nghĩa là không được vào.'],
      ],
      questions: [
        {
          q: '「立入禁止」は どう 読みますか。',
          options: ['たちいりきんし', 'たていれきんし', 'りつにゅうきんし'],
          answer: 0,
          explain: '「たちいりきんし」と 読みます.',
        },
        {
          q: '「立入禁止」は どういう 意味ですか。',
          options: ['入っては いけない', 'たばこを 吸っては いけない', '走っては いけない'],
          answer: 0,
          explain: '入っては いけないという 意味です.',
        },
      ],
    },
    practice: [
      {
        q: '「急ぎます」の 命令形は どれですか。',
        options: ['いそげ', 'いそぎろ', 'いそごう'],
        answer: 0,
        explain: 'ぎ → げ: いそげ.',
      },
      {
        q: '「起きます」の 命令形は どれですか。',
        options: ['おけ', 'おきろ', 'おきよ'],
        answer: 1,
        explain: 'Nhóm II: bỏ ます thêm ろ.',
      },
      {
        q: '「来ます」の 命令形は どれですか。',
        options: ['きろ', 'こい', 'くれ'],
        answer: 1,
        explain: 'Bất quy tắc: こい.',
      },
      {
        q: 'ここに 車を 止める（　）。（cấm）',
        options: ['な', 'ろ', 'よ'],
        answer: 0,
        explain: 'Thể cấm chỉ: V る + な.',
      },
      {
        q: '「非常口」は 逃げる ための 出口（　）意味です。',
        options: ['と', 'という', 'の'],
        answer: 1,
        explain: '～という 意味です.',
      },
      {
        q: '山下さんに あとで 電話すると（　）いただけませんか。',
        options: ['伝えて', '伝えた', '伝える'],
        answer: 0,
        explain: '～と 伝えて いただけませんか.',
      },
    ],
    order: [
      { vi: 'Chữ Hán này đọc như thế nào?', tokens: ['この 漢字は', 'どう', '読みますか。'] },
      { vi: 'Chị Tanaka nói là sẽ đến muộn.', tokens: ['田中さんは', '遅れると', '言って いました。'] },
      { vi: 'Ký hiệu này có nghĩa là gì?', tokens: ['この 記号は', 'どういう', '意味ですか。'] },
    ],
  },
  {
    n: 34,
    vocab: [
      ['巻きます', 'まきます', 'cuộn', 'v'],
      ['包みます', 'つつみます', 'gói', 'v'],
      ['混ぜます', 'まぜます', 'trộn', 'v'],
      ['揚げます', 'あげます', 'chiên ngập dầu', 'v'],
      ['焼きます', 'やきます', 'nướng', 'v'],
      ['ゆでます', '', 'luộc', 'v'],
      ['かけます', '', 'rưới, chan', 'v'],
      ['付けます', 'つけます', 'chấm, gắn', 'v'],
      ['測ります', 'はかります', 'đo', 'v'],
      ['確かめます', 'たしかめます', 'kiểm tra lại', 'v'],
      ['材料', 'ざいりょう', 'nguyên liệu', 'n'],
      ['皮', 'かわ', 'vỏ, bánh tráng', 'n'],
      ['油', 'あぶら', 'dầu ăn', 'n'],
      ['しょうゆ', '', 'xì dầu', 'n'],
      ['砂糖', 'さとう', 'đường', 'n'],
      ['塩', 'しお', 'muối', 'n'],
      ['作り方', 'つくりかた', 'cách làm', 'n'],
      ['説明書', 'せつめいしょ', 'sách hướng dẫn', 'n'],
      ['図', 'ず', 'hình vẽ', 'n'],
      ['線', 'せん', 'đường kẻ', 'n'],
      ['同じように', 'おなじように', 'giống như vậy', 'adv'],
    ],
    grammar: [
      {
        pattern: 'V る・V た・N の + とおりに、V',
        meaning: 'Làm V theo đúng như …',
        explain:
          'V た とおりに: làm theo cái đã thấy, đã nghe. V る とおりに: làm theo cái sắp được làm mẫu. N の とおりに: theo đúng N (hình, hướng dẫn).',
        examples: [
          ['わたしが する とおりに、{巻|ま}いて ください。', 'Hãy cuộn theo đúng như tôi làm.'],
          ['{説明書|せつめいしょ}の とおりに {組|く}み{立|た}てました。', 'Tôi đã lắp ráp theo đúng sách hướng dẫn.'],
        ],
      },
      {
        pattern: 'V た・N の + あとで、V',
        meaning: 'Sau khi …',
        explain: 'Nhấn mạnh thứ tự trước sau. Khác V て から, あとで có thể có khoảng cách thời gian dài hơn.',
        examples: [
          [
            '{材料|ざいりょう}を {混|ま}ぜた あとで、{皮|かわ}で {包|つつ}みます。',
            'Sau khi trộn nguyên liệu thì gói bằng bánh tráng.',
          ],
          ['{食事|しょくじ}の あとで、お{茶|ちゃ}を {飲|の}みましょう。', 'Sau bữa ăn mình uống trà nhé.'],
        ],
      },
      {
        pattern: 'V1 て／V1 ないで V2',
        meaning: 'Làm V2 trong trạng thái (có/không) V1',
        explain:
          'V1 chỉ cách thức, trạng thái đi kèm V2: しょうゆを つけて たべます (chấm xì dầu rồi ăn), しょうゆを つけないで たべます (ăn không chấm xì dầu).',
        examples: [
          ['かさを {持|も}って {出|で}かけます。', 'Tôi mang theo ô rồi ra ngoài.'],
          ['{砂糖|さとう}を {入|い}れないで コーヒーを {飲|の}みます。', 'Tôi uống cà phê không đường.'],
        ],
      },
      {
        pattern: 'V1 ないで、V2',
        meaning: 'Thay vì V1 thì V2',
        explain: 'Chọn làm V2 thay cho V1.',
        examples: [
          [
            '{日曜日|にちようび}は どこも {行|い}かないで、うちで {休|やす}みました。',
            'Chủ nhật tôi không đi đâu mà nghỉ ở nhà.',
          ],
        ],
      },
    ],
    kaiwa: {
      title: 'Làm nem rán',
      context: 'Lan dạy chị Tanaka và Minh làm nem rán Việt Nam ở nhà Lan.',
      lines: [
        [
          'ラン',
          'では、{始|はじ}めましょう。まず、{材料|ざいりょう}を ぜんぶ {混|ま}ぜて ください。',
          'Nào, bắt đầu thôi. Đầu tiên, hãy trộn hết nguyên liệu.',
        ],
        ['たなか', 'はい、{混|ま}ぜました。つぎは？', 'Rồi, trộn xong rồi. Tiếp theo?'],
        [
          'ラン',
          '{混|ま}ぜた あとで、この {皮|かわ}で {包|つつ}みます。わたしが {巻|ま}く とおりに、{巻|ま}いて ください。',
          'Trộn xong thì gói bằng bánh tráng này. Hãy cuộn theo đúng như tôi cuộn nhé.',
        ],
        ['たなか', 'こうですか。むずかしいですね。', 'Thế này à? Khó nhỉ.'],
        [
          'ラン',
          'もう すこし きつく {巻|ま}いて ください。そう、じょうずです。',
          'Chị cuộn chặt thêm một chút. Đúng rồi, giỏi lắm.',
        ],
        [
          'ミン',
          'ランさん、{揚|あ}げる まえに {油|あぶら}の {温度|おんど}を {測|はか}りますか。',
          'Lan ơi, trước khi rán có đo nhiệt độ dầu không?',
        ],
        [
          'ラン',
          '{測|はか}らないで、はしを {入|い}れて {確|たし}かめます。あわが {出|で}たら だいじょうぶです。',
          'Không đo, mình nhúng đũa vào để kiểm tra. Có bọt nổi lên là được.',
        ],
        ['たなか', 'いい におい！ たれを {付|つ}けて {食|た}べるんですか。', 'Thơm quá! Chấm nước chấm rồi ăn à?'],
      ],
    },
    listening: {
      title: 'Hướng dẫn lắp kệ',
      lines: [
        [
          'A',
          'この たなは {説明書|せつめいしょ}の とおりに {組|く}み{立|た}てて ください。',
          'Kệ này hãy lắp theo đúng sách hướng dẫn.',
        ],
        ['B', 'ねじは いつ {入|い}れますか。', 'Khi nào thì bắt vít ạ?'],
        ['A', 'いたを ぜんぶ {並|なら}べた あとで、{入|い}れます。', 'Sau khi xếp hết các tấm ván thì bắt vít.'],
        [
          'B',
          'わかりました。どうぐを {使|つか}わないで できますか。',
          'Tôi hiểu rồi. Không dùng dụng cụ có làm được không?',
        ],
        ['A', 'いいえ、ドライバーを {使|つか}って ください。', 'Không, hãy dùng tua vít.'],
      ],
      questions: [
        {
          q: 'ねじは いつ 入れますか。',
          options: ['いちばん 最初に', '板を 並べた あとで', '説明書を 読む まえに'],
          answer: 1,
          explain: '板を ぜんぶ 並べた あとで 入れます.',
        },
        {
          q: 'どうぐは 使いますか。',
          options: ['使いません', 'ドライバーを 使います', 'はさみを 使います'],
          answer: 1,
          explain: 'ドライバーを 使って ください.',
        },
      ],
    },
    practice: [
      {
        q: '先生が 言った（　）、書いて ください。',
        options: ['とおりに', 'あとで', 'まえに'],
        answer: 0,
        explain: 'Theo đúng như: V た とおりに.',
      },
      {
        q: 'この 図（　）とおりに 作って ください。',
        options: ['が', 'の', 'を'],
        answer: 1,
        explain: 'N の とおりに.',
      },
      {
        q: '仕事が 終わった（　）、飲みに 行きませんか。',
        options: ['あとで', 'とおりに', 'ないで'],
        answer: 0,
        explain: 'Sau khi: V た あとで.',
      },
      {
        q: '「ăn mà không chấm xì dầu」は どれですか。',
        options: ['しょうゆを つけて 食べます', 'しょうゆを つけないで 食べます', 'しょうゆを つけなくて 食べます'],
        answer: 1,
        explain: 'Trạng thái không làm V1: V ないで V2.',
      },
      {
        q: 'バスに 乗らないで、駅まで（　）。',
        options: ['歩きました', '歩かないで', '歩いた あとで'],
        answer: 0,
        explain: 'Thay vì đi xe buýt thì đi bộ: V ないで、V2.',
      },
      { q: '会議（　）あとで、資料を 片づけます。', options: ['が', 'の', 'に'], answer: 1, explain: 'N の あとで.' },
    ],
    order: [
      { vi: 'Hãy viết theo đúng như hình mẫu.', tokens: ['見本の', 'とおりに', '書いて ください。'] },
      { vi: 'Sau khi tắm xong tôi uống bia.', tokens: ['シャワーを', '浴びた あとで、', 'ビールを', '飲みます。'] },
      { vi: 'Tôi đã ngủ mà không tắt điện.', tokens: ['電気を', '消さないで', '寝て しまいました。'] },
    ],
  },
  {
    n: 35,
    vocab: [
      ['咲きます', 'さきます', '(hoa) nở', 'v'],
      ['変わります', 'かわります', 'thay đổi', 'v'],
      ['困ります', 'こまります', 'khó khăn, bối rối', 'v'],
      ['治ります', 'なおります', 'khỏi (bệnh)', 'v'],
      ['直ります', 'なおります', 'được sửa', 'v'],
      ['上がります', 'あがります', 'tăng lên', 'v'],
      ['下がります', 'さがります', 'giảm xuống', 'v'],
      ['中古', 'ちゅうこ', 'đồ cũ', 'n'],
      ['新品', 'しんぴん', 'đồ mới', 'n'],
      ['値段', 'ねだん', 'giá', 'n'],
      ['品物', 'しなもの', 'hàng hóa', 'n'],
      ['サイズ', '', 'cỡ', 'n'],
      ['保証', 'ほしょう', 'bảo hành', 'n'],
      ['ブレーキ', '', 'phanh', 'n'],
      ['タイヤ', '', 'lốp xe', 'n'],
      ['向こう', 'むこう', 'phía bên kia', 'n'],
      ['島', 'しま', 'hòn đảo', 'n'],
      ['以上', 'いじょう', 'trên, nhiều hơn', 'n'],
      ['以下', 'いか', 'dưới, ít hơn', 'n'],
      ['それなら', '', 'nếu vậy thì', 'exp'],
    ],
    grammar: [
      {
        pattern: 'Thể điều kiện ば（条件形）',
        meaning: 'Nếu …',
        explain:
          'Động từ nhóm I: đổi âm い thành え + ば: いきます → いけば. Nhóm II: たべれば. Nhóm III: すれば, くれば. Phủ định: ない → なければ.\nい-adj: い → ければ (やすければ, いい → よければ). な-adj, N: なら (しずかなら, あめなら).\nVế sau thường không dùng ý chí khi vế trước là động thái của người nói.',
        examples: [
          ['ボタンを {押|お}せば、{窓|まど}が {開|あ}きます。', 'Nếu ấn nút thì cửa sổ mở.'],
          ['{安|やす}ければ、{買|か}います。', 'Nếu rẻ thì tôi mua.'],
        ],
      },
      {
        pattern: 'N なら、～',
        meaning: 'Nếu là N thì …',
        explain: 'Tiếp nhận chủ đề người kia nói rồi đưa thông tin hoặc lời khuyên.',
        examples: [
          [
            'A: {自転車|じてんしゃ}を {買|か}いたいんですが。 B: {自転車|じてんしゃ}なら、{駅|えき}の {前|まえ}の {店|みせ}が {安|やす}いですよ。',
            'A: Tôi muốn mua xe đạp. B: Xe đạp thì cửa hàng trước ga rẻ đấy.',
          ],
        ],
      },
      {
        pattern: '～ば ～ほど',
        meaning: 'Càng … càng …',
        explain: 'Lặp lại cùng một từ: V ば V る ほど, い-adj ければ い-adj ほど, な-adj なら な-adj な ほど.',
        examples: [
          ['{練習|れんしゅう}すれば する ほど、{上手|じょうず}に なります。', 'Càng luyện tập càng giỏi.'],
          ['パソコンは {軽|かる}ければ {軽|かる}い ほど {便利|べんり}です。', 'Máy tính càng nhẹ càng tiện.'],
        ],
      },
      {
        pattern: '疑問詞 + V ば いいですか',
        meaning: 'Nên làm … thì được?',
        explain: 'Hỏi cách làm, giống ～たら いいですか.',
        examples: [['どう すれば いいですか。', 'Tôi nên làm thế nào?']],
      },
    ],
    kaiwa: {
      title: 'Mua xe đạp cũ',
      context: 'Minh muốn mua xe đạp để đi làm. Anh đến một cửa hàng xe đạp cũ.',
      lines: [
        [
          'ミン',
          'すみません。{会社|かいしゃ}まで {乗|の}る {自転車|じてんしゃ}を さがして いるんですが。',
          'Xin lỗi, tôi đang tìm xe đạp để đi làm.',
        ],
        [
          'てんいん',
          'まいにち {乗|の}るなら、この {中古|ちゅうこ}の {自転車|じてんしゃ}は どうですか。１{万|まん}２{千|せん}{円|えん}です。',
          'Nếu đi hằng ngày thì chiếc xe cũ này thế nào ạ? 12.000 yên.',
        ],
        ['ミン', 'もう すこし {安|やす}ければ、すぐ {買|か}うんですが…', 'Nếu rẻ hơn một chút thì tôi mua ngay…'],
        [
          'てんいん',
          'それなら、こちらは ８{千|せん}{円|えん}です。でも、ブレーキが すこし {古|ふる}いですね。',
          'Nếu vậy thì chiếc này 8.000 yên. Nhưng phanh hơi cũ.',
        ],
        [
          'ミン',
          'ブレーキが {古|ふる}いと、ちょっと こわいですね。{保証|ほしょう}は ありますか。',
          'Phanh cũ thì hơi sợ. Có bảo hành không ạ?',
        ],
        [
          'てんいん',
          '１万２千円の ほうなら、３か{月|げつ}の {保証|ほしょう}が ありますよ。',
          'Chiếc 12.000 yên thì có bảo hành 3 tháng.',
        ],
        [
          'ミン',
          'じゃ、そちらに します。{安|やす}ければ {安|やす}い ほど いいと {思|おも}いましたが、{安全|あんぜん}が いちばんですね。',
          'Vậy tôi lấy chiếc đó. Tôi cứ nghĩ càng rẻ càng tốt, nhưng an toàn là trên hết nhỉ.',
        ],
      ],
    },
    listening: {
      title: 'Hỏi đường đến đảo',
      lines: [
        [
          'A',
          '{向|む}こうの {島|しま}へ {行|い}きたいんですが、どう すれば いいですか。',
          'Tôi muốn sang hòn đảo bên kia, phải làm thế nào ạ?',
        ],
        ['B', '{船|ふね}なら、{港|みなと}から ３０{分|ぷん}ですよ。', 'Đi tàu thì từ cảng mất 30 phút.'],
        [
          'A',
          '{天気|てんき}が {悪|わる}ければ、{船|ふね}は {出|で}ませんか。',
          'Nếu thời tiết xấu thì tàu không chạy ạ?',
        ],
        ['B', 'ええ、{風|かぜ}が {強|つよ}ければ、{出|で}ません。', 'Vâng, nếu gió mạnh thì không chạy.'],
      ],
      questions: [
        {
          q: '島まで 船で どのくらい かかりますか。',
          options: ['10分', '30分', '1時間'],
          answer: 1,
          explain: '港から ３０分です.',
        },
        {
          q: 'どんな とき、船は 出ませんか。',
          options: ['雨が 降れば', '風が 強ければ', '夜に なれば'],
          answer: 1,
          explain: '風が 強ければ、出ません.',
        },
      ],
    },
    practice: [
      {
        q: '「行きます」の 条件形は どれですか。',
        options: ['いけば', 'いきれば', 'いくば'],
        answer: 0,
        explain: 'き → け + ば.',
      },
      {
        q: '「いい」の 条件形は どれですか。',
        options: ['いければ', 'よければ', 'いいなら'],
        answer: 1,
        explain: 'いい → よければ.',
      },
      {
        q: '天気が（　）、富士山が 見えます。',
        options: ['いいなら', 'よければ', 'いいれば'],
        answer: 1,
        explain: 'い-adj: ～ければ.',
      },
      {
        q: 'A: 日本語の 辞書が ほしいんですが。 B: 辞書（　）、この 本屋が いいですよ。',
        options: ['なら', 'ば', 'たら'],
        answer: 0,
        explain: 'Tiếp chủ đề: N なら.',
      },
      {
        q: '考えれば（　）ほど、わからなく なります。',
        options: ['考える', '考えた', '考えて'],
        answer: 0,
        explain: '～ば ～ほど: V ば V る ほど.',
      },
      {
        q: 'この 機械は どう（　）いいですか。',
        options: ['使えば', '使うば', '使えれば'],
        answer: 0,
        explain: 'Hỏi cách dùng: どう V ば いいですか.',
      },
    ],
    order: [
      { vi: 'Nếu có thời gian thì tôi sẽ đi.', tokens: ['時間が', 'あれば、', '行きます。'] },
      { vi: 'Rau càng tươi càng ngon.', tokens: ['野菜は', '新しければ', '新しい ほど', 'おいしいです。'] },
      { vi: 'Nếu là cà phê thì quán này ngon.', tokens: ['コーヒーなら、', 'この 店が', 'おいしいです。'] },
    ],
  },
];
