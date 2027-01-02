export const ASSESSMENT_STORAGE_KEY = 'kototoeic_assessment_v1'

export const ASSESSMENT_SEED_REVIEWS = {
  seedId: 'assess-2027-01-02',
  words: [
    {
      word: 'promptly',
      partOfSpeech: 'adv.',
      meaning: '迅速地、準時地、立刻',
      example:
        'All employees must submit their travel expense reports promptly by Friday afternoon.',
      exampleZh: '所有員工必須在週五下午前準時提交差旅費報銷單。',
      tip: '能力測驗第 1 題錯題：副詞修飾動詞 submit，常與 promptly reply / respond / submit 搭配。',
    },
    {
      word: 'promptness',
      partOfSpeech: 'n.',
      meaning: '迅速、準時、敏捷',
      example: 'We appreciate your promptness in returning the signed contract.',
      exampleZh: '我們感謝您迅速寄回已簽署的合約。',
      tip: '能力測驗第 1 題錯題：-ness 為名詞字尾，不可直接修飾動詞。',
    },
    {
      word: 'warranty',
      partOfSpeech: 'n.',
      meaning: '保固、保修、保證書',
      example:
        'The warranty covers all replacement parts, provided that the appliance has been used according to the manual.',
      exampleZh: '只要該電器依說明書使用，保固即涵蓋所有替換零件。',
      tip: '能力測驗第 9 題錯題：多益高頻商務字，常見搭配 under warranty（在保固期內）。',
    },
    {
      word: 'appliance',
      partOfSpeech: 'n.',
      meaning: '電器、家用器具、裝置',
      example:
        'The warranty covers all replacement parts, provided that the appliance has been used according to the manual.',
      exampleZh: '只要該電器依說明書使用，保固即涵蓋所有替換零件。',
      tip: '能力測驗第 9 題錯題：指家用或辦公電器（如 kitchen / household appliance）。',
    },
    {
      word: 'unobstructed',
      partOfSpeech: 'adj.',
      meaning: '無阻礙的、暢通無阻的',
      example:
        'However, technicians will still need unobstructed access to all workstations.',
      exampleZh: '然而，技術人員仍需要無阻礙地接觸所有工作站。',
      tip: '能力測驗第 12 題錯題：字根 obstruct（阻礙）+ un-（無），常修飾 access / view。',
    },
    {
      word: 'workstation',
      partOfSpeech: 'n.',
      meaning: '工作站、個人辦公桌區',
      example:
        'However, technicians will still need unobstructed access to all workstations.',
      exampleZh: '然而，技術人員仍需要無阻礙地接觸所有工作站。',
      tip: '能力測驗第 12 題錯題：辦公室公告與 IT 類文章常見詞彙。',
    },
  ],
  phrases: [
    {
      id: 'phr-provided-that',
      phrase: 'provided that',
      meaning: '只要、在……的條件下（= on condition that）',
      example:
        'The warranty covers all replacement parts, provided that the appliance has been used according to the manual.',
      exampleZh: '只要該電器依說明書使用，保固即涵蓋所有替換零件。',
      tip: '能力測驗第 9 題錯題：多益 750+ 高頻條件連接詞，後接完整子句。',
    },
    {
      id: 'phr-on-schedule',
      phrase: 'on schedule',
      meaning: '如期、按預定時間（= as scheduled）',
      example:
        'Although the heavy rain delayed the morning shipment, all customer orders were delivered on schedule.',
      exampleZh: '雖然大雨延誤了早上的貨運，所有客戶訂單仍如期送達。',
      tip: '能力測驗第 3 題錯題：多益物流與專案類高頻片語，反義為 behind schedule（進度落後）。',
    },
  ],
}

export const ASSESSMENT_TESTS = [
  {
    id: 'assess-2027-01-02',
    title: '第 1 回：2027/01/02 英文能力診斷測驗',
    shortLabel: '第 1 回（2027/01/02）',
    date: '2027-01-02',
    targetRange: '730～855 分（藍色證書）',
    baselineNote: '去年學測均標、多益 645 分（聽力 375 ／ 閱讀 270）',
    initialAnswers: {
      'a1-q1': 2,
      'a1-q2': 3,
      'a1-q3': 1,
      'a1-q4': 0,
      'a1-q5': 1,
      'a1-q6': 2,
      'a1-q7': 3,
      'a1-q8': 1,
      'a1-q9': 3,
      'a1-q10': 0,
      'a1-q11': 1,
      'a1-q12': 0,
      'a1-q13': 0,
      'a1-q14': 2,
      'a1-q15': 2,
      'a1-q16': 1,
      'a1-q17': 1,
      'a1-q18': 2,
      'a1-q19': 1,
      'a1-q20': 2,
    },
    initialWrongIds: ['a1-q1', 'a1-q3', 'a1-q7', 'a1-q9', 'a1-q12'],
    passages: {
      'p6-lighting': {
        id: 'p6-lighting',
        part: 'part6',
        badge: 'Part 6 短文填空（第 11～14 題）',
        title: 'Notice: Office Lighting Upgrade',
        paragraphs: [
          'Starting Monday, March 15, the facilities team will begin replacing the overhead lighting fixtures on the fourth and fifth floors with energy-efficient LED panels. The installation is expected to take three days and will be conducted after regular business hours to avoid _______ (11) daily operations.',
          '_______ (12). Employees working on those floors are asked to clear their desks of loose papers and cover their computer monitors before leaving each evening.',
          '_______ (13) the project is completed, the new system is projected to reduce our building\'s electricity consumption by nearly 30 percent. We appreciate your _______ (14) during this brief upgrade period.',
        ],
        translation:
          '自 3 月 15 日（星期一）起，設施團隊將開始把四樓與五樓的天花板燈具更換為節能 LED 面板。安裝工程預計耗時三天，並將於正常上班時間以外進行，以避免干擾日常運作。\n\n然而，技術人員仍需要無阻礙地接觸所有工作站。請在這些樓層辦公的員工每天下班前清空桌上的散落文件，並將電腦螢幕蓋好。\n\n一旦工程完工，新系統預計可降低本大樓近 30% 的用電量。我們感謝您在這段簡短升級期間的配合。',
      },
      'p7-catering': {
        id: 'p7-catering',
        part: 'part7',
        badge: 'Part 7 閱讀理解 · 第一篇（第 15～16 題）',
        title: 'Text Message Chain',
        paragraphs: [
          'Daniel Park (9:12 A.M.): Hi Maya, did the catering company confirm the delivery time for today\'s workshop?',
          'Maya Chen (9:15 A.M.): Yes, they just called. They\'ll arrive at 11:30 A.M. instead of 11:00 A.M. because of road construction near Main Street.',
          'Daniel Park (9:17 A.M.): That\'s still fine—our lunch break doesn\'t start until noon. Did you remember to add the five vegetarian meals we requested yesterday?',
          'Maya Chen (9:19 A.M.): I checked the revised invoice, and all five are listed. I\'ll meet the driver at the loading dock at 11:30 so they don\'t get held up at security.',
        ],
        translation:
          'Daniel Park（上午 9:12）：嗨 Maya，外燴公司確認今天工作坊的送餐時間了嗎？\nMaya Chen（上午 9:15）：確認了，他們剛打來。因為 Main Street 附近有道路施工，他們會改在上午 11:30 抵達，而不是 11:00。\nDaniel Park（上午 9:17）：那沒問題——我們中午 12 點才午休。你記得加上昨天要求的五份素食餐點了嗎？\nMaya Chen（上午 9:19）：我確認過修改後的發票，五份都列在上面了。我 11:30 會到裝卸貨區接司機，免得他們在警衛室被耽擱。',
      },
      'p7-fitness': {
        id: 'p7-fitness',
        part: 'part7',
        badge: 'Part 7 閱讀理解 · 第二篇（第 17～20 題）',
        title: 'E-mail: Upcoming Changes to Studio Class Bookings',
        meta: [
          'To: All Harborview Fitness Members',
          'From: Member Services',
          'Date: October 8',
          'Subject: Upcoming Changes to Studio Class Bookings',
        ],
        paragraphs: [
          'Dear Member,',
          'Over the past six months, attendance in our evening yoga and cycling classes has grown considerably. While we are delighted to see so many members staying active, frequent last-minute cancellations have prevented waitlisted members from securing spots.',
          'Beginning November 1, Harborview Fitness will introduce an updated booking policy through our mobile app. Members may reserve a class up to seven days in advance. If your plans change, please cancel your reservation at least four hours before the class begins. Cancellations made within four hours of a class—or failure to attend—will result in a $10 fee charged to the account on file.',
          'Please note that this policy applies only to group studio classes; access to the main weight room and swimming pool remains unrestricted and requires no reservation. Additionally, members who hold a Platinum Annual Pass are entitled to two penalty-free late cancellations per month.',
          'To help everyone adjust to the new system, no fees will be charged during the first two weeks of November. If you have any questions regarding your membership tier, please stop by the front desk or reply directly to this e-mail.',
          'Warm regards, Harborview Fitness Management',
        ],
        translation:
          '親愛的會員：\n過去六個月來，晚間瑜珈與飛輪課程的出席人數大幅成長。我們很高興看到這麼多會員保持運動習慣，但頻繁的臨時取消讓候補會員無法順利補位。\n\n自 11 月 1 日起，Harborview Fitness 將透過手機 App 實施新版預約規定。會員最多可於開課前七天預約課程；若行程有變，請至少於開課前四小時取消。於開課前四小時內取消或未出席者，將從登記帳戶收取 10 美元費用。\n\n請注意，此規定僅適用於團體教室課程；主要重訓區與游泳池仍不設限且無需預約。此外，持有白金年票的會員每月享有兩次免罰款延遲取消權益。\n\n為協助大家適應新制，11 月前兩週不會收取任何費用。若您對會員等級有任何疑問，請洽櫃台或直接回覆此信。',
      },
    },
    questions: [
      {
        id: 'a1-q1',
        number: 1,
        part: 'part5',
        categoryLabel: '詞性判斷',
        level: '600',
        sentence:
          'All employees must submit their travel expense reports _______ by Friday afternoon.',
        options: ['prompt', 'promptly', 'promptness', 'prompted'],
        answerIndex: 1,
        optionBreakdown: [
          { pos: 'adj./v.', meaning: '迅速的；促使' },
          { pos: 'adv.', meaning: '迅速地、準時地' },
          { pos: 'n.', meaning: '迅速、準時' },
          { pos: 'v. (p.p.)', meaning: '促使（過去分詞）' },
        ],
        translation: '所有員工必須在週五下午前準時提交差旅費報銷單。',
        explanation:
          '句子的主詞、動詞（submit）與受詞（travel expense reports）已完整，空格修飾動詞 submit，必須使用副詞 (B) promptly，不能用名詞 promptness。',
        vocabItems: [
          { word: 'promptly', partOfSpeech: 'adv.', meaning: '迅速地、準時地' },
          { word: 'promptness', partOfSpeech: 'n.', meaning: '迅速、準時' },
        ],
      },
      {
        id: 'a1-q2',
        number: 2,
        part: 'part5',
        categoryLabel: '代名詞',
        level: '600',
        sentence:
          'Ms. Lin asked the interns to review the presentation slides by _______ before the client meeting.',
        options: ['they', 'them', 'their', 'themselves'],
        answerIndex: 3,
        translation: '林女士請實習生在客戶會議前自行審閱簡報投影片。',
        explanation:
          '固定片語 by oneself 表示「獨自、自行」，對應複數名詞 the interns，故選反身代名詞 (D) themselves。',
      },
      {
        id: 'a1-q3',
        number: 3,
        part: 'part5',
        categoryLabel: '連接詞／介系詞',
        level: '650',
        sentence:
          '_______ the heavy rain delayed the morning shipment, all customer orders were delivered on schedule.',
        options: ['Despite', 'Because of', 'Although', 'However'],
        answerIndex: 2,
        translation: '雖然大雨延誤了早上的貨運，所有客戶訂單仍如期送達。',
        explanation:
          '空格後接完整子句（the heavy rain delayed...），介系詞 Despite / Because of 後只能接名詞片語；且前後語意為讓步轉折（延誤 vs 如期送達），故選連接詞 (C) Although。',
        phrases: [
          {
            id: 'phr-on-schedule',
            phrase: 'on schedule',
            meaning: '如期、按預定時間',
            example:
              'Although the heavy rain delayed the morning shipment, all customer orders were delivered on schedule.',
            exampleZh: '雖然大雨延誤了早上的貨運，所有客戶訂單仍如期送達。',
          },
        ],
      },
      {
        id: 'a1-q4',
        number: 4,
        part: 'part5',
        categoryLabel: '商務字彙',
        level: '650',
        sentence:
          'The hotel offers a _______ shuttle service between the airport and the downtown branch every thirty minutes.',
        options: ['complimentary', 'hesitant', 'portable', 'redundant'],
        answerIndex: 0,
        translation: '飯店每三十分鐘提供往返機場與市中心分館的免費接駁車服務。',
        explanation:
          'complimentary 為多益高頻商務字，意為「免費贈送的」，常搭配 shuttle / breakfast / Wi-Fi。',
        vocabItems: [
          { word: 'complimentary', partOfSpeech: 'adj.', meaning: '免費的、贈送的' },
          { word: 'redundant', partOfSpeech: 'adj.', meaning: '多餘的、重複的' },
        ],
      },
      {
        id: 'a1-q5',
        number: 5,
        part: 'part5',
        categoryLabel: '時態與語態',
        level: '700',
        sentence:
          "The newly renovated conference room _______ for the annual shareholders' meeting next Tuesday.",
        options: ['reserves', 'will be reserved', 'has reserved', 'reserving'],
        answerIndex: 1,
        translation: '全新整修的會議室將於下週二保留給年度股東大會使用。',
        explanation:
          '時間副詞 next Tuesday 表示未來，且主詞 conference room（會議室）是「被保留」，故用未來被動式 (B) will be reserved。',
      },
      {
        id: 'a1-q6',
        number: 6,
        part: 'part5',
        categoryLabel: '詞性判斷',
        level: '750',
        sentence:
          'Due to a recent _______ in raw material costs, the factory had to adjust its quarterly budget.',
        options: ['fluctuate', 'fluctuated', 'fluctuation', 'fluctuating'],
        answerIndex: 2,
        optionBreakdown: [
          { pos: 'v.', meaning: '波動、起伏' },
          { pos: 'v. (p.t./p.p.)', meaning: '波動（過去式）' },
          { pos: 'n.', meaning: '波動、變動' },
          { pos: 'v./adj.', meaning: '波動中的' },
        ],
        translation: '由於近期原物料成本波動，工廠不得不調整季度預算。',
        explanation:
          '冠詞＋形容詞（a recent）後方需要名詞，故選 (C) fluctuation。',
        vocabItems: [
          { word: 'fluctuation', partOfSpeech: 'n.', meaning: '波動、起伏' },
        ],
      },
      {
        id: 'a1-q7',
        number: 7,
        part: 'part5',
        categoryLabel: '分詞後位修飾',
        level: '750',
        sentence:
          'Anyone _______ in volunteering for the community charity event should sign up at the reception desk.',
        options: ['interest', 'interesting', 'interested', 'interests'],
        answerIndex: 2,
        translation: '任何有興趣擔任社區慈善活動志工的人，請至接待櫃台報名。',
        explanation:
          '本句的主動詞是後面的 should sign up，若選動詞 interests 會造成一句兩動詞。原句為形容詞子句縮減：Anyone (who is) interested in...，故選過去分詞 (C) interested。',
      },
      {
        id: 'a1-q8',
        number: 8,
        part: 'part5',
        categoryLabel: '商務字彙',
        level: '750',
        sentence:
          'To _______ the risk of data breaches, the IT department requires staff to update their passwords every 90 days.',
        options: ['expand', 'minimize', 'sponsor', 'distribute'],
        answerIndex: 1,
        translation: '為了將資料外洩風險降至最低，資訊部門要求員工每 90 天更新一次密碼。',
        explanation:
          'minimize the risk 為固定商務搭配，表示「將風險降至最低」。',
        vocabItems: [
          { word: 'minimize', partOfSpeech: 'v.', meaning: '使減至最少、降到最低' },
        ],
      },
      {
        id: 'a1-q9',
        number: 9,
        part: 'part5',
        categoryLabel: '條件連接詞',
        level: '800',
        sentence:
          'The warranty covers all replacement parts, _______ that the appliance has been used according to the manual.',
        options: ['provided', 'unless', 'whereas', 'except'],
        answerIndex: 0,
        translation: '只要該電器依說明書使用，保固即涵蓋所有替換零件。',
        explanation:
          'provided that 是多益 750+ 必考條件連接詞，意為「只要、在……的條件下」。except that 表「除了……之外」，語意不合。',
        vocabItems: [
          { word: 'warranty', partOfSpeech: 'n.', meaning: '保固、保證書' },
          { word: 'appliance', partOfSpeech: 'n.', meaning: '電器、家用器具' },
        ],
        phrases: [
          {
            id: 'phr-provided-that',
            phrase: 'provided that',
            meaning: '只要、在……的條件下',
            example:
              'The warranty covers all replacement parts, provided that the appliance has been used according to the manual.',
            exampleZh: '只要該電器依說明書使用，保固即涵蓋所有替換零件。',
          },
        ],
      },
      {
        id: 'a1-q10',
        number: 10,
        part: 'part5',
        categoryLabel: '商務進階字彙',
        level: '850',
        sentence:
          "After a thorough audit of the branch's financial records, the accountants found no _______ between the receipts and the ledger.",
        options: ['discrepancy', 'eligibility', 'proximity', 'hospitality'],
        answerIndex: 0,
        translation: '在對分公司的財務紀錄進行徹底稽核後，會計師發現收據與帳簿之間沒有任何差異。',
        explanation:
          'discrepancy 意為「（帳目、數據之間的）差異、不一致」，是 800+ 財務稽核類文章的經典考字。',
        vocabItems: [
          { word: 'discrepancy', partOfSpeech: 'n.', meaning: '差異、不一致' },
        ],
      },
      {
        id: 'a1-q11',
        number: 11,
        part: 'part6',
        passageId: 'p6-lighting',
        categoryLabel: '動名詞用法',
        level: '700',
        sentence:
          '...will be conducted after regular business hours to avoid _______ (11) daily operations.',
        options: ['disrupt', 'disrupting', 'disruption', 'disrupted'],
        answerIndex: 1,
        translation: '……並將於正常上班時間以外進行，以避免干擾日常運作。',
        explanation:
          '動詞 avoid 後方接動詞時必須使用動名詞（V-ing），故選 (B) disrupting。',
      },
      {
        id: 'a1-q12',
        number: 12,
        part: 'part6',
        passageId: 'p6-lighting',
        categoryLabel: '整句插入題',
        level: '750',
        sentence: '請選出最適合填入文章第 (12) 格的完整句子：',
        options: [
          'The fourth-floor cafeteria will also introduce a new lunch menu next month.',
          'However, technicians will still need unobstructed access to all workstations.',
          'Please contact the human resources office to request an ID badge replacement.',
          "Last year's plumbing repair cost significantly more than originally estimated.",
        ],
        answerIndex: 1,
        translation: '然而，技術人員仍需要無阻礙地接觸所有工作站。',
        explanation:
          '前一句提到「會在下班時間施工以免干擾日常作業」，下一句立刻要求「員工下班前清空桌面、蓋好電腦螢幕」，因此中間需要轉折句銜接：「然而，技術人員仍需要無阻礙地接觸所有工作站（B）」。選項 (A) 餐廳新菜單與燈具升級無關。',
        vocabItems: [
          { word: 'unobstructed', partOfSpeech: 'adj.', meaning: '無阻礙的、暢通無阻的' },
          { word: 'workstation', partOfSpeech: 'n.', meaning: '工作站、辦公桌區' },
        ],
      },
      {
        id: 'a1-q13',
        number: 13,
        part: 'part6',
        passageId: 'p6-lighting',
        categoryLabel: '時間連接詞',
        level: '700',
        sentence:
          '_______ (13) the project is completed, the new system is projected to reduce our building\'s electricity consumption by nearly 30 percent.',
        options: ['Once', 'During', 'Until', 'Despite'],
        answerIndex: 0,
        translation: '一旦工程完工，新系統預計可降低本大樓近 30% 的用電量。',
        explanation:
          '空格後接完整子句，且語意為「一旦完工，就會省電」，故選連接詞 (A) Once。During 與 Despite 為介系詞。',
      },
      {
        id: 'a1-q14',
        number: 14,
        part: 'part6',
        passageId: 'p6-lighting',
        categoryLabel: '詞性判斷',
        level: '650',
        sentence: 'We appreciate your _______ (14) during this brief upgrade period.',
        options: ['cooperative', 'cooperate', 'cooperation', 'cooperatively'],
        answerIndex: 2,
        optionBreakdown: [
          { pos: 'adj.', meaning: '合作的、配合的' },
          { pos: 'v.', meaning: '合作、配合' },
          { pos: 'n.', meaning: '合作、配合' },
          { pos: 'adv.', meaning: '合作地' },
        ],
        translation: '我們感謝您在這段簡短升級期間的配合。',
        explanation: '所有格 your 後方必須接名詞，故選 (C) cooperation。',
      },
      {
        id: 'a1-q15',
        number: 15,
        part: 'part7',
        passageId: 'p7-catering',
        categoryLabel: '細節理解',
        level: '650',
        sentence: 'Why will the catering delivery arrive later than originally planned?',
        options: [
          'The lunch break was moved to a later time.',
          'The order was changed to include vegetarian meals.',
          'There is construction work along the route.',
          'The driver had trouble passing through security.',
        ],
        answerIndex: 2,
        translation: '為什麼外燴送餐會比原訂時間晚到？',
        explanation:
          'Maya 在 9:15 提到 "because of road construction near Main Street"，對應選項 (C) 路線沿途有施工。',
      },
      {
        id: 'a1-q16',
        number: 16,
        part: 'part7',
        passageId: 'p7-catering',
        categoryLabel: '細節理解',
        level: '650',
        sentence: 'What does Maya plan to do at 11:30 A.M.?',
        options: [
          'Call the catering company to revise the invoice',
          'Greet the delivery driver at the loading dock',
          'Attend the afternoon workshop with Daniel',
          'Pick up the vegetarian meals from Main Street',
        ],
        answerIndex: 1,
        translation: 'Maya 計畫在上午 11:30 做什麼？',
        explanation:
          'Maya 在最後一則訊息說 "I\'ll meet the driver at the loading dock at 11:30"，對應 (B)。',
      },
      {
        id: 'a1-q17',
        number: 17,
        part: 'part7',
        passageId: 'p7-fitness',
        categoryLabel: '主旨題',
        level: '700',
        sentence: 'What is the main purpose of the e-mail?',
        options: [
          'To announce a price increase for all membership plans',
          'To explain a new reservation and cancellation rule',
          'To invite members to sign up for evening yoga classes',
          'To promote a newly opened swimming pool facility',
        ],
        answerIndex: 1,
        translation: '這封電子郵件的主要目的是什麼？',
        explanation:
          '信件主旨為 Upcoming Changes to Studio Class Bookings，內文說明新版預約與取消規定，故選 (B)。',
      },
      {
        id: 'a1-q18',
        number: 18,
        part: 'part7',
        passageId: 'p7-fitness',
        categoryLabel: '同義字替換',
        level: '750',
        sentence: 'In the first paragraph, the word "considerably" is closest in meaning to:',
        options: ['thoughtfully', 'temporarily', 'significantly', 'unexpectedly'],
        answerIndex: 2,
        translation: '在第一段中，"considerably" 一詞的意思最接近哪一個選項？',
        explanation:
          'considerably 意為「相當大地、大幅地」，同義字為 (C) significantly。注意不要與 considerate（體貼的 → thoughtfully）混淆。',
        vocabItems: [
          { word: 'considerably', partOfSpeech: 'adv.', meaning: '大幅地、相當地' },
        ],
      },
      {
        id: 'a1-q19',
        number: 19,
        part: 'part7',
        passageId: 'p7-fitness',
        categoryLabel: '細節推論（陷阱題）',
        level: '850',
        sentence:
          'According to the e-mail, who will NOT be charged a $10 fee for a late cancellation?',
        options: [
          'A member who cancels a cycling class two hours before it starts on November 20',
          'A member who forgets to attend a yoga class on November 5',
          'A standard member who cancels three times in December',
          'A member who books a class seven days in advance and fails to show up in December',
        ],
        answerIndex: 1,
        translation: '根據這封信，誰不會因延遲取消或未出席而被收取 10 美元費用？',
        explanation:
          '最後一段明確說明 "no fees will be charged during the first two weeks of November"（11 月前兩週免收費），因此 11 月 5 日忘記出席瑜珈課的會員 (B) 不會被收費。',
      },
      {
        id: 'a1-q20',
        number: 20,
        part: 'part7',
        passageId: 'p7-fitness',
        categoryLabel: '細節理解',
        level: '750',
        sentence: 'What is indicated about the swimming pool?',
        options: [
          'It will be closed for maintenance in November.',
          'It is only available to Platinum Annual Pass holders.',
          'Members do not need to book a time slot to use it.',
          'Evening classes will soon be held there.',
        ],
        answerIndex: 2,
        translation: '關於游泳池，信中指出下列何者？',
        explanation:
          '第三段說明 "access to the main weight room and swimming pool remains unrestricted and requires no reservation"，對應 (C) 無需事先預約時段。',
      },
    ],
    report: {
      summaryScore: '15 / 20（75%）',
      estimatedScore: '630～680 分（預估現階段裸考落點）',
      studyBudget: '每週 9 小時（平日 1 小時、假日 2 小時）',
      sectionStats: [
        {
          label: 'Part 5 單句填空',
          score: '6 / 10',
          rate: '60%',
          note: '商務字彙 3/3 全對（含 850 分字彙 discrepancy）；文法題 3/7',
        },
        {
          label: 'Part 6 短文填空',
          score: '3 / 4',
          rate: '75%',
          note: '動名詞、連接詞、詞性全對，僅錯整句插入題',
        },
        {
          label: 'Part 7 閱讀理解',
          score: '6 / 6',
          rate: '100%',
          note: '細節、同義字替換與 11/5 緩衝期陷阱推論全對',
        },
      ],
      strengths: [
        '單字理解力與文章閱讀理解力已具備約 750 分的底子（Part 7 滿分、高階商務字彙全對）。',
        '去年聽力已有 375 分基礎，重新接觸 1～2 週就能迅速喚醒語感並往上突破。',
      ],
      bottlenecks: [
        'Part 5 核心文法反應還不夠穩定（詞性位置、連接詞 vs 介系詞、分詞後位修飾、條件連接詞 provided that）。',
        '實戰配速與長文耐力：前面文法題若猶豫太久，會壓縮後面 Part 7 雙篇／三篇閱讀的作答時間。',
      ],
      timelines: [
        {
          target: '730～780 分（穩拿藍色證書）',
          duration: '8～10 週（約 2～2.5 個月）',
          hours: '70～90 小時',
          split: '聽 410～430 ＋ 讀 330～350',
          examWindow: '2027 年 3 月底或 4 月',
        },
        {
          target: '800～855 分（藍色高標）',
          duration: '14～16 週（約 3.5～4 個月）',
          hours: '125～145 小時',
          split: '聽 440～460 ＋ 讀 370～400',
          examWindow: '2027 年 5 月底',
        },
      ],
      phases: [
        {
          title: '第 1～4 週：喚醒語感 ＋ 打通 Part 5 文法',
          desc: '平日用 Daily TOEIC 刷 Part 5（專攻詞性位置、連接詞 vs 介系詞、分詞修飾、進階條件連接詞）並維持每日單字／片語進度；每天聽 15～20 分鐘免費多益聽力喚醒耳朵。',
        },
        {
          title: '第 5～8 週：Part 6 脈絡 ＋ 實體題庫書進場',
          desc: '用 Daily TOEIC 練 Part 6 計時（8 分鐘內完成 4 篇）與整句插入題前後句關鍵字銜接；這階段添購 1 套實體模擬題庫書（如國學黃綠本）開始練 Part 7 長篇閱讀與多國口音聽力。',
        },
        {
          title: '第 9 週起：全真計時模考衝刺',
          desc: '每週末完成 1 回完整 2 小時模考（嚴格配速：Part 5 10 分鐘、Part 6 8 分鐘、Part 7 57 分鐘），平日徹底檢討錯題。模考連續兩回穩過 750 分即可上場！',
        },
      ],
    },
  },
]
