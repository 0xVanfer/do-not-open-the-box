// 盒不扩散条约 · 条款与惩罚措施文本库（简中 / 繁中 / 英文）
// 全部文本均为娱乐性质，不构成任何法律文件。

export const CORE_IDS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'];
// 多人条约额外多一条「多边效力」
export const CORE_IDS_MULTI = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9'];
export const OPTIONAL_IDS = [
  'o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'o7', 'o8',
  'o9', 'o10', 'o11', 'o12', 'o13', 'o14', 'o15', 'o16', 'o17',
];
export const PENALTY_IDS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11', 'p12', 'p13'];

const CORE_META = {
  c1: { no: { 'zh-CN': '第一条', 'zh-TW': '第一條', en: 'Article 1' } },
  c2: { no: { 'zh-CN': '第二条', 'zh-TW': '第二條', en: 'Article 2' } },
  c3: { no: { 'zh-CN': '第三条', 'zh-TW': '第三條', en: 'Article 3' } },
  c4: { no: { 'zh-CN': '第四条', 'zh-TW': '第四條', en: 'Article 4' } },
  c5: { no: { 'zh-CN': '第五条', 'zh-TW': '第五條', en: 'Article 5' } },
  c6: { no: { 'zh-CN': '第六条', 'zh-TW': '第六條', en: 'Article 6' } },
  c7: { no: { 'zh-CN': '第七条', 'zh-TW': '第七條', en: 'Article 7' } },
  c8: { no: { 'zh-CN': '第八条', 'zh-TW': '第八條', en: 'Article 8' } },
  c9: { no: { 'zh-CN': '第九条', 'zh-TW': '第九條', en: 'Article 9' } },
};

const C = {
  'zh-CN': {
    num: ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六'],
    addLabel: '附加',
    penLabel: '罚则',
    core: [
      {
        id: 'c1',
        title: '「盒」之定义',
        text: '缔约各方确认：一切足以定位、指认、还原或推断一方真实身份的信息，均为本条约所称之「盒」，包括真实姓名、联系方式、住所、工作单位、社交账号、相片、声音、行踪、消费记录，以及任何可被串联使用的碎片。盒不必完整，一片碎片亦为一盒。',
        text2: '缔约各方在缔约之前已相互知悉的那部分信息，同样构成本条约所称之盒。它不是「早就知道的」，它是「同样受保护的」。',
      },
      {
        id: 'c2',
        title: '缔约目的与适用范围',
        text: '缔约之目的仅有一项：使各方不得将对方之盒向第三方扩散。',
        text2:
          '本条约不调整缔约各方之间的信息往来。各方相互分享、交换、讨论、共同参与的一切内容，均不在本条约范围之内；缔约方彼此之间不因本条约而产生任何保密义务。换言之：你们之间的事，你们自己管；这份条约只管「往外说」。',
      },
      {
        id: 'c3',
        title: '不扩散义务',
        text: '非经盒之持有人明示同意，缔约方不得以任何形式向任何第三方扩散对方的盒，包括但不限于口述、转述、转发、截图、转存、收录、暗示，以及在酒后、梦话与匿名账号中为之。',
        text2:
          '前项所称「第三方」，包括共同好友、亲属、同事、群聊中的其他成员，以及任何尚未在场之人。',
      },
      {
        id: 'c4',
        title: '不确认、不否认',
        text: '当第三方问及对方的盒时，缔约方应保持外交辞令，可答「不知道」「不太熟」「你问别人」。不得以任何形式的停顿、微笑、眼神飘忽或「嗯……」完成实质确认。',
      },
      {
        id: 'c5',
        title: '无偿原则',
        text: '盒不得被交易。不得以盒换盒、以盒换信息、以盒换人情、以盒换流量、以盒换一杯奶茶。盒不是货币，缔约方之间不存在盒的汇率。',
      },
      {
        id: 'c6',
        title: '技术性防御义务',
        text: '缔约方应采取合理的技术措施，防止盒外泄至第三方，包括但不限于：不将对方信息存于共享文档、不置于公开相册、不导入通讯录后同步至云端、不在群聊中粘贴含对方信息的聊天记录。',
      },
      {
        id: 'c7',
        title: '例外情形',
        text: '下列情形不视为向第三方扩散：（一）法律明文要求；（二）为保护生命安全所必需；（三）盒之持有人已自行公开（俗称「自盒」）。',
        text2: '适用例外情形之一方，应在事后七十二小时内向对方通报。',
      },
      {
        id: 'c8',
        title: '存续与终止',
        text: '本条约自全体缔约方签署完毕之日起生效，直至约定期限届满或依约定终止。条约之终止，不构成对外扩散义务之免除。',
      },
      {
        id: 'c9',
        title: '多边效力',
        text: '本条约项下各缔约方之间的义务彼此独立。某两个缔约方之间的谅解、例外或违约，不影响其余各方原本享有的保护，也不构成对扩散他人之盒的许可。',
        text2: '任一方不得以「别人也说过」为由，主张自己的扩散行为已被默示同意。同意须明示。',
      },
    ],
    optional: [
      {
        id: 'o1',
        title: '表情包豁免条款',
        text: '在完成必要的模糊化处理（打码、变声、剪影）之前提下，允许使用对方的肖像、声音与口头禅制作表情包，并在缔约各方共同所在的群聊中流通。超出该群即失效。',
      },
      {
        id: 'o2',
        title: '「我一个朋友」代称条款',
        text: '允许在第三方场合以「我一个朋友」指代对方，但不得附加任何可被反向搜索的限定词（例如「我一个在XX上班的朋友」）。',
      },
      {
        id: 'o3',
        title: '醉酒豁免条款',
        text: '缔约方在血液酒精含量明显超标状态下所述之内容，不视为故意向第三方扩散，但应于清醒后二十四小时内向对方道歉，并请一顿饭。',
      },
      {
        id: 'o4',
        title: '家属通报豁免条款',
        text: '允许向直系亲属提及对方的存在与大致情况，信息层级仅限于「平安」「在上班」「人挺好的」三档。',
      },
      {
        id: 'o5',
        title: '前任说明豁免条款',
        text: '在有必要说明关系性质时，允许向现任说明与对方的关系类型，但不得展开细节、不得评价、不得比较。',
      },
      {
        id: 'o6',
        title: '群聊提及豁免条款',
        text: '允许多方缔约时，在缔约各方共同所在的群聊中直呼对方昵称进行日常沟通。该群之外的一切场合，本条不适用；群内成员亦不得将群内信息带出该群。',
      },
      {
        id: 'o7',
        title: '商业互吹豁免条款',
        text: '允许在工作、面试、自我介绍等场合引用对方的成就与头衔，但需事先告知，且不得夸大至明显离谱的程度。',
      },
      {
        id: 'o8',
        title: '二十四小时撤回权条款',
        text: '任何一次无意的口头提及，可在二十四小时内宣布撤回。撤回后，目击者有义务配合遗忘；如遗忘失败，参见本条约惩罚措施部分。',
      },
      {
        id: 'o9',
        title: '反向开盒权条款',
        text: '允许对方查看本人的外卖收货地址、常用收货点与骑手评价。此系本人自愿之部分开盒，不视为侵权，亦不构成对本条约其余条款之豁免。',
      },
      {
        id: 'o10',
        title: '社交媒体互关豁免条款',
        text: '允许公开互相关注、点赞、评论并 @ 对方。本条不构成对住址、单位等核心信息之扩散，亦不构成对其他第三方扩散行为的许可。',
      },
      {
        id: 'o11',
        title: '纪念日公示豁免条款',
        text: '在双方约定之纪念日，允许发布合影（须对照片中第三方人脸打码）并配文，配文不超过三十字。',
      },
      {
        id: 'o12',
        title: '沉默到期条款',
        text: '本条约任何形式的终止，均不影响对外保密义务之继续。盒之保质期，长于友谊。',
      },
      {
        id: 'o13',
        title: '单方退约权条款',
        text: '任何一方有权无需理由退出本条约，但应在七十二小时内通知其他缔约方。退约不等于翻脸，亦不等于解除对其他各方之盒的沉默义务。',
      },
      {
        id: 'o14',
        title: '「装傻」条款',
        text: '当被追问而难以作答时，允许使用以下标准话术：「啊？」「是吗」「不知道诶」「你听谁说的」。使用本条款不构成欺骗。',
      },
      {
        id: 'o15',
        title: '群聊缔约条款',
        text: '多方缔约可在缔约各方共同所在的群聊中发起并完成。缔约过程、条约名称与缔约方名单对该群成员可见，不构成扩散；但群成员负有同样的沉默义务，不得以任何形式向群外转述条约内容或缔约方信息。',
      },
      {
        id: 'o16',
        title: '共同社交圈条款',
        text: '允许在缔约各方共同参与的社交圈子里，以「朋友」「一起玩的」之类似是而非的说法指代彼此，不涉及姓名、单位、住址等具体信息。',
      },
      {
        id: 'o17',
        title: '「沉默不等于同意」条款',
        text: '多方共同在场时，任一方不得以「他当时也没反对」为由，推定他人的盒已被默示授权披露。同意须明示，沉默只是沉默。',
      },
    ],
    penalties: [
      { id: 'p1', title: '奶茶赎罪券', text: '请对方一杯大杯奶茶，去冰，加料自选，当场兑现，不得以「下次」抵扣。' },
      { id: 'p2', title: '全文朗读', text: '在双方共同在场的场合，以不小于正常音量朗读本条约全文，须录像为证。' },
      { id: 'p3', title: '闹钟苦役', text: '连续七日担任对方之晨间闹钟，误差不得超过五分钟，被按掉须立刻重拨。' },
      { id: 'p4', title: '朋友圈三日', text: '连续三日发布对方指定之文案，不得设置分组可见，不得删除，不得附加任何说明。' },
      {
        id: 'p5',
        title: '请客一顿',
        text: '请对方吃一顿饭，餐厅由对方指定。',
        params: [{ key: 'amount', label: '人均不低于（元）', default: '150', type: 'number' }],
      },
      { id: 'p6', title: '才艺表演', text: '当场表演一个节目，时长不少于九十秒。不得以「我什么都不会」为由拒绝。' },
      { id: 'p7', title: '三百字小作文', text: '为对方撰写不少于三百字之赞美文，发布至双方共同所在之群聊，须真情实感，不得复制粘贴网络文案。' },
      { id: 'p8', title: '游戏苦役', text: '在对方指定之游戏中担任一周免费辅助，随叫随到，不得挂机，不得抱怨。' },
      { id: 'p9', title: '公开认罪', text: '允许对方在自己任意一条社交动态下留言「我错了」，且本人不得删除该条留言。' },
      { id: 'p10', title: '全年优先权', text: '自违约之日起一年内，对方提出之合理请求，不得连续三次拒绝。' },
      {
        id: 'p11',
        title: '物资赔偿',
        text: '赔偿等值物品，由对方指定。',
        params: [{ key: 'amount', label: '价值（元）', default: '100', type: 'number' }],
      },
      { id: 'p12', title: '加签附加条款', text: '违约方须无条件接受对方新提出之三条附加条款，且不得讨价还价。' },
      { id: 'p13', title: '群内公示道歉', text: '在缔约各方共同所在的群聊中发布道歉一条并 @ 被违约方，不得撤回、不得删除、不得设置分组可见。' },
    ],
    secrecy: {
      public: { label: '公开', desc: '任何人可在公示墙上看到' },
      internal: { label: '内部', desc: '仅缔约方与持链接者可见' },
      top: { label: '绝密', desc: '未用印者的昵称以匿名显示' },
    },
    duration: {
      forever: { label: '永久有效' },
      y1: { label: '有效期一年' },
      y3: { label: '有效期三年' },
      until_betrayal: { label: '直至一方违约' },
      custom: { label: '自定义' },
    },
    status: {
      draft: { label: '起草中', tone: 'muted' },
      recruiting: { label: '招募缔约方', tone: 'info' },
      active: { label: '已生效', tone: 'ok' },
      disputed: { label: '争议中', tone: 'danger' },
      ended: { label: '已终止', tone: 'muted' },
    },
  },

  'zh-TW': {
    num: ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六'],
    addLabel: '附加',
    penLabel: '罰則',
    core: [
      {
        id: 'c1',
        title: '「盒」之定義',
        text: '締約各方確認：一切足以定位、指認、還原或推斷一方真實身分的資訊，均為本條約所稱之「盒」，包括真實姓名、聯絡方式、住所、工作單位、社群帳號、相片、聲音、行蹤、消費紀錄，以及任何可被串聯使用的碎片。盒不必完整，一片碎片亦為一盒。',
        text2: '締約各方在締約之前已相互知悉的那部分資訊，同樣構成本條約所稱之盒。它不是「早就知道的」，它是「同樣受保護的」。',
      },
      {
        id: 'c2',
        title: '締約目的與適用範圍',
        text: '締約之目的僅有一項：使各方不得將對方之盒向第三方擴散。',
        text2:
          '本條約不調整締約各方之間的資訊往來。各方相互分享、交換、討論、共同參與的一切內容，均不在本條約範圍之內；締約方彼此之間不因本條約而產生任何保密義務。換言之：你們之間的事，你們自己管；這份條約只管「往外說」。',
      },
      {
        id: 'c3',
        title: '不擴散義務',
        text: '非經盒之持有人明示同意，締約方不得以任何形式向任何第三方擴散對方的盒，包括但不限於口述、轉述、轉發、截圖、轉存、收錄、暗示，以及在酒後、夢話與匿名帳號中為之。',
        text2: '前項所稱「第三方」，包括共同好友、親屬、同事、群組中的其他成員，以及任何尚未在場之人。',
      },
      {
        id: 'c4',
        title: '不確認、不否認',
        text: '當第三方問及對方的盒時，締約方應保持外交辭令，可答「不知道」「不太熟」「你問別人」。不得以任何形式的停頓、微笑、眼神飄忽或「嗯……」完成實質確認。',
      },
      {
        id: 'c5',
        title: '無償原則',
        text: '盒不得被交易。不得以盒換盒、以盒換資訊、以盒換人情、以盒換流量、以盒換一杯奶茶。盒不是貨幣，締約方之間不存在盒的匯率。',
      },
      {
        id: 'c6',
        title: '技術性防禦義務',
        text: '締約方應採取合理的技術措施，防止盒外洩至第三方，包括但不限於：不將對方資訊存於共享文件、不置於公開相簿、不匯入通訊錄後同步至雲端、不在群組中貼上含對方資訊的聊天紀錄。',
      },
      {
        id: 'c7',
        title: '例外情形',
        text: '下列情形不視為向第三方擴散：（一）法律明文要求；（二）為保護生命安全所必需；（三）盒之持有人已自行公開（俗稱「自盒」）。',
        text2: '適用例外情形之一方，應於事後七十二小時內向對方通報。',
      },
      {
        id: 'c8',
        title: '存續與終止',
        text: '本條約自全體締約方簽署完畢之日起生效，直至約定期限屆滿或依約定終止。條約之終止，不構成對外擴散義務之免除。',
      },
      {
        id: 'c9',
        title: '多邊效力',
        text: '本條約項下各締約方之間的義務彼此獨立。某兩個締約方之間的諒解、例外或違約，不影響其餘各方原本享有的保護，也不構成對擴散他人之盒的許可。',
        text2: '任一方不得以「別人也說過」為由，主張自己的擴散行為已被默示同意。同意須明示。',
      },
    ],
    optional: [
      {
        id: 'o1',
        title: '表情包豁免條款',
        text: '在完成必要的模糊化處理（打碼、變聲、剪影）之前提下，允許使用對方的肖像、聲音與口頭禪製作表情包，並在締約各方共同所在的群組中流通。超出該群即失效。',
      },
      {
        id: 'o2',
        title: '「我一個朋友」代稱條款',
        text: '允許在第三方場合以「我一個朋友」指代對方，但不得附加任何可被反向搜尋的限定詞（例如「我一個在XX上班的朋友」）。',
      },
      {
        id: 'o3',
        title: '醉酒豁免條款',
        text: '締約方在血液酒精含量明顯超標狀態下所述之內容，不視為故意向第三方擴散，但應於清醒後二十四小時內向對方道歉，並請一頓飯。',
      },
      {
        id: 'o4',
        title: '家屬通報豁免條款',
        text: '允許向直系親屬提及對方之存在與大致情況，資訊層級僅限於「平安」「在上班」「人挺好的」三檔。',
      },
      {
        id: 'o5',
        title: '前任說明豁免條款',
        text: '在有必要說明關係性質時，允許向現任說明與對方的關係類型，但不得展開細節、不得評價、不得比較。',
      },
      {
        id: 'o6',
        title: '群組提及豁免條款',
        text: '允許多方締約時，在締約各方共同所在的群組中直呼對方暱稱進行日常溝通。該群之外的一切場合，本條不適用；群內成員亦不得將群內資訊帶出該群。',
      },
      {
        id: 'o7',
        title: '商業互吹豁免條款',
        text: '允許在工作、面試、自我介紹等場合引用對方的成就與頭銜，但需事先告知，且不得誇大至明顯離譜的程度。',
      },
      {
        id: 'o8',
        title: '二十四小時撤回權條款',
        text: '任何一次無意的口頭提及，可在二十四小時內宣布撤回。撤回後，目擊者有義務配合遺忘；如遺忘失敗，參見本條約懲罰措施部分。',
      },
      {
        id: 'o9',
        title: '反向開盒權條款',
        text: '允許對方查看本人的外送收貨地址、常用收貨點與外送員評價。此係本人自願之部分開盒，不視為侵權，亦不構成對本條約其餘條款之豁免。',
      },
      {
        id: 'o10',
        title: '社群互關豁免條款',
        text: '允許公開互相追蹤、按讚、留言並 @ 對方。本條不構成對住址、單位等核心資訊之擴散，亦不構成對其他第三方擴散行為之許可。',
      },
      {
        id: 'o11',
        title: '紀念日公示豁免條款',
        text: '在雙方約定之紀念日，允許發布合照（須對照片中第三方人臉打碼）並配文，配文不超過三十字。',
      },
      {
        id: 'o12',
        title: '沉默到期條款',
        text: '本條約任何形式的終止，均不影響對外保密義務之繼續。盒之保存期限，長於友誼。',
      },
      {
        id: 'o13',
        title: '單方退約權條款',
        text: '任何一方有權無需理由退出本條約，但應於七十二小時內通知其他締約方。退約不等於翻臉，亦不等於解除對其他各方之盒的沉默義務。',
      },
      {
        id: 'o14',
        title: '「裝傻」條款',
        text: '當被追問而難以作答時，允許使用以下標準話術：「啊？」「是嗎」「不知道欸」「你聽誰說的」。使用本條款不構成欺騙。',
      },
      {
        id: 'o15',
        title: '群組締約條款',
        text: '多方締約可在締約各方共同所在的群組中發起並完成。締約過程、條約名稱與締約方名單對該群成員可見，不構成擴散；但群成員負有同樣的沉默義務，不得以任何形式向群外轉述條約內容或締約方資訊。',
      },
      {
        id: 'o16',
        title: '共同社交圈條款',
        text: '允許在締約各方共同參與的社交圈子裡，以「朋友」「一起玩的」之類似是而非的說法指代彼此，不涉及姓名、單位、住址等具體資訊。',
      },
      {
        id: 'o17',
        title: '「沉默不等於同意」條款',
        text: '多方共同在場時，任一方不得以「他當時也沒反對」為由，推定他人的盒已被默示授權揭露。同意須明示，沉默只是沉默。',
      },
    ],
    penalties: [
      { id: 'p1', title: '奶茶贖罪券', text: '請對方一杯大杯奶茶，去冰，加料自選，當場兌現，不得以「下次」抵扣。' },
      { id: 'p2', title: '全文朗讀', text: '在雙方共同在場的場合，以不小於正常音量朗讀本條約全文，須錄影為證。' },
      { id: 'p3', title: '鬧鐘苦役', text: '連續七日擔任對方之晨間鬧鐘，誤差不得超過五分鐘，被按掉須立刻重撥。' },
      { id: 'p4', title: '社群三日', text: '連續三日發布對方指定之文案，不得設定特定對象可見，不得刪除，不得附加任何說明。' },
      {
        id: 'p5',
        title: '請客一頓',
        text: '請對方吃一頓飯，餐廳由對方指定。',
        params: [{ key: 'amount', label: '每人平均不低於（元）', default: '150', type: 'number' }],
      },
      { id: 'p6', title: '才藝表演', text: '當場表演一個節目，時長不少於九十秒。不得以「我什麼都不會」為由拒絕。' },
      { id: 'p7', title: '三百字小作文', text: '為對方撰寫不少於三百字之讚美文，發布至雙方共同所在之群組，須真情實感，不得複製貼上網路文案。' },
      { id: 'p8', title: '遊戲苦役', text: '在對方指定之遊戲中擔任一週免費輔助，隨叫隨到，不得掛機，不得抱怨。' },
      { id: 'p9', title: '公開認罪', text: '允許對方在自己任意一則社群動態下留言「我錯了」，且本人不得刪除該則留言。' },
      { id: 'p10', title: '全年優先權', text: '自違約之日起一年內，對方提出之合理請求，不得連續三次拒絕。' },
      {
        id: 'p11',
        title: '物資賠償',
        text: '賠償等值物品，由對方指定。',
        params: [{ key: 'amount', label: '價值（元）', default: '100', type: 'number' }],
      },
      { id: 'p12', title: '加簽附加條款', text: '違約方須無條件接受對方新提出之三條附加條款，且不得討價還價。' },
      { id: 'p13', title: '群組公示道歉', text: '在締約各方共同所在的群組中發布道歉一則並 @ 被違約方，不得撤回、不得刪除、不得設定特定對象可見。' },
    ],
    secrecy: {
      public: { label: '公開', desc: '任何人可在公示牆上看到' },
      internal: { label: '內部', desc: '僅締約方與持連結者可見' },
      top: { label: '絕密', desc: '未用印者的暱稱以匿名顯示' },
    },
    duration: {
      forever: { label: '永久有效' },
      y1: { label: '有效期一年' },
      y3: { label: '有效期三年' },
      until_betrayal: { label: '直至一方違約' },
      custom: { label: '自訂' },
    },
    status: {
      draft: { label: '起草中', tone: 'muted' },
      recruiting: { label: '招募締約方', tone: 'info' },
      active: { label: '已生效', tone: 'ok' },
      disputed: { label: '爭議中', tone: 'danger' },
      ended: { label: '已終止', tone: 'muted' },
    },
  },

  en: {
    num: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16'],
    addLabel: 'Additional',
    penLabel: 'Penalty',
    core: [
      {
        id: 'c1',
        title: 'What counts as a Box',
        text: 'The parties agree that a “Box” is any information that can locate, identify, reconstruct or infer someone\u2019s real identity — legal name, contact details, home address, employer, social accounts, photographs, voice, whereabouts, purchase history, or any fragment that could be combined with others to do the same. A Box does not have to be complete. A single fragment is a Box.',
        text2:
          'Whatever the parties already knew about each other before signing is a Box too. It is not “already out there”; it is “protected all the same”.',
      },
      {
        id: 'c2',
        title: 'Purpose and scope',
        text: 'This treaty has exactly one purpose: that no party passes on another party\u2019s Box to a third party.',
        text2:
          'This treaty does not govern anything the parties do between themselves. Sharing, trading, discussing or doing things together among the signatories is entirely outside its scope, and creates no confidentiality duty between them. In short: what happens between you is yours; this treaty is only about telling other people.',
      },
      {
        id: 'c3',
        title: 'Non-proliferation',
        text: 'Without the Box-holder\u2019s explicit consent, no party may pass on another party\u2019s Box to any third party in any form — by speaking, retelling, forwarding, screenshotting, saving, filing, implying — including while drunk, half asleep, or on an anonymous account.',
        text2:
          '“Third party” means mutual friends, relatives, colleagues, other members of a group chat, and anyone who is not in the room.',
      },
      {
        id: 'c4',
        title: 'Neither confirm nor deny',
        text: 'When a third party asks about someone else\u2019s Box, a party shall stay diplomatic: “no idea”, “we are not that close”, “ask someone else”. No pause, smile, glance or drawn-out “hmm” may be used to confirm anything in substance.',
      },
      {
        id: 'c5',
        title: 'Nothing to trade',
        text: 'A Box is not currency. No party may trade a Box for another Box, for information, for a favour, for attention, or for one bubble tea. There is no exchange rate between Boxes.',
      },
      {
        id: 'c6',
        title: 'Technical precautions',
        text: 'Parties shall take reasonable technical precautions so that a Box cannot leak to a third party: not storing it in shared documents or public albums, not importing it into contacts and letting it sync to the cloud, not pasting chat logs containing it into group chats.',
      },
      {
        id: 'c7',
        title: 'Exceptions',
        text: 'The following do not count as passing something on: (a) the law requires it; (b) it is necessary to protect life or safety; (c) the Box-holder has published it themselves.',
        text2: 'A party relying on an exception shall inform the others within seventy-two hours.',
      },
      {
        id: 'c8',
        title: 'Term and ending',
        text: 'This treaty takes effect when every party has signed, and lasts until the agreed term expires or it is ended as agreed. Ending the treaty does not end the duty not to tell third parties.',
      },
      {
        id: 'c9',
        title: 'Effect between multiple parties',
        text: 'The obligations under this treaty are independent between parties. An understanding, an exception or a breach between any two parties does not reduce the protection the others enjoy, and does not license passing on anyone else\u2019s Box.',
        text2:
          'No party may argue that a leak was implicitly permitted because \u201csomeone else said it too\u201d. Consent has to be explicit.',
      },
    ],
    optional: [
      {
        id: 'o1',
        title: 'Meme exemption',
        text: 'Once proper blurring is applied (pixelation, pitch-shift, silhouette), a party may use the other\u2019s likeness, voice or catchphrases to make memes and circulate them inside a group chat that all parties belong to. Outside that group, this clause does not apply.',
      },
      {
        id: 'o2',
        title: '“A friend of mine” clause',
        text: 'A party may refer to the other as “a friend of mine” in front of third parties, but may not add any qualifier that makes them searchable — “a friend of mine who works at X” is not allowed.',
      },
      {
        id: 'o3',
        title: 'Drunk exemption',
        text: 'Anything said while clearly over the limit does not count as a deliberate leak, but the party must apologise within twenty-four hours of sobering up and buy dinner.',
      },
      {
        id: 'o4',
        title: 'Family briefing exemption',
        text: 'A party may mention the other\u2019s existence and general situation to immediate family, at three levels of detail only: “they are fine”, “they are at work”, “they seem nice”.',
      },
      {
        id: 'o5',
        title: 'Ex-partner clarification exemption',
        text: 'Where the nature of the relationship must be explained, a party may tell a current partner what kind of relationship it was — without details, without judgement, without comparison.',
      },
      {
        id: 'o6',
        title: 'Group chat mention exemption',
        text: 'In a multi-party treaty, parties may address each other by nickname in the group chat they all share. This clause does not apply anywhere else, and group members may not carry anything said there outside the group.',
      },
      {
        id: 'o7',
        title: 'Professional hype exemption',
        text: 'A party may cite the other\u2019s achievements and titles at work, in interviews or in introductions, provided they are told in advance and nothing is exaggerated into obvious nonsense.',
      },
      {
        id: 'o8',
        title: 'Twenty-four-hour retraction',
        text: 'Any accidental spoken mention may be retracted within twenty-four hours. Bystanders are then obliged to help forget it. If they fail, see the penalties section.',
      },
      {
        id: 'o9',
        title: 'Voluntary partial disclosure',
        text: 'A party may let the other see their delivery addresses, usual drop-off points and courier ratings. This is a voluntary partial opening of one\u2019s own Box, and does not waive any other clause of this treaty.',
      },
      {
        id: 'o10',
        title: 'Public mutual-follow exemption',
        text: 'Parties may follow, like, comment on and tag each other publicly. This does not authorise disclosing addresses, employers or other core details, nor does it authorise telling anyone else.',
      },
      {
        id: 'o11',
        title: 'Anniversary post exemption',
        text: 'On an agreed anniversary a party may post a photo together (faces of non-parties must be covered) with a caption of no more than thirty characters.',
      },
      {
        id: 'o12',
        title: 'Silence outlives the treaty',
        text: 'Ending this treaty in any manner does not end the duty of silence towards outsiders. A Box keeps longer than a friendship.',
      },
      {
        id: 'o13',
        title: 'Unilateral withdrawal',
        text: 'Any party may withdraw for any reason or none, but must tell the others within seventy-two hours. Withdrawing is not a falling-out, and does not release anyone from staying silent about the others\u2019 Boxes.',
      },
      {
        id: 'o14',
        title: 'Playing dumb',
        text: 'When pressed and stuck, a party may use the standard repertoire: “Huh?”, “Really?”, “No idea”, “Who told you that?”. Using this clause is not lying.',
      },
      {
        id: 'o15',
        title: 'Signing in a group chat',
        text: 'A multi-party treaty may be drafted and signed inside a group chat that all parties belong to. The process, the title and the list of parties are visible to that group and do not count as a leak — but every member of that group owes the same silence, and may not repeat the treaty or the parties\u2019 details outside it.',
      },
      {
        id: 'o16',
        title: 'Shared social circle',
        text: 'Inside a social circle that all parties belong to, they may refer to each other in vague terms — “a friend”, “someone I hang out with” — as long as no names, employers, addresses or other specifics are given.',
      },
      {
        id: 'o17',
        title: 'Silence is not consent',
        text: 'When several parties are present, none of them may treat someone else’s silence as permission to disclose their Box. Consent must be explicit; silence is only silence.',
      },
    ],
    penalties: [
      {
        id: 'p1',
        title: 'Bubble tea indemnity',
        text: 'Buy the other party one large bubble tea — less ice, toppings of their choosing — delivered on the spot. “Next time” does not count as payment.',
      },
      {
        id: 'p2',
        title: 'Read it out loud',
        text: 'Read this entire treaty aloud in the other party\u2019s presence, at no less than normal speaking volume. Video required as evidence.',
      },
      {
        id: 'p3',
        title: 'Alarm-clock duty',
        text: 'Serve as the other party\u2019s morning alarm for seven days straight. No more than five minutes off schedule. If dismissed, call again immediately.',
      },
      {
        id: 'p4',
        title: 'Three days of posting',
        text: 'Post whatever the other party writes, three days in a row. No audience restrictions, no deletions, no added explanation.',
      },
      {
        id: 'p5',
        title: 'Buy them dinner',
        text: 'Buy the other party dinner. They choose the restaurant.',
        params: [{ key: 'amount', label: 'At least, per person', default: '150', type: 'number' }],
      },
      {
        id: 'p6',
        title: 'A performance',
        text: 'Perform something on the spot, at least ninety seconds long. “I can\u2019t do anything” is not an acceptable answer.',
      },
      {
        id: 'p7',
        title: 'A 300-word tribute',
        text: 'Write at least three hundred words in praise of the other party and post it in a group you both belong to. It must be sincere. Copy-pasting is forbidden.',
      },
      {
        id: 'p8',
        title: 'Game support duty',
        text: 'Play support for the other party in a game of their choosing for one week. Come when called. Do not idle. Do not complain.',
      },
      {
        id: 'p9',
        title: 'Public confession',
        text: 'The other party may leave “I was wrong” under any post of yours, and you may not delete it.',
      },
      {
        id: 'p10',
        title: 'A year of priority',
        text: 'For one year from the breach, you may not refuse three reasonable requests from the other party in a row.',
      },
      {
        id: 'p11',
        title: 'Compensation in kind',
        text: 'Compensate with something of equivalent value, chosen by the other party.',
        params: [{ key: 'amount', label: 'Value', default: '100', type: 'number' }],
      },
      {
        id: 'p12',
        title: 'Countersign anything',
        text: 'The breaching party must accept three additional clauses of the other party\u2019s choosing without negotiating.',
      },
      {
        id: 'p13',
        title: 'Apology in the group',
        text: 'Post an apology in the group chat all parties share and @ the wronged party. It may not be withdrawn, deleted, or limited to a smaller audience.',
      },
    ],
    secrecy: {
      public: { label: 'Public', desc: 'anyone can see it on the public roll' },
      internal: { label: 'Internal', desc: 'only parties and holders of the link' },
      top: { label: 'Top secret', desc: 'unsigned parties stay anonymous' },
    },
    duration: {
      forever: { label: 'No expiry' },
      y1: { label: 'One year' },
      y3: { label: 'Three years' },
      until_betrayal: { label: 'Until someone breaks it' },
      custom: { label: 'Custom' },
    },
    status: {
      draft: { label: 'Drafting', tone: 'muted' },
      recruiting: { label: 'Open for parties', tone: 'info' },
      active: { label: 'In force', tone: 'ok' },
      disputed: { label: 'Disputed', tone: 'danger' },
      ended: { label: 'Ended', tone: 'muted' },
    },
  },
};

export function getContent(locale) {
  return C[locale] || C['zh-CN'];
}

export function coreClauses(locale) {
  return getContent(locale).core.map((c) => ({ ...c, no: (CORE_META[c.id] && CORE_META[c.id].no[locale]) || c.id }));
}

export function optionalClauses(locale) {
  return getContent(locale).optional;
}

export function penalties(locale) {
  return getContent(locale).penalties;
}

export function secrecyMap(locale) {
  return getContent(locale).secrecy;
}

export function durationMap(locale) {
  return getContent(locale).duration;
}

export function statusMap(locale) {
  return getContent(locale).status;
}

export function findClause(locale, id) {
  const c = getContent(locale);
  const core = c.core.find((x) => x.id === id);
  if (core) return { ...core, no: (CORE_META[id] && CORE_META[id].no[locale]) || id };
  return c.optional.find((x) => x.id === id) || null;
}

export function findPenalty(locale, id) {
  return getContent(locale).penalties.find((p) => p.id === id) || null;
}

export function numWord(locale, n) {
  const c = getContent(locale);
  return c.num[n - 1] || String(n);
}

/** 序号词表，供前端动态重编号使用 */
export function numWords(locale) {
  return getContent(locale).num.slice(0, 99);
}

export function addLabel(locale) {
  return getContent(locale).addLabel;
}

export function penLabel(locale) {
  return getContent(locale).penLabel;
}

/* ------------------------- 双人 / 多人 适用范围 -------------------------
   未出现在下表里的条款，两类条约都适用。 */

const CORE_SCOPE = {
  c9: 'multi',
};

const OPTIONAL_SCOPE = {
  o2: 'pair',
  o4: 'pair',
  o5: 'pair',
  o9: 'pair',
  o11: 'pair',
  o6: 'multi',
  o15: 'multi',
  o16: 'multi',
  o17: 'multi',
};

const PENALTY_SCOPE = {
  p3: 'pair',
  p8: 'pair',
  p7: 'multi',
  p13: 'multi',
};

export function scopeOf(id) {
  return CORE_SCOPE[id] || OPTIONAL_SCOPE[id] || PENALTY_SCOPE[id] || 'both';
}

/** 无论是否设置固定人数，任何条约的人数硬上限 */
export const MEMBER_HARD_CAP = 99;

/**
 * treaties.capacity 的含义：
 *   2      —— 双人条约（等价于「创建时固定了 2 个人」）
 *   3..99  —— 多人条约，创建时设置了固定人数上限
 *   0      —— 多人条约，创建时没有设置固定人数，只受 MEMBER_HARD_CAP 约束
 */
export function isPair(capacity) {
  return Number(capacity) === 2;
}

/** 创建时是否设置了固定人数 */
export function hasFixedCap(capacity) {
  return Number(capacity) > 0;
}

/** 该条约实际生效的人数上限 */
export function memberCapOf(capacity) {
  const n = Number(capacity);
  return n > 0 ? Math.min(n, MEMBER_HARD_CAP) : MEMBER_HARD_CAP;
}

function fitScope(list, capacity) {
  const pair = isPair(capacity);
  return list.filter((x) => {
    const sc = scopeOf(x.id);
    return sc === 'both' || (pair ? sc === 'pair' : sc === 'multi');
  });
}

/** 该人数口径下应当写入的核心条款 id */
export function coreIdsFor(capacity) {
  return isPair(capacity) ? CORE_IDS.slice() : CORE_IDS_MULTI.slice();
}

/** 该人数口径下可选的可选条款 */
export function optionalFor(locale, capacity) {
  return fitScope(getContent(locale).optional, capacity);
}

/** 该人数口径下可选的罚则 */
export function penaltiesFor(locale, capacity) {
  return fitScope(getContent(locale).penalties, capacity);
}

// 兼容旧引用
export const CORE_CLAUSES = C['zh-CN'].core.map((c) => ({ ...c, no: CORE_META[c.id].no['zh-CN'] }));
export const OPTIONAL_CLAUSES = C['zh-CN'].optional;
export const PENALTIES = C['zh-CN'].penalties;
export const SECRECY = C['zh-CN'].secrecy;
export const DURATION = C['zh-CN'].duration;
export const STATUS = C['zh-CN'].status;
