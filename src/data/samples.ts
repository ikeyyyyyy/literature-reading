/**
 * 内置示例与教学档案（英文小说）
 *
 * 版权说明：
 * - F. Scott Fitzgerald, *The Great Gatsby* (1925)：作者 1940 年去世，中国（作者逝世后 50 年）、
 *   美国（2021 年起）均已进入公有领域。本项目**不收录原文**，只保留人工整理的教学元信息
 *   （体裁、结构、人物、常见解读方向），所有表述均为转述，标注“内置教学整理 · 未联网核验”。
 * - Kate Chopin, “The Story of an Hour” (1894)：公有领域，本项目**收录全文**（来源：Kate Chopin
 *   International Society 校勘文本，1895 年 *St. Louis Life* 重刊版），因此细读模式下的统计与
 *   短引可逐条对照原文复核。
 * - Charlotte Perkins Gilman, “The Yellow Wallpaper” (1892)：公有领域，本项目只收录元信息与转述，
 *   不收录全文（篇幅较长，建议课堂上使用完整版本）。
 *
 * 项目不以“复述情节”替代阅读：档案中的判断均为教学整理，凡涉及具体页码、版本差异、
 * 学术观点归属的内容一律标为待核验。
 */

export interface WorkProfile {
  id: string;
  title: string;
  author: string;
  era: string;
  genre: string;
  license: 'public-domain' | 'original';
  /** 本项目是否收录该作品全文（决定能否做逐字统计与短引） */
  includesText?: boolean;
  /** 原文语言，仅用于档案展示 */
  language?: 'en' | 'zh';
  summary: string;
  background: { title: string; body: string }[];
  themes: string[];
  structure: { label: string; desc: string }[];
  turningPoints?: { label: string; desc: string; significance: string }[];
  timeline?: { order: string; label: string; desc: string; narrative: string }[];
  characters?: { name: string; traits: string; relation: string; evidence?: string }[];
  conflict?: string;
  ending?: string;
  styleTraits: string[];
  rhetoric?: { device: string; example: string; effect: string }[];
  difficulties: string[];
  debates: string[];
  /** 比较矩阵用：维度 -> 该作品的表现（含转述证据） */
  comparison: Record<string, string>;
  text?: string;
  note: string;
}

/* ------------------------------------------------------------------ */
/* 收录全文的示例文本（均为公有领域，可逐字核对）                        */
/* ------------------------------------------------------------------ */

/** Kate Chopin, “The Story of an Hour” (1894)，全文约 1,000 词，公有领域 */
export const STORY_OF_AN_HOUR = `Knowing that Mrs. Mallard was afflicted with a heart trouble, great care was taken to break to her as gently as possible the news of her husband's death.

It was her sister Josephine who told her, in broken sentences; veiled hints that revealed in half concealing. Her husband's friend Richards was there, too, near her. It was he who had been in the newspaper office when intelligence of the railroad disaster was received, with Brently Mallard's name leading the list of "killed." He had only taken the time to assure himself of its truth by a second telegram, and had hastened to forestall any less careful, less tender friend in bearing the sad message.

She did not hear the story as many women have heard the same, with a paralyzed inability to accept its significance. She wept at once, with sudden, wild abandonment, in her sister's arms. When the storm of grief had spent itself she went away to her room alone. She would have no one follow her.

There stood, facing the open window, a comfortable, roomy armchair. Into this she sank, pressed down by a physical exhaustion that haunted her body and seemed to reach into her soul.

She could see in the open square before her house the tops of trees that were all aquiver with the new spring life. The delicious breath of rain was in the air. In the street below a peddler was crying his wares. The notes of a distant song which some one was singing reached her faintly, and countless sparrows were twittering in the eaves.

There were patches of blue sky showing here and there through the clouds that had met and piled one above the other in the west facing her window.

She sat with her head thrown back upon the cushion of the chair, quite motionless, except when a sob came up into her throat and shook her, as a child who has cried itself to sleep continues to sob in its dreams.

She was young, with a fair, calm face, whose lines bespoke repression and even a certain strength. But now there was a dull stare in her eyes, whose gaze was fixed away off yonder on one of those patches of blue sky. It was not a glance of reflection, but rather indicated a suspension of intelligent thought.

There was something coming to her and she was waiting for it, fearfully. What was it? She did not know; it was too subtle and elusive to name. But she felt it, creeping out of the sky, reaching toward her through the sounds, the scents, the color that filled the air.

Now her bosom rose and fell tumultuously. She was beginning to recognize this thing that was approaching to possess her, and she was striving to beat it back with her will--as powerless as her two white slender hands would have been.

When she abandoned herself a little whispered word escaped her slightly parted lips. She said it over and over under her breath: "free, free, free!" The vacant stare and the look of terror that had followed it went from her eyes. They stayed keen and bright. Her pulses beat fast, and the coursing blood warmed and relaxed every inch of her body.

She did not stop to ask if it were or were not a monstrous joy that held her. A clear and exalted perception enabled her to dismiss the suggestion as trivial.

She knew that she would weep again when she saw the kind, tender hands folded in death; the face that had never looked save with love upon her, fixed and gray and dead. But she saw beyond that bitter moment a long procession of years to come that would belong to her absolutely. And she opened and spread her arms out to them in welcome.

There would be no one to live for her during those coming years; she would live for herself. There would be no powerful will bending hers in that blind persistence with which men and women believe they have a right to impose a private will upon a fellow-creature. A kind intention or a cruel intention made the act seem no less a crime as she looked upon it in that brief moment of illumination.

And yet she had loved him--sometimes. Often she had not. What did it matter! What could love, the unsolved mystery, count for in face of this possession of self-assertion which she suddenly recognized as the strongest impulse of her being!

"Free! Body and soul free!" she kept whispering.

Josephine was kneeling before the closed door with her lips to the keyhole, imploring for admission. "Louise, open the door! I beg; open the door--you will make yourself ill. What are you doing, Louise? For heaven's sake open the door."

"Go away. I am not making myself ill." No; she was drinking in a very elixir of life through that open window.

Her fancy was running riot along those days ahead of her. Spring days, and summer days, and all sorts of days that would be her own. She breathed a quick prayer that life might be long. It was only yesterday she had thought with a shudder that life might be long.

She arose at length and opened the door to her sister's importunities. There was a feverish triumph in her eyes, and she carried herself unwittingly like a goddess of Victory. She clasped her sister's waist, and together they descended the stairs. Richards stood waiting for them at the bottom.

Some one was opening the front door with a latchkey. It was Brently Mallard who entered, a little travel-stained, composedly carrying his grip-sack and umbrella. He had been far from the scene of accident, and did not even know there had been one. He stood amazed at Josephine's piercing cry; at Richards' quick motion to screen him from the view of his wife.

But Richards was too late.

When the doctors came they said she had died of heart disease--of joy that kills.`;

/** Jane Austen, *Pride and Prejudice* (1813) 第一章开头节选，公有领域（约 400 词） */
export const PRIDE_AND_PREJUDICE_OPENING = `It is a truth universally acknowledged, that a single man in possession of a good fortune must be in want of a wife.

However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered as the rightful property of some one or other of their daughters.

"My dear Mr. Bennet," said his lady to him one day, "have you heard that Netherfield Park is let at last?"

Mr. Bennet replied that he had not.

"But it is," returned she; "for Mrs. Long has just been here, and she told me all about it."

Mr. Bennet made no answer.

"Do not you want to know who has taken it?" cried his wife, impatiently.

"You want to tell me, and I have no objection to hearing it."

This was invitation enough.

"Why, my dear, you must know, Mrs. Long says that Netherfield is taken by a young man of large fortune from the north of England; that he came down on Monday in a chaise and four to see the place, and was so much delighted with it that he agreed with Mr. Morris immediately; that he is to take possession before Michaelmas, and some of his servants are to be in the house by the end of next week."

"What is his name?"

"Bingley."

"Is he married or single?"

"Oh! single, my dear, to be sure! A single man of large fortune; four or five thousand a year. What a fine thing for our girls!"`;

/* ------------------------------------------------------------------ */
/* 教学档案 1：整部作品 —— The Great Gatsby                            */
/* ------------------------------------------------------------------ */

const PROFILE_GATSBY: WorkProfile = {
  id: 'great-gatsby',
  title: 'The Great Gatsby',
  author: 'F. Scott Fitzgerald',
  era: '1925 年，美国禁酒令时期 / “爵士时代”（Jazz Age）',
  genre: '长篇小说（novel）· 现代主义写实，第一人称限知叙述',
  license: 'public-domain',
  language: 'en',
  note: '内置教学整理 · 未联网核验',
  summary:
    '以中西部青年 Nick Carraway 的回忆视角，写 1922 年长岛一位靠私酒暴富的神秘邻居 Gatsby，为追回五年前失去的恋人 Daisy 而重建人生；小说把一桩私人爱情事件逐层放大为对“美国梦”的整体诊断。',
  background: [
    {
      title: '时代语境：繁荣、禁酒令与“新钱”',
      body:
        '故事设在 1922 年夏天。一战后的美国经济扩张、消费信贷与爵士乐文化盛行，同时第 18 条修正案（禁酒令，1920 年起）使私酒成为暴富渠道。Gatsby 的财富来源正建立在这条法律缝隙上，这使他的“自我奋斗”叙事从一开始就带着不可言说的污点（历史事实；小说中的具体处理请以原文核验）。',
    },
    {
      title: '地理即阶层：东卵 / 西卵 / 灰烬谷',
      body:
        '小说用三个空间把阶层地图化：东卵（East Egg）是继承而来的“旧钱”，西卵（West Egg）是暴发的新钱，两者之间的灰烬谷（valley of ashes）是消费社会的废料场，也是 Myrtle 与 Wilson 的居所。人物住在哪里，几乎就是他的社会位置（原文事实层面的设定，细节请核原文）。',
    },
    {
      title: '叙事传统：限知叙述者的“双重滤镜”',
      body:
        'Nick 既在事件之中又在事件之外：他参与、旁观，并在开篇就声明自己要“悬置判断”。这一姿态使全书的评价被包在两层滤镜里——Gatsby 的自我叙述，以及 Nick 的回忆与修辞。现代主义小说常用这种不可靠叙述来把判断权交还读者（二手解读，可结合叙述学教材核验）。',
    },
    {
      title: '版本与篇幅',
      body:
        '全书 9 章，常见版本约 180 页。1925 年首版之后，手稿与校样阶段曾出现标题与章节顺序的反复修改；不同版本在个别措辞上有差异。课堂使用请统一版本（如 Penguin Modern Classics、Scribner 版），并注明所据版次（版本信息待核验）。',
    },
  ],
  themes: [
    '自我再造的极限：一个人能否把自己重新发明成另一个人',
    '“旧钱”与“新钱”：美国梦的入场券从来不是钱本身',
    '过去能否重来——执念与时间的不可逆',
    '观看与被观看：绿灯、广告牌上的眼睛、派对上的陌生人',
    '繁荣表面之下的空：葬礼与派对的人数对比',
  ],
  structure: [
    {
      label: '起：叙述者的位置（第 1–2 章）',
      desc: 'Nick 搬到西卵、赴东卵晚餐，同时交代 Tom 与 Daisy 的世界、Jordan 的转述与“Gatsby”这个名字的第一次出现。',
    },
    {
      label: '承：派对与等待（第 3–5 章）',
      desc: 'Gatsby 的豪宅派对、与 Nick 的结识、经 Jordan 牵线的茶会重逢；信息靠传闻与转述拼合，读者与 Nick 同步被延迟告知。',
    },
    {
      label: '转：真相与崩塌（第 6–7 章）',
      desc: 'Gatsby 的身世被 Tom 揭穿，纽约旅馆的对峙使“旧钱”与“新钱”的等级公开化；回程车祸撞死 Myrtle。',
    },
    {
      label: '合：葬礼与回望（第 8–9 章）',
      desc: 'Gatsby 被 Wilson 枪杀，几乎无人送葬；Nick 处理完后事、回到中西部，以对“过去”的整体判断收束全书。',
    },
  ],
  turningPoints: [
    {
      label: '东卵晚餐：第一次看见“他们的世界”',
      desc: 'Nick 在 Tom 与 Daisy 家中做客，听到 Jordan 说起 Gatsby 的请求，也第一次目睹 Tom 的傲慢与 Daisy 的表演性。',
      significance: '确立全书的观看位置：读者随 Nick 进入一个既被邀请又被排斥的阶层，此后所有判断都带着这个位置。',
    },
    {
      label: '茶会重逢：五年被压缩成一个下午',
      desc: 'Gatsby 通过 Nick 安排与 Daisy 见面，从极度紧张到重新布置房间、展示衬衫，把“重逢”变成一场自我陈列。',
      significance: '情感与表演在此重叠：他真正想要的不是 Daisy 本人，而是把时间拨回五年前的那个瞬间。',
    },
    {
      label: '旅馆对峙：Tom 揭穿财富的来源',
      desc: '在广场旅馆的房间里，Tom 指出 Gatsby 的私酒生意与伪造的身份，Daisy 在压力下退回原有的位置。',
      significance: '“新钱”在“旧钱”面前失去合法性；冲突从情感层面转为阶层层面，也是全书结构的转折点。',
    },
    {
      label: '车祸与守夜：等到天亮的人',
      desc: 'Daisy 驾车撞死 Myrtle，Gatsby 在宅外守到清晨，仍相信她会来；随后被 Wilson 枪杀。',
      significance: '他守护的是一个不会到来的结果；忠诚在此变成误认，也使结尾的“空”具备结构性而非偶然性。',
    },
  ],
  timeline: [
    {
      order: '叙述现在 1',
      label: '1922 年夏：Nick 迁入西卵',
      desc: '建立叙述者的位置与两个半岛的阶层对照。',
      narrative: '顺叙（回忆起点）+ 开篇预叙式自评',
    },
    {
      order: '回溯 A',
      label: 'Gatsby 的来历：James Gatz 改名',
      desc: '由父亲带来的旧书与 Nick 的补述拼合，交代自我再造的起点。',
      narrative: '倒叙 / 插叙（延迟到第 6、9 章才补齐）',
    },
    {
      order: '回溯 B',
      label: '五年前的 Louisville：军官与 Daisy',
      desc: 'Gatsby 与 Daisy 的初遇与分离，由 Jordan 转述与 Gatsby 自述两度讲述。',
      narrative: '转述 + 多重叙述（同一事件被讲两遍，版本不同）',
    },
    {
      order: '叙述现在 2',
      label: '派对、重逢与旅馆对峙',
      desc: '主线推进：从相见到当面对质。',
      narrative: '顺叙，时间被压缩在一个夏天',
    },
    {
      order: '叙述现在 3',
      label: '葬礼与回中西部',
      desc: '几乎无人参加的葬礼，Nick 在草坪上回望。',
      narrative: '顺叙 + 结尾的抒情式预叙（“boats against the current”）',
    },
  ],
  characters: [
    {
      name: 'Jay Gatsby',
      traits:
        '自我发明者：把名字、履历、口音与财富一并重造；对“可能性”有近乎宗教式的信念，同时对现实细节迟钝（派对的热闹与葬礼的冷清由他一手造成而不自知）。',
      relation: '全书的中心谜面，也是 Nick 唯一愿意公开表达“赞美”的对象；与 Tom 构成新钱/旧钱的对位。',
      evidence: '转述：他坚持称呼所有人“old sport”，展示衬衫与剪报来完成自我介绍，并在对峙中要求 Daisy 当众否认她曾爱过 Tom。',
    },
    {
      name: 'Nick Carraway',
      traits: '克制、善听、带中西部道德感的旁观者；自认公正，却在叙述中不断暴露偏见与同情。',
      relation: '叙述者兼参与者：他是 Gatsby 与 Daisy 之间的桥，也是唯一留在现场处理后事的人。',
      evidence: '转述：开篇声明要悬置判断，结尾却给出全书最强的一次道德评价——叙述姿态与实际行动不一致。',
    },
    {
      name: 'Daisy Buchanan',
      traits: '声音“充满金钱”的社交名媛；在情感与安全之间反复权衡，习惯用轻佻的语气回避决定。',
      relation: 'Gatsby 执念的对象，Tom 的妻子，也是“旧钱”世界的象征性入口。',
      evidence: '转述：她在旅馆对峙中转向 Tom，并在车祸后与 Tom 一同离开，未出席葬礼。',
    },
    {
      name: 'Tom Buchanan',
      traits: '体格强悍、智力懒惰、以种族与阶层的“科学”为自己的特权辩护；外遇毫不掩饰。',
      relation: '旧钱秩序的执行者：他不需要赢，只需要提醒别人谁有资格定规则。',
      evidence: '转述：他在旅馆里系统性地揭穿 Gatsby 的财产来源，并强调“我们生来不同”。',
    },
    {
      name: 'Jordan Baker',
      traits: '职业高尔夫球手，冷静、务实、惯于在规则边缘操作；提供关键信息却不承担情感后果。',
      relation: 'Nick 的恋人兼信息通道：Gatsby 的请求由她转述，读者由此获得第一条线索。',
      evidence: '转述：她在派对与晚餐间穿梭，把 Gatsby 的往事当作谈资讲给 Nick。',
    },
    {
      name: 'George & Myrtle Wilson',
      traits: '灰烬谷的修车行夫妇：Myrtle 以消费与婚外情想象上升，George 迟钝而顺从，直到丧妻后才行动。',
      relation: '阶层地图的底层坐标；Myrtle 之死与 George 的复仇构成结局的机械装置。',
      evidence: '转述：Myrtle 在纽约公寓里的派对与她对“体面生活”的模仿，与灰烬谷的环境形成反差。',
    },
  ],
  conflict:
    '个体自我再造的意志，与一个只承认出身合法性的阶层秩序之间的冲突；同时是“把过去重来”的执念与不可逆的时间之间的冲突。',
  ending:
    'Gatsby 被 Wilson 枪杀，葬礼上几乎没有客人；Nick 与 Jordan 分手、回到中西部，最后在草坪上以“逆流而上的船”收束全书，把个人失败提升为对“美国梦”的判断。',
  styleTraits: [
    '第一人称限知叙述：Nick 不知道的部分被有意留白，信息常经转述与传闻抵达',
    '意象系统：绿灯、灰烬谷、广告牌上的眼睛、衬衫与派对，反复出现并改变含义',
    '抒情长句与清单式并列：形容词密度高，句子在句末才收束',
    '对话承担社会分层：不同人物的口头禅与语法直接标记其阶层',
    '时间结构：顺叙为主轴，倒叙与多重转述穿插，结尾用预叙式抒情收束',
  ],
  rhetoric: [
    {
      device: '象征',
      example: '转述：绿光出现在对岸码头，多次在关键场景复现，含义随情节变化',
      effect: '同一个物象从“可望不可即的欲望”滑向“已经失去的可能性”，象征靠重复与位置变化成立，而非靠解释。',
    },
    {
      device: '对比',
      example: '转述：派对的人潮与葬礼的空座、东卵与西卵、旧钱与新钱并置',
      effect: '结构性的并置使“繁荣”与“空”同时成立，读者被迫在两个数字之间做判断。',
    },
    {
      device: '反讽',
      example: '转述：叙述者一边声明“悬置判断”，一边给出全书最强烈的褒贬',
      effect: '叙述姿态与叙述行为相互拆解，读者不得不自行校准可信度。',
    },
    {
      device: '通感',
      example: '转述：Daisy 的声音被形容为带有“金钱”的质地',
      effect: '把听觉经验与价值判断焊接在一起，一句形容同时完成人物塑造与社会诊断。',
    },
  ],
  difficulties: [
    '叙述者可靠性：Nick 的同情使读者容易把他的话当成作者立场。',
    '时代背景门槛：禁酒令、私酒、旧钱/新钱、长岛的阶层地理。',
    '象征的过度解读：绿灯与眼睛常被赋予过多含义，需以文本位置与重复次数约束。',
    '长句与修饰语密度高，非母语学生容易在句法上失焦。',
  ],
  debates: [
    'Gatsby 到底“了不起”在哪里：是理想的坚持，还是自我欺骗的规模？',
    '小说的批判对象是 Gatsby 个人、Daisy 与 Tom 所代表的阶层，还是“美国梦”这一叙事本身？',
    'Nick 的叙述可靠吗？他的赞美是否在替读者完成一次不诚实的自我宽恕？',
    'Daisy 是否被过度苛责（或被过度原谅）？她在文本中拥有多少行动余地？',
  ],
  comparison: {
    主题: '自我再造的意志与阶层门槛的冲突；“过去能否重来”的执念，最终指向对美国梦的诊断。',
    叙事手法: '第一人称限知叙述 + 多重转述 + 倒叙插叙；关键信息延迟交付，靠传闻与回忆拼合。',
    体裁: '长篇小说（9 章），现代主义写实，时间跨度一个夏天、叙事跨度两年。',
    人物塑造: '以自我叙述与旁人转述共同塑造主角；配角的阶层属性由住所、口音与消费方式标记。',
    视角: 'Nick Carraway 的第一人称限知视角，位于阶层边缘的“受邀旁观者”位置。',
    结构: '五段式：建立观看位置 → 派对与等待 → 真相揭露与崩塌 → 死亡 → 回望式收束。',
    语言风格: '抒情长句与高密度修饰，意象反复；对话按阶层分化，口头禅标记身份。',
    文化语境: '1920 年代美国：禁酒令、消费信贷、爵士时代，旧钱与新钱的对立。',
    价值取向: '批判而带挽歌气质：否定阶层的封闭，同时不忍完全否定那个相信可能性的人。',
  },
};

/* ------------------------------------------------------------------ */
/* 教学档案 2：细读 —— The Story of an Hour（含全文）                  */
/* ------------------------------------------------------------------ */

const PROFILE_STORY_OF_AN_HOUR: WorkProfile = {
  id: 'story-of-an-hour',
  title: 'The Story of an Hour',
  author: 'Kate Chopin',
  era: '1894 年，美国 19 世纪末地方色彩文学与新女性写作',
  genre: '短篇小说（short story）· 单一场景、一小时内的心理转折',
  license: 'public-domain',
  includesText: true,
  language: 'en',
  note: '公版全文已收录，可逐条核对统计与短引 · 教学整理未联网核验',
  summary:
    '用一千词写一个女人得知丈夫死讯后的一小时：从暴风式的哭泣，到独坐房中逐渐承认“自由”的狂喜，再到丈夫平安归来、她当场死亡。全篇的转折不靠事件，而靠一个被延迟命名的内心发现。',
  background: [
    {
      title: '发表与文本',
      body:
        'Chopin 于 1894 年 4 月 19 日写成，同年 12 月 6 日以《The Dream of an Hour》为题刊于 *Vogue*；1895 年 1 月 5 日 *St. Louis Life* 重刊时改回现题，并有两处改动——其中一处是在第 14 段首句加入 “her”（“no one to live for her”）。本项目采用的即这一版本，故统计与短引可对照核查。',
    },
    {
      title: '法律与社会语境：已婚妇女的“人格合并”',
      body:
        '19 世纪美国普通法中的 coverture 原则使已婚妇女的法律人格在很大程度上被丈夫吸收：财产、契约与诉讼资格均受限。Louise 感到的“没有人的意志弯折我的意志”因此不只是情绪，而是对一种制度经验的命名（历史背景为通识性概述，具体法条与州别差异待核验）。',
    },
    {
      title: '医学话语：“heart trouble”的双关',
      body:
        '开篇的 “a heart trouble” 在 19 世纪末既指心脏器质性疾病，也常被用来描述女性“神经性”情绪失调；结尾医生给出的死因 “of joy that kills” 沿用同一套医学话语。全篇因此可以被读作对“解释权归谁”的追问：女人的身体感受由医生命名（二手解读，可与医学史研究互证）。',
    },
    {
      title: '体裁传统：一小时、一个房间、一次反转',
      body:
        '短篇的“单一场景 + 结尾反转”在 19 世纪末极为流行（常与莫泊桑式短篇互文）。本篇的特殊之处在于：反转并不揭示新事实，而是把读者刚刚接受的心理事实重新定价——自由被承认的同一天，她被判为“因喜悦而死”。',
    },
  ],
  themes: [
    '婚姻中“自我”的苏醒：自由作为可被感知的生理事件',
    '狂喜与罪感并存：她并不否认爱过丈夫，也不否认松了一口气',
    '医学话语对女性经验的误读与收编',
    '一小时的压缩结构：把一生压缩进一个下午',
    '窗内与窗外：被观看的房间与她第一次“拥有”的视野',
  ],
  structure: [
    {
      label: '1. 消息（第 1–3 段）',
      desc: '以“小心告知”建立外部视角：Josephine 的破碎句子、Richards 的电报，以及 Louise “像别的女人那样”没有的反应。',
    },
    {
      label: '2. 独处（第 4–8 段）',
      desc: '进入房间与扶手椅，视线转向窗外：春、雨、麻雀、蓝天。外部感官描写与内部空白并置。',
    },
    {
      label: '3. 觉醒（第 9–16 段）',
      desc: '一个“说不出口的东西”逐渐逼近； whispered word 出现三次；随后是对“自由”的正面陈述与自我辩护。',
    },
    {
      label: '4. 反转（第 17–23 段）',
      desc: '她下楼、丈夫进门、Richard 来不及遮挡、医生给出“因喜悦而死”的死因。视角从内部骤然退回外部。',
    },
  ],
  turningPoints: [
    {
      label: '独坐椅中，视线转向窗外',
      desc: '哭泣结束后她独自上楼，把身体放进扶手椅，眼睛望向窗外的蓝天。',
      significance: '空间从“被安慰的客厅”转移到“一个人的房间”，为内心独白腾出物理条件。',
    },
    {
      label: '“free, free, free!” 的低语',
      desc: '在抗拒之后，她放弃抵抗，一个词从唇边漏出，并且被重复三次。',
      significance: '全篇的语义支点：一个词替代了情节，转折发生在语言内部而非事件层面。',
    },
    {
      label: '“she would live for herself” 的自我确认',
      desc: '她越过葬礼的想象，看见“完全属于自己”的漫长岁月，并张开双臂迎接。',
      significance: '把私人情绪提升为对一种制度安排（他人意志的强加）的判断。',
    },
    {
      label: '丈夫用钥匙开门',
      desc: 'Brently 安然归来，Richard 试图遮挡但“太迟了”。',
      significance: '外部世界以最日常的动作（开锁）取消了刚刚获得的一切，反转因此显得机械而必然。',
    },
  ],
  timeline: [
    { order: '第 1 段', label: '告知死讯', desc: '外部视角建立，“heart trouble” 首次出现。', narrative: '顺叙（场景内实时）' },
    { order: '第 4–8 段', label: '独处与窗景', desc: '时间几乎停滞，叙述速度放慢到感官层。', narrative: '顺叙 + 场景减速（叙述时间 > 故事时间）' },
    { order: '第 9–16 段', label: '内心发现', desc: '自由被命名、被辩护、被欢迎。', narrative: '自由间接引语，叙述者与人物声音重叠' },
    { order: '第 17–22 段', label: '下楼与归来', desc: '动作恢复，句子变短，视角退回外部。', narrative: '顺叙加速' },
    { order: '第 23 段', label: '医生的判词', desc: '一句“of joy that kills”关闭全篇。', narrative: '外部权威话语作结（视角突转）' },
  ],
  characters: [
    {
      name: 'Louise Mallard',
      traits: '年轻、面部线条显示“压抑与某种力量”；感受力敏锐，能在恐惧中辨认自己的欲望，并迅速为之找到理由。',
      relation: '全篇的意识中心；她的内心是唯一被完整呈现的空间，其余人物都从外部被观察。',
      evidence: '短引：她“said it over and over under her breath: ‘free, free, free!’”，随后承认这可能是 “a monstrous joy”。',
    },
    {
      name: 'Brently Mallard',
      traits: '“kind, tender hands” 的丈夫，从未“以不爱的方式”看过她；在全篇中几乎不发声。',
      relation: '制度性的存在而非性格化的对手：他的“善良”恰恰使 Louise 的解脱显得不可告人。',
      evidence: '短引：他的手被想象为 “folded in death”，而她“越过那个痛苦时刻”看见往后的岁月。',
    },
    {
      name: 'Josephine',
      traits: '姐姐，用“破碎的句子”和“半遮半掩的暗示”传达消息，门外跪着恳求。',
      relation: '关怀的执行者，也是社会规范的声音：她担心妹妹“会把自己弄病”。',
      evidence: '短引：她隔着钥匙孔喊 “Louise, open the door! ... you will make yourself ill.”',
    },
    {
      name: 'Richards',
      traits: '丈夫的朋友，动作迅速而周到：先核实电报，再赶来“抢先”告知，最后试图遮挡。',
      relation: '信息链上的第一环，也是结尾“来不及”的动作执行者。',
      evidence: '短引：叙述交代他“had hastened to forestall any less careful, less tender friend”。',
    },
    {
      name: '医生（未具名）',
      traits: '只在最后一句出现，用医学话语给出结论。',
      relation: '外部权威：他们的判词覆盖了读者刚刚目睹的内心事实。',
      evidence: '短引：结尾 “she had died of heart disease--of joy that kills.”',
    },
  ],
  conflict:
    '一个刚刚被承认的自我，与一套不允许它存在的解释系统（婚姻安排与医学判词）之间的冲突；冲突不在人物之间爆发，而在最后一句话里被强行结案。',
  ending:
    '丈夫平安归来，Louise 当场死亡；医生把死因定为“心脏病——因喜悦而死”。这一判词既是情节的收束，也是对全篇的误读示范：读者知道她死于失去，而权威话语坚持她死于得到。',
  styleTraits: [
    '自由间接引语：第三人称叙述逐渐吸收人物的词汇与判断，声音边界模糊',
    '段落极短，句子长度在“独处”段骤增、在“下楼”段骤减，节奏随意识状态变化',
    '感官清单式描写：声音、气味、颜色并列，把抽象情绪落在可感细节上',
    '关键词重复：“free” 三次递进，从低语到呼喊',
    '视角突转：前 22 段贴近人物，最后一段退回外部权威',
  ],
  rhetoric: [
    {
      device: '反复',
      example: '短引：“free, free, free!” 与 “Free! Body and soul free!”',
      effect: '同一个词从“被压低的声音”升到“呼喊”，重复本身就是觉醒的刻度；第三次出现时已无需解释。',
    },
    {
      device: '比喻',
      example: '短引：“as a child who has cried itself to sleep continues to sob in its dreams”',
      effect: '把成年人的哭泣降格为婴儿式反应，既写身体的不受控，也暗示她在此刻被当作“需要被照顾的人”。',
    },
    {
      device: '通感',
      example: '短引：“through the sounds, the scents, the color that filled the air”',
      effect: '听觉、嗅觉、视觉被并列成同一股力量，使“逼近她的东西”无法被单一感官命名，正好对应它的不可命名。',
    },
    {
      device: '反讽',
      example: '短引：结尾 “of joy that kills”',
      effect: '医生的话在字面上成立、在读者所知的事实上完全错误；反讽由“谁知道什么”的落差产生，而非由语气产生。',
    },
    {
      device: '象征',
      example: '短引：“a very elixir of life through that open window”',
      effect: '打开的窗同时是感官通道与出路；她“饮下”的是空气，也是刚刚获得的可能。',
    },
  ],
  difficulties: [
    '自由间接引语：哪些句子是叙述者的判断，哪些已经是 Louise 的想法？边界需要逐句辨认。',
    '“monstrous joy” 的道德重量：她并未否认爱，也未否认解脱，两者如何共存。',
    '结尾的反讽层次：医生的判词是“错误”还是“另一种真实”？',
    '时代法律与医学背景：coverture 与“女性神经症”话语不补，容易把文本读成单纯的婚姻寓言。',
    '学生容易把 “of joy that kills” 当成字面解释，从而与全篇的内心描写相互矛盾。',
  ],
  debates: [
    'Louise 爱她的丈夫吗？文本说 “sometimes”，这个限定词改变了什么？',
    '结尾是报应式的道德讽刺，还是对医学/婚姻话语的控诉？',
    '这篇小说是“女性解放的宣言”，还是对一个来不及落地的自由的哀悼？',
    '把死因写成“喜悦”是否也是一种叙述暴力——谁有权力为她的一生下定义？',
  ],
  comparison: {
    主题: '婚姻制度中自我的苏醒；自由被承认与被取消发生在同一小时之内。',
    叙事手法: '单一场景 + 自由间接引语 + 关键词重复 + 结尾视角突转；反转不靠新事件，靠重新定价。',
    体裁: '短篇小说（short story），约 1,000 词，故事时间约一小时。',
    人物塑造: '以内心独白塑造主角，配角仅以动作与一句话勾勒（跪在门外、隔着钥匙孔喊话）。',
    视角: '第三人称限知，逐渐滑入人物意识；最后一段退回外部权威（医生）。',
    结构: '四段式：消息 → 独处 → 觉醒 → 反转，篇幅由外向内再向外。',
    语言风格: '短段落、感官清单、克制而精确的形容词；句子在情绪高点变长，动作段变短。',
    文化语境: '1894 年美国：coverture 法律传统、“女性神经症”医学话语、*Vogue* 的都市读者群。',
    价值取向: '同情而不训诫：把判断留给读者，同时暴露“解释权”本身的问题。',
  },
};

/* ------------------------------------------------------------------ */
/* 教学档案 3：比较对象 —— The Yellow Wallpaper                        */
/* ------------------------------------------------------------------ */

const PROFILE_YELLOW_WALLPAPER: WorkProfile = {
  id: 'yellow-wallpaper',
  title: 'The Yellow Wallpaper',
  author: 'Charlotte Perkins Gilman',
  era: '1892 年，美国 19 世纪末“休息疗法”与第一次女性运动',
  genre: '短篇小说（short story）· 第一人称日记体，哥特式心理叙事',
  license: 'public-domain',
  language: 'en',
  note: '内置教学整理 · 未联网核验（本项目不收录全文）',
  summary:
    '一位产后情绪失调的女性被丈夫（医生）带到乡间别墅执行“休息疗法”：不许写作、不许劳动、只许休息。她秘密记录日记，逐渐把被禁闭的处境投射到卧室的黄色墙纸上，最后在墙纸里“看见”一个爬行的女人，并把自己当作她。',
  background: [
    {
      title: '创作动因：一次被开的处方',
      body:
        'Gilman 本人产后经历过类似的“休息疗法”（由当时著名神经科医生 S. Weir Mitchell 推广：卧床、隔离、禁止一切智力活动）。她把这段经历写成小说，并曾把文本寄给医生本人，希望对方修改疗法（作者自述，具体通信内容待核验）。',
    },
    {
      title: '体裁：日记体与不可靠叙述',
      body:
        '全篇由断续的日记条目构成，叙述者刻意隐瞒自己的写作（“这只是死纸张”）。日记体使读者获得一个“被禁止的视角”：她的记录越不连贯，读者越能察觉她被剥夺的东西（二手解读）。',
    },
    {
      title: '哥特装置与“房间”',
      body:
        '带铁环的墙、钉死的窗、剥落的墙纸、夜里的气味——这些哥特式细节把“治疗”空间写成监禁空间。房间既是产科病房，也是 19 世纪女性被安置的位置（原文事实与解读混合，具体细节请核原文）。',
    },
  ],
  themes: [
    '“治疗”作为控制：关心与监禁的同一性',
    '被禁止的写作：记录本身是反抗',
    '产后抑郁与医学话语的错配',
    '墙纸作为投射面：从图案到人影，从人影到自我',
    '疯狂的叙述价值：越不可靠，越可信地呈现处境',
  ],
  structure: [
    { label: '1. 入住与禁令（开篇条目）', desc: '交代别墅、房间、丈夫的医嘱与“不许写”的约定。' },
    { label: '2. 墙纸的图案（中段）', desc: '描述墙纸的荒唐图案与气味，注意力开始被它占据。' },
    { label: '3. 墙里的女人（后段）', desc: '在图案中辨认出一个爬行的身影，并开始剥墙纸。' },
    { label: '4. 循环与宣告（结尾）', desc: '她绕房间爬行，丈夫昏倒，她说自己终于出来了——“尽管有你们”。' },
  ],
  turningPoints: [
    {
      label: '被禁止写作',
      desc: '丈夫与嫂子都反对她“动脑子”，她于是偷偷记录。',
      significance: '确立全篇的形式矛盾：文本本身就是被禁止的行为，读者手中的日记即证据。',
    },
    {
      label: '在墙纸中看见人影',
      desc: '夜里的图案开始“动”，她认定墙纸后面有一个被关住的女人。',
      significance: '投射机制成立：她被禁止说的处境，改由墙纸说出来。',
    },
    {
      label: '剥掉墙纸，绕房爬行',
      desc: '她把墙纸一条条撕下，宣称自己已经“出来”。',
      significance: '反抗与崩溃同时发生，文本拒绝让读者把结局简单地读成“康复”或“发疯”。',
    },
  ],
  timeline: [
    { order: '条目 1', label: '入住', desc: '建立空间与禁令。', narrative: '日记体顺叙（时间以条目跳跃）' },
    { order: '条目 2–6', label: '观察墙纸', desc: '注意力逐步被图案占据。', narrative: '顺叙，时间感开始模糊' },
    { order: '条目 7–11', label: '辨认人影', desc: '夜间活动，白昼睡眠，时间倒错。', narrative: '顺叙 + 昼夜颠倒（时间标记失效）' },
    { order: '条目 12', label: '剥纸与宣告', desc: '在房间里绕圈爬行，丈夫昏倒。', narrative: '顺叙，语速加快、句子破碎' },
  ],
  characters: [
    {
      name: '叙述者（未具名）',
      traits: '感受敏锐、有写作冲动；在被迫的闲置中把观察力转向墙纸，逐渐失去外部参照。',
      relation: '病人、妻子、母亲、作者四重身份被同一套医嘱压抑，日记是她唯一保有的行动。',
      evidence: '转述：她反复描述墙纸的“气味”与“图案”，并偷偷在纸上记录。',
    },
    {
      name: 'John',
      traits: '医生兼丈夫，“务实、极度务实”，以爱与科学的名义执行禁令，拒绝承认她的判断。',
      relation: '权威与亲密关系的重合体：他既代表医学，也代表婚姻。',
      evidence: '转述：他称她为“小姑娘”，否认她“真的病了”，并威胁要送她去 Weir Mitchell。',
    },
    {
      name: 'Jennie（嫂子）',
      traits: '勤快、顺从，替 John 监视与照料，认为写作会害了她。',
      relation: '规范的内化者，也是房间里另一个被安排的女人。',
      evidence: '转述：她替叙述者收拾纸张，被叙述者视为“同谋”。',
    },
  ],
  conflict:
    '叙述者对身体与心智的解释权，与丈夫所代表的医学—婚姻权威之间的冲突；文本的形式（被禁止的日记）就是这场冲突的场所。',
  ending:
    '她剥光墙纸、在房间里绕圈爬行，John 破门后昏倒；她说自己终于“出来了”，“尽管有你们”。结局既是一次越界，也是一次不可逆的失序。',
  styleTraits: [
    '第一人称日记体：片段化、时间标记断续，可靠性随病情下降',
    '感官偏执：气味、颜色、图案被反复放大，成为唯一的认知对象',
    '哥特式空间：铁环、钉死的窗、夜里的爬行',
    '句式随状态变化：开篇完整，后段破折号与短句增多',
  ],
  rhetoric: [
    { device: '象征', example: '转述：黄色墙纸的图案与“墙里的女人”贯穿全篇', effect: '把不可言说的处境外化为可描述的图案，读者通过图案理解监禁。' },
    { device: '反讽', example: '转述：丈夫的“爱”与“科学”恰恰是病情恶化的条件', effect: '关怀的语言与伤害的后果并置，使批判不靠作者出面即可成立。' },
    { device: '反复', example: '转述：对“气味”“图案”“爬行”的重复描写', effect: '重复把注意力收缩到单一对象，形式上再现了被禁闭的经验。' },
  ],
  difficulties: [
    '不可靠叙述：读者需要在“她的判断”与“她的处境”之间做出区分。',
    '哥特式阅读的陷阱：容易只读成恐怖故事而忽略医学史与性别制度。',
    '日记体的时间跳跃：条目之间的空白需要读者自行补足。',
    '结局的歧义：康复、反抗、崩溃三种读法都能找到证据。',
  ],
  debates: [
    '结局是胜利还是失败？“I have got out at last” 是解放宣言还是反讽？',
    'John 是恶人还是被时代局限的善意者？',
    '文本是否把精神疾病浪漫化？今天的读者应如何提出这一质疑？',
  ],
  comparison: {
    主题: '婚姻与医学权威对女性经验的收编；自由/自主的争取以身体为代价。',
    叙事手法: '第一人称日记体，片段化记录，叙述可靠性随情节下降；无外部视角校正。',
    体裁: '短篇小说（short story），约 6,000 词，叙事跨度约三个月（日记条目）。',
    人物塑造: '以自我记录塑造主角，丈夫以“医嘱”与称呼（“little girl”）定型；配角功能化。',
    视角: '第一人称限知且不可靠；读者只能通过她的记录看世界。',
    结构: '日记条目推进：入住 → 观察图案 → 辨认人影 → 剥纸宣告，呈螺旋而非线性。',
    语言风格: '感官偏执、图案化描写、后段句法破碎；破折号与短句增多。',
    文化语境: '1892 年美国：S. Weir Mitchell 的休息疗法、产后护理的医学化、第一次女性运动的公共讨论。',
    价值取向: '控诉性的：以“关怀如何变成监禁”为核心，不做道德调和。',
  },
};

export const WORK_PROFILES: WorkProfile[] = [
  PROFILE_GATSBY,
  PROFILE_STORY_OF_AN_HOUR,
  PROFILE_YELLOW_WALLPAPER,
];

/** 归一化标题用于匹配：The Great Gatsby / the great gatsby / 《The Great Gatsby》 */
export function normalizeTitle(s: string): string {
  return s
    .replace(/[《》〈〉"'“”‘’\s·．.\-—_]/g, '')
    .toLowerCase()
    .trim();
}

export function findProfile(title: string): WorkProfile | undefined {
  const key = normalizeTitle(title);
  if (!key) return undefined;
  return WORK_PROFILES.find(
    (p) => normalizeTitle(p.title) === key || normalizeTitle(p.title).includes(key) || key.includes(normalizeTitle(p.title)),
  );
}

export interface DemoPreset {
  id: string;
  mode: 'whole' | 'close' | 'compare';
  label: string;
  desc: string;
  works: { title: string; author: string; piece: string; genre: string; era: string; text: string; notes: string }[];
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'demo-whole',
    mode: 'whole',
    label: '整部作品 · The Great Gatsby',
    desc: '公版长篇，内置教学档案；演示关键转折、叙事时间、人物关系与九章结构。',
    works: [
      {
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        piece: '',
        genre: '长篇小说（novel）',
        era: '1925 · 美国爵士时代',
        text: '',
        notes: '公版作品（作者 1940 年去世），本项目仅用元信息与教学整理，不含原文；未联网核验。',
      },
    ],
  },
  {
    id: 'demo-close',
    mode: 'close',
    label: '细读 · The Story of an Hour',
    desc: '公版短篇全文（约 1,000 词）；演示修辞实测、句长节奏、自由间接引语与视角突转。',
    works: [
      {
        title: 'The Story of an Hour',
        author: 'Kate Chopin',
        piece: '全篇（23 段 / 约 1,000 词）',
        genre: '短篇小说（short story）',
        era: '1894',
        text: STORY_OF_AN_HOUR,
        notes: '公版全文，本项目已收录，统计与短引可逐条核对。',
      },
    ],
  },
  {
    id: 'demo-compare',
    mode: 'compare',
    label: '比较阅读 · The Story of an Hour × The Yellow Wallpaper',
    desc: '两篇 1890 年代美国短篇；演示 9 维矩阵、“一小时的自由”与“三个月的监禁”的对照。',
    works: [
      {
        title: 'The Story of an Hour',
        author: 'Kate Chopin',
        piece: '',
        genre: '短篇小说（short story）',
        era: '1894',
        text: '',
        notes: '公版作品；全文已收录于本项目的细读示例。',
      },
      {
        title: 'The Yellow Wallpaper',
        author: 'Charlotte Perkins Gilman',
        piece: '',
        genre: '短篇小说（short story）',
        era: '1892',
        text: '',
        notes: '公版作品，仅用元信息与教学整理。',
      },
    ],
  },
];

/** 可一键载入的原文（供细读模式演示上传/粘贴流程；均为公有领域） */
export const SAMPLE_TEXTS = [
  { id: 'hour', label: 'Chopin《The Story of an Hour》全文', text: STORY_OF_AN_HOUR, title: 'The Story of an Hour' },
  {
    id: 'pp',
    label: 'Austen《Pride and Prejudice》第一章（节选）',
    text: PRIDE_AND_PREJUDICE_OPENING,
    title: 'Pride and Prejudice',
  },
];
