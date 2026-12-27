'use strict';
/**
 * Static course catalog for the immersion platform.
 *
 * Languages: English, Japanese, Korean, Spanish, French, German, Chinese.
 * Levels follow the CEFR scale (A1 -> C2). Each course contains units, each
 * unit contains lessons. Every lesson carries typed interactive content used
 * directly by the front-end learning modules:
 *   vocab     -> spaced-repetition flashcards
 *   grammar   -> multiple-choice drills
 *   listening -> TTS audio + comprehension questions
 *   speaking  -> shadowing drills (ASR scored)
 *   reading   -> passage + comprehension questions
 */

/* ------------------------------------------------------------------ */
/* Speech / display metadata                                           */
/* ------------------------------------------------------------------ */
const LANGUAGES = {
  en: { code: 'en-US', flag: '🇬🇧', name: 'English',    native: 'English' },
  ja: { code: 'ja-JP', flag: '🇯🇵', name: 'Japanese',   native: '日本語' },
  ko: { code: 'ko-KR', flag: '🇰🇷', name: 'Korean',     native: '한국어' },
  es: { code: 'es-ES', flag: '🇪🇸', name: 'Spanish',    native: 'Español' },
  fr: { code: 'fr-FR', flag: '🇫🇷', name: 'French',     native: 'Français' },
  de: { code: 'de-DE', flag: '🇩🇪', name: 'German',     native: 'Deutsch' },
  zh: { code: 'zh-CN', flag: '🇨🇳', name: 'Chinese',    native: '中文' },
};

const LEVELS = {
  A1: { name: 'Beginner',      zh: '入门',  color: '#38bdf8' },
  A2: { name: 'Elementary',    zh: '初级',  color: '#34d399' },
  B1: { name: 'Intermediate',  zh: '中级',  color: '#fbbf24' },
  B2: { name: 'Upper-Inter.',  zh: '中高级', color: '#fb923c' },
  C1: { name: 'Advanced',      zh: '高级',  color: '#f472b6' },
  C2: { name: 'Proficient',    zh: '精通',  color: '#a78bfa' },
};

/* ------------------------------------------------------------------ */
/* Lesson builders                                                     */
/* ------------------------------------------------------------------ */
const LESSON_META = {
  vocab:     { icon: '🗂️', minutes: 8,  xp: 20, name: 'Vocabulary' },
  grammar:   { icon: '🧩', minutes: 10, xp: 25, name: 'Grammar' },
  listening: { icon: '🎧', minutes: 9,  xp: 25, name: 'Listening' },
  speaking:  { icon: '🎙️', minutes: 7,  xp: 30, name: 'Speaking' },
  reading:   { icon: '📖', minutes: 11, xp: 25, name: 'Reading' },
};
let seq = 0;
function lesson(id, type, title, body) {
  seq += 1;
  const meta = LESSON_META[type];
  return Object.assign({ id, type, title, icon: meta.icon, minutes: meta.minutes, xp: meta.xp, order: seq }, body);
}
function unit(id, title, icon, lessons) {
  return { id, title, icon, lessons };
}

/* ================================================================== */
/* ENGLISH                                                             */
/* ================================================================== */
const englishA1 = {
  id: 'en-a1', lang: 'en', level: 'A1',
  title: 'English Foundations',
  description: 'Greet people, introduce yourself and talk about everyday life with confidence.',
  units: [
    unit('en-a1-u1', 'First Contact', '👋', [
      lesson('en-a1-l1', 'vocab', 'Meeting & Greeting', {
        items: [
          { term: 'hello', translation: '你好', example: 'Hello, my name is Anna.', exampleTranslation: '你好，我叫安娜。' },
          { term: 'good morning', translation: '早安', example: 'Good morning, everyone!', exampleTranslation: '大家早上好！' },
          { term: 'goodbye', translation: '再见', example: 'Goodbye, see you tomorrow.', exampleTranslation: '再见，明天见。' },
          { term: 'please', translation: '请', example: 'A coffee, please.', exampleTranslation: '请来一杯咖啡。' },
          { term: 'thank you', translation: '谢谢', example: 'Thank you for your help.', exampleTranslation: '谢谢你的帮助。' },
          { term: 'sorry', translation: '抱歉', example: 'Sorry, I am late.', exampleTranslation: '对不起，我迟到了。' },
        ],
      }),
      lesson('en-a1-l2', 'grammar', 'The verb “to be”', {
        rule: 'am / is / are',
        explanation: 'Use “am” with I, “is” with he/she/it, and “are” with you/we/they. Contractions: I’m, he’s, she’s, we’re, they’re.',
        exercises: [
          { prompt: 'I ___ a student.', options: ['am', 'is', 'are'], answer: 0, explanation: '“I” always takes “am”.' },
          { prompt: 'She ___ my sister.', options: ['am', 'is', 'are'], answer: 1, explanation: 'Third person singular uses “is”.' },
          { prompt: 'They ___ from Canada.', options: ['am', 'is', 'are'], answer: 2, explanation: 'Plural subject “they” takes “are”.' },
          { prompt: '___ you ready?', options: ['Am', 'Is', 'Are'], answer: 2, explanation: 'Questions with “you” start with “Are”.' },
          { prompt: 'We ___ happy today.', options: ['am', 'is', 'are'], answer: 2, explanation: '“We” takes “are”.' },
        ],
      }),
      lesson('en-a1-l3', 'listening', 'At the Coffee Shop', {
        items: [
          { text: 'Good morning! What can I get for you?', translation: '早上好！请问您要点什么？', question: 'Where does this conversation happen?', options: ['In a coffee shop', 'At an airport', 'In a hospital'], answer: 0 },
          { text: 'I would like a large coffee, please.', translation: '我想要一杯大杯咖啡。', question: 'What size of coffee does the customer want?', options: ['Small', 'Medium', 'Large'], answer: 2 },
          { text: 'That will be three dollars and fifty cents.', translation: '一共三美元五十美分。', question: 'How much does it cost?', options: ['$3.50', '$5.30', '$2.50'], answer: 0 },
        ],
      }),
      lesson('en-a1-l4', 'speaking', 'Introduce Yourself', {
        items: [
          { text: 'Hello, my name is Alex.', translation: '你好，我叫亚历克斯。', tip: 'Stress the name: my NAME is Alex.' },
          { text: 'I am from China. Nice to meet you.', translation: '我来自中国，很高兴认识你。', tip: 'Link “meet you” smoothly: mee-choo.' },
          { text: 'I am learning English for my job.', translation: '我在为工作学英语。', tip: 'Emphasise “English” and “job”.' },
        ],
      }),
    ]),
    unit('en-a1-u2', 'Everyday Life', '🏠', [
      lesson('en-a1-l5', 'vocab', 'Everyday Objects', {
        items: [
          { term: 'water', translation: '水', example: 'Could I have some water?', exampleTranslation: '可以给我一些水吗？' },
          { term: 'food', translation: '食物', example: 'The food here is delicious.', exampleTranslation: '这里的食物很美味。' },
          { term: 'work', translation: '工作', example: 'I start work at nine.', exampleTranslation: '我九点开始工作。' },
          { term: 'home', translation: '家', example: 'I go home by bus.', exampleTranslation: '我坐公交车回家。' },
          { term: 'family', translation: '家庭', example: 'I live with my family.', exampleTranslation: '我和家人住在一起。' },
          { term: 'money', translation: '钱', example: 'I do not have much money.', exampleTranslation: '我没有很多钱。' },
        ],
      }),
      lesson('en-a1-l6', 'grammar', 'Present Simple', {
        rule: 'Subject + verb (+s)',
        explanation: 'Use the present simple for habits and routines. Add -s/-es with he/she/it: I work, she works.',
        exercises: [
          { prompt: 'He ___ coffee every morning.', options: ['drink', 'drinks', 'drinking'], answer: 1, explanation: 'Third person singular adds -s: drinks.' },
          { prompt: 'I ___ to work by bus.', options: ['go', 'goes', 'going'], answer: 0, explanation: '“I” uses the base form “go”.' },
          { prompt: 'They ___ in a small town.', options: ['live', 'lives', 'living'], answer: 0, explanation: 'Plural subject “they” → base verb.' },
          { prompt: 'My brother ___ football.', options: ['play', 'plays', 'played'], answer: 1, explanation: '“My brother” = he → plays.' },
        ],
      }),
      lesson('en-a1-l7', 'listening', 'A Phone Call', {
        items: [
          { text: 'Hi Tom, it is Maria. Are you free tonight?', translation: '嗨，汤姆，我是玛丽亚。你今晚有空吗？', question: 'Who is calling?', options: ['Tom', 'Maria', 'Anna'], answer: 1 },
          { text: 'Sure, let us meet at the restaurant at seven.', translation: '当然，我们七点在餐厅见吧。', question: 'What time will they meet?', options: ['6:00', '7:00', '8:00'], answer: 1 },
        ],
      }),
      lesson('en-a1-l8', 'reading', 'My Day', {
        passage: 'My name is Lucy. I wake up at six every morning. I eat breakfast with my family and then I take the bus to school. In the evening I do my homework and read a book before I sleep.',
        translation: '我叫露西。我每天早上六点起床。我和家人一起吃早餐，然后坐公交车去学校。晚上我做作业，睡前读一本书。',
        questions: [
          { prompt: 'What time does Lucy wake up?', options: ['At six', 'At seven', 'At eight'], answer: 0 },
          { prompt: 'How does Lucy go to school?', options: ['By car', 'By bus', 'On foot'], answer: 1 },
        ],
      }),
    ]),
  ],
};

const englishA2 = {
  id: 'en-a2', lang: 'en', level: 'A2',
  title: 'English in Action',
  description: 'Talk about the past, make plans and handle real-life situations while travelling.',
  units: [
    unit('en-a2-u1', 'Plans & Travel', '✈️', [
      lesson('en-a2-l1', 'grammar', 'Past Simple', {
        rule: 'Subject + verb-ed (irregular: 2nd form)',
        explanation: 'Use the past simple for finished actions. Regular verbs take -ed; irregular verbs change form (go → went).',
        exercises: [
          { prompt: 'Yesterday I ___ to the cinema.', options: ['go', 'went', 'gone'], answer: 1, explanation: 'Irregular past of “go” is “went”.' },
          { prompt: 'She ___ a beautiful song last night.', options: ['sing', 'sang', 'sings'], answer: 1, explanation: 'Irregular past of “sing” is “sang”.' },
          { prompt: 'We ___ TV all evening.', options: ['watch', 'watched', 'watching'], answer: 1, explanation: 'Regular verb adds -ed → watched.' },
          { prompt: 'They ___ not come to the party.', options: ['do', 'did', 'does'], answer: 1, explanation: 'Negative past uses “did not”.' },
        ],
      }),
      lesson('en-a2-l2', 'vocab', 'At the Airport', {
        items: [
          { term: 'boarding pass', translation: '登机牌', example: 'Please show your boarding pass.', exampleTranslation: '请出示您的登机牌。' },
          { term: 'luggage', translation: '行李', example: 'My luggage is very heavy.', exampleTranslation: '我的行李很重。' },
          { term: 'departure', translation: '出发/离港', example: 'The departure gate is B12.', exampleTranslation: '登机口是 B12。' },
          { term: 'delay', translation: '延误', example: 'There is a two-hour delay.', exampleTranslation: '航班延误了两小时。' },
          { term: 'passport', translation: '护照', example: 'May I see your passport?', exampleTranslation: '可以看一下您的护照吗？' },
        ],
      }),
      lesson('en-a2-l3', 'speaking', 'Making Plans', {
        items: [
          { text: 'What are you doing this weekend?', translation: '这周末你打算做什么？', tip: 'Rising intonation on the question.' },
          { text: 'I would love to join you for dinner.', translation: '我很想和你们一起吃晚饭。', tip: 'Contract “would” to “I’d” for a natural rhythm.' },
          { text: 'Let us meet in front of the station at six.', translation: '我们六点在车站门口见吧。', tip: 'Keep “in front of the” flowing.' },
        ],
      }),
    ]),
    unit('en-a2-u2', 'Opinions & Feelings', '💬', [
      lesson('en-a2-l4', 'vocab', 'Describing Feelings', {
        items: [
          { term: 'excited', translation: '兴奋的', example: 'I am excited about the trip.', exampleTranslation: '我对这次旅行很兴奋。' },
          { term: 'worried', translation: '担心的', example: 'She looks worried today.', exampleTranslation: '她今天看起来很担心。' },
          { term: 'proud', translation: '自豪的', example: 'I am proud of my progress.', exampleTranslation: '我为自己的进步感到自豪。' },
          { term: 'tired', translation: '疲倦的', example: 'You look tired. Take a rest.', exampleTranslation: '你看起来很累，休息一下吧。' },
          { term: 'relaxed', translation: '放松的', example: 'I feel relaxed after the holiday.', exampleTranslation: '假期后我感到很放松。' },
        ],
      }),
      lesson('en-a2-l5', 'listening', 'Weather Report', {
        items: [
          { text: 'Good evening, and welcome to the weather report.', translation: '晚上好，欢迎收看天气预报。', question: 'What is the speaker’s job?', options: ['A teacher', 'A weather reporter', 'A pilot'], answer: 1 },
          { text: 'Tomorrow will be cloudy with a chance of rain.', translation: '明天多云，可能有雨。', question: 'What will the weather be like tomorrow?', options: ['Sunny', 'Snowy', 'Cloudy with rain'], answer: 2 },
        ],
      }),
    ]),
  ],
};

const englishB1 = {
  id: 'en-b1', lang: 'en', level: 'B1',
  title: 'English Fluency',
  description: 'Express opinions, discuss abstract topics and understand natural speech.',
  units: [
    unit('en-b1-u1', 'Opinions & Debate', '⚖️', [
      lesson('en-b1-l1', 'grammar', 'Present Perfect', {
        rule: 'have/has + past participle',
        explanation: 'Use the present perfect to connect the past to now: experience, recent events or unfinished time. “I have visited” vs “I visited”.',
        exercises: [
          { prompt: 'I ___ never ___ to Japan.', options: ['have / been', 'has / been', 'have / went'], answer: 0, explanation: '“never” with present perfect → have been.' },
          { prompt: 'She ___ just finished her homework.', options: ['have', 'has', 'is'], answer: 1, explanation: 'She → has.' },
          { prompt: 'We ___ lived here for ten years.', options: ['have', 'has', 'are'], answer: 0, explanation: '“We” → have; “for” signals duration.' },
          { prompt: 'How long ___ you known him?', options: ['did', 'have', 'do'], answer: 1, explanation: '“How long” + present perfect → have you known.' },
        ],
      }),
      lesson('en-b1-l2', 'reading', 'Social Media and Society', {
        passage: 'Social media has changed the way people communicate. On one hand, it connects friends across continents and gives everyone a voice. On the other hand, critics argue that it can spread misinformation and make users feel anxious. Many researchers believe the key is moderation: using these platforms intentionally rather than passively.',
        translation: '社交媒体改变了人们交流的方式。一方面，它连接了跨越大洲的朋友，让每个人都有发声的机会；另一方面，批评者认为它可能传播虚假信息，让用户感到焦虑。许多研究者认为关键在于适度：有意识地而非被动地使用这些平台。',
        questions: [
          { prompt: 'What is the author’s overall attitude?', options: ['Completely negative', 'Balanced', 'Completely positive'], answer: 1 },
          { prompt: 'What do researchers recommend?', options: ['Avoiding social media entirely', 'Using it in moderation', 'Posting every day'], answer: 1 },
        ],
      }),
      lesson('en-b1-l3', 'speaking', 'Agreeing & Disagreeing', {
        items: [
          { text: 'I see your point, but I tend to disagree.', translation: '我明白你的意思，但我倾向于不同意。', tip: 'Soften “disagree” with “tend to”.' },
          { text: 'That is a fair argument, however there is another side.', translation: '这是个合理的观点，但还有另一面。', tip: 'Pause slightly after “however”.' },
          { text: 'I could not agree more with your suggestion.', translation: '我完全同意你的建议。', tip: '“Could not agree more” means full agreement.' },
        ],
      }),
    ]),
  ],
};

/* ================================================================== */
/* JAPANESE                                                            */
/* ================================================================== */
const japaneseA1 = {
  id: 'ja-a1', lang: 'ja', level: 'A1',
  title: '日本語入門 (JLPT N5)',
  description: 'Master hiragana greetings, self-introductions and basic daily phrases.',
  units: [
    unit('ja-a1-u1', 'あいさつ · Greetings', '🙇', [
      lesson('ja-a1-l1', 'vocab', 'あいさつ (Greetings)', {
        items: [
          { term: 'こんにちは', reading: 'konnichiwa', translation: '你好', example: 'こんにちは、田中さん。', exampleTranslation: '你好，田中先生。' },
          { term: 'おはようございます', reading: 'ohayō gozaimasu', translation: '早上好', example: 'おはようございます、先生。', exampleTranslation: '老师，早上好。' },
          { term: 'ありがとう', reading: 'arigatō', translation: '谢谢', example: 'ありがとう、助かりました。', exampleTranslation: '谢谢，帮了大忙。' },
          { term: 'すみません', reading: 'sumimasen', translation: '对不起/打扰一下', example: 'すみません、これはいくらですか。', exampleTranslation: '打扰一下，这个多少钱？' },
          { term: 'さようなら', reading: 'sayōnara', translation: '再见', example: 'さようなら、また明日。', exampleTranslation: '再见，明天见。' },
        ],
      }),
      lesson('ja-a1-l2', 'grammar', 'です (to be)', {
        rule: 'A は B です',
        explanation: '「は」marks the topic and 「です」is a polite copula meaning “is/am/are”. Example: わたしは 学生です (I am a student).',
        exercises: [
          { prompt: 'わたし___ 学生です。', options: ['は', 'を', 'に'], answer: 0, explanation: 'The topic particle は marks “わたし”.' },
          { prompt: '田中さん___ 先生です。', options: ['は', 'が', 'を'], answer: 0, explanation: 'Topic particle は follows the subject.' },
          { prompt: 'This is a book: これは 本___。', options: ['です', 'ます', 'でした'], answer: 0, explanation: 'です → polite “is”.' },
          { prompt: 'Are you a student? → あなた___ 学生ですか。', options: ['は', 'も', 'の'], answer: 0, explanation: 'は marks the topic in questions too.' },
        ],
      }),
      lesson('ja-a1-l3', 'listening', 'コンビニで (At the convenience store)', {
        items: [
          { text: 'いらっしゃいませ。', translation: '欢迎光临。', question: 'What does the clerk say?', options: ['Welcome', 'Goodbye', 'Thank you'], answer: 0 },
          { text: 'お弁当は 五百円です。', translation: '便当是500日元。', question: 'How much is the bento?', options: ['100 yen', '500 yen', '1000 yen'], answer: 1 },
          { text: 'レジ袋は いりますか。', translation: '需要塑料袋吗？', question: 'What is the clerk asking about?', options: ['Chopsticks', 'A plastic bag', 'A receipt'], answer: 1 },
        ],
      }),
      lesson('ja-a1-l4', 'speaking', 'じこしょうかい (Self-introduction)', {
        items: [
          { text: 'はじめまして。', translation: '初次见面（请多关照）。', tip: 'Note: は is pronounced “wa” as a particle.' },
          { text: 'わたしは アレックスです。', translation: '我是亚历克斯。', tip: 'Keep even rhythm between morae.' },
          { text: 'よろしく おねがいします。', translation: '请多关照。', tip: 'A common phrase at the end of introductions.' },
        ],
      }),
    ]),
    unit('ja-a1-u2', '毎日の生活 · Daily Life', '🍱', [
      lesson('ja-a1-l5', 'vocab', '食べ物 (Food)', {
        items: [
          { term: 'ごはん', reading: 'gohan', translation: '米饭/饭', example: 'ごはんを 食べます。', exampleTranslation: '吃饭。' },
          { term: 'みず', reading: 'mizu', translation: '水', example: 'みずを ください。', exampleTranslation: '请给我水。' },
          { term: 'おちゃ', reading: 'ocha', translation: '茶', example: 'おちゃを のみます。', exampleTranslation: '喝茶。' },
          { term: 'さかな', reading: 'sakana', translation: '鱼', example: 'さかなが 好きです。', exampleTranslation: '喜欢吃鱼。' },
          { term: 'りんご', reading: 'ringo', translation: '苹果', example: 'りんごを 一つ ください。', exampleTranslation: '请给我一个苹果。' },
        ],
      }),
      lesson('ja-a1-l6', 'grammar', 'を (object particle)', {
        rule: 'A を B ます',
        explanation: 'The particle 「を」marks the direct object of a verb. ごはんを 食べます = I eat a meal.',
        exercises: [
          { prompt: 'みず___ のみます。', options: ['を', 'は', 'に'], answer: 0, explanation: 'を marks the object of のみます (drink).' },
          { prompt: '日本語___ べんきょうします。', options: ['を', 'が', 'で'], answer: 0, explanation: 'を marks the object of べんきょうします (study).' },
          { prompt: 'テレビ___ みます。', options: ['を', 'は', 'へ'], answer: 0, explanation: 'を marks the object of みます (watch).' },
        ],
      }),
      lesson('ja-a1-l7', 'speaking', '好きなこと (Things you like)', {
        items: [
          { text: 'わたしは 音楽が 好きです。', translation: '我喜欢音乐。', tip: 'が marks the object of 好き.' },
          { text: '日本の アニメが 好きですか。', translation: '你喜欢日本动画吗？', tip: 'Rising intonation on か.' },
        ],
      }),
    ]),
  ],
};

const japaneseA2 = {
  id: 'ja-a2', lang: 'ja', level: 'A2',
  title: '日本語初級 (JLPT N4)',
  description: 'Talk about actions, requests and daily routines with polite forms.',
  units: [
    unit('ja-a2-u1', '動詞 · Verbs', '🚶', [
      lesson('ja-a2-l1', 'grammar', 'ます形 (Polite verbs)', {
        rule: 'Verb stem + ます / ません / ました',
        explanation: 'Polite present = ます, negative = ません, past = ました. Example: 行きます / 行きません / 行きました.',
        exercises: [
          { prompt: '毎日 学校へ ___。', options: ['行きます', '行く', '行った'], answer: 0, explanation: 'Polite present → 行きます.' },
          { prompt: 'きのう 映画を ___。', options: ['見ます', '見ました', '見る'], answer: 1, explanation: 'Past polite → 見ました.' },
          { prompt: '肉を ___ ません。', options: ['食べ', '食べる', '食べます'], answer: 0, explanation: 'Negative form uses the stem 食べ + ません.' },
          { prompt: '日本語を ___ います。', options: ['勉強して', '勉強する', '勉強し'], answer: 0, explanation: 'て-form + います = continuous/habitual.' },
        ],
      }),
      lesson('ja-a2-l2', 'vocab', '時間 (Time)', {
        items: [
          { term: 'きょう', reading: 'kyō', translation: '今天', example: 'きょうは 月曜日です。', exampleTranslation: '今天是星期一。' },
          { term: 'あした', reading: 'ashita', translation: '明天', example: 'あした 会いましょう。', exampleTranslation: '明天见吧。' },
          { term: 'きのう', reading: 'kinō', translation: '昨天', example: 'きのう 雨でした。', exampleTranslation: '昨天下雨了。' },
          { term: 'まいあさ', reading: 'maiasa', translation: '每天早上', example: 'まいあさ 六時に 起きます。', exampleTranslation: '每天早上六点起床。' },
        ],
      }),
      lesson('ja-a2-l3', 'listening', '道を聞く (Asking directions)', {
        items: [
          { text: 'すみません、駅は どこですか。', translation: '请问，车站在哪里？', question: 'What is the person looking for?', options: ['A station', 'A hotel', 'A restaurant'], answer: 0 },
          { text: 'まっすぐ 行って、右に 曲がって ください。', translation: '请直走，然后向右转。', question: 'Where should they turn?', options: ['Left', 'Right', 'Back'], answer: 1 },
        ],
      }),
    ]),
  ],
};

/* ================================================================== */
/* KOREAN                                                              */
/* ================================================================== */
const koreanA1 = {
  id: 'ko-a1', lang: 'ko', level: 'A1',
  title: '한국어 입문 (TOPIK I)',
  description: 'Read Hangul, greet people and use survival phrases for daily life in Korea.',
  units: [
    unit('ko-a1-u1', '인사 · Greetings', '🙋', [
      lesson('ko-a1-l1', 'vocab', '기본 인사 (Basic greetings)', {
        items: [
          { term: '안녕하세요', reading: 'annyeonghaseyo', translation: '你好', example: '안녕하세요, 만나서 반갑습니다.', exampleTranslation: '你好，很高兴见到你。' },
          { term: '감사합니다', reading: 'gamsahamnida', translation: '谢谢', example: '도와주셔서 감사합니다.', exampleTranslation: '谢谢你的帮助。' },
          { term: '죄송합니다', reading: 'joesonghamnida', translation: '非常抱歉', example: '늦어서 죄송합니다.', exampleTranslation: '对不起，我迟到了。' },
          { term: '안녕히 가세요', reading: 'annyeonghi gaseyo', translation: '再见（对离开的人说）', example: '안녕히 가세요!', exampleTranslation: '慢走，再见！' },
          { term: '네 / 아니요', reading: 'ne / aniyo', translation: '是 / 不是', example: '네, 맞아요.', exampleTranslation: '是的，没错。' },
        ],
      }),
      lesson('ko-a1-l2', 'grammar', '이에요/예요 (to be)', {
        rule: 'N + 이에요 / 예요',
        explanation: 'The polite copula: use 이에요 after a consonant-ending noun and 예요 after a vowel-ending noun. 저는 학생이에요 = I am a student.',
        exercises: [
          { prompt: '저는 학생___。', options: ['이에요', '예요', '하고'], answer: 0, explanation: '학생 ends in a consonant → 이에요.' },
          { prompt: '이것은 커피___。', options: ['이에요', '예요', '은'], answer: 1, explanation: '커피 ends in a vowel → 예요.' },
          { prompt: '저는 의사___ 아니에요.', options: ['가', '이', '를'], answer: 1, explanation: '의사 ends in a vowel → negative uses 이 아니에요.' },
        ],
      }),
      lesson('ko-a1-l3', 'listening', '카페에서 (At the café)', {
        items: [
          { text: '어서 오세요. 주문하시겠어요?', translation: '欢迎光临。您要点单吗？', question: 'What is the staff asking?', options: ['If you want to order', 'If you are leaving', 'If you are alone'], answer: 0 },
          { text: '아메리카노 하나 주세요.', translation: '请给我一杯美式咖啡。', question: 'What did the customer order?', options: ['Latte', 'Americano', 'Tea'], answer: 1 },
        ],
      }),
      lesson('ko-a1-l4', 'speaking', '자기소개 (Self-introduction)', {
        items: [
          { text: '안녕하세요, 저는 알렉스예요.', translation: '你好，我是亚历克斯。', tip: 'Slight rise then fall on 안녕하세요.' },
          { text: '저는 중국 사람이에요.', translation: '我是中国人。', tip: 'Link 사람이에요 smoothly.' },
          { text: '만나서 반갑습니다.', translation: '很高兴见到你。', tip: 'Common closing line of an introduction.' },
        ],
      }),
    ]),
    unit('ko-a1-u2', '일상 · Everyday', '☕', [
      lesson('ko-a1-l5', 'vocab', '음식 (Food)', {
        items: [
          { term: '밥', reading: 'bap', translation: '饭/米饭', example: '밥 먹었어요?', exampleTranslation: '吃饭了吗？' },
          { term: '물', reading: 'mul', translation: '水', example: '물 좀 주세요.', exampleTranslation: '请给我点水。' },
          { term: '김치', reading: 'gimchi', translation: '泡菜', example: '김치를 좋아해요.', exampleTranslation: '我喜欢泡菜。' },
          { term: '고기', reading: 'gogi', translation: '肉', example: '고기를 안 먹어요.', exampleTranslation: '我不吃肉。' },
        ],
      }),
      lesson('ko-a1-l6', 'grammar', '을/를 (object particle)', {
        rule: 'N + 을/를 + verb',
        explanation: 'Mark the object with 을 after a consonant and 를 after a vowel. 밥을 먹어요 = I eat rice.',
        exercises: [
          { prompt: '물___ 마셔요.', options: ['을', '를', '이'], answer: 1, explanation: '물 ends in a vowel → 를.' },
          { prompt: '밥___ 먹어요.', options: ['을', '를', '가'], answer: 0, explanation: '밥 ends in a consonant → 을.' },
          { prompt: '한국어___ 공부해요.', options: ['을', '를', '에'], answer: 1, explanation: '한국어 ends in a vowel → 를.' },
        ],
      }),
      lesson('ko-a1-l7', 'speaking', '좋아하는 것 (Things you like)', {
        items: [
          { text: '저는 음악을 좋아해요.', translation: '我喜欢音乐。', tip: '좋아해요: the second syllable is light.' },
          { text: '주말에 뭐 해요?', translation: '周末做什么？', tip: 'Rising intonation on 뭐 해요.' },
        ],
      }),
    ]),
  ],
};

const koreanA2 = {
  id: 'ko-a2', lang: 'ko', level: 'A2',
  title: '한국어 초급 (TOPIK II)',
  description: 'Use past tense, express reasons and handle common everyday conversations.',
  units: [
    unit('ko-a2-u1', '연결 · Connecting', '🔗', [
      lesson('ko-a2-l1', 'grammar', 'Past tense -았/었어요', {
        rule: 'Verb stem + 았/었 + 어요',
        explanation: 'Past polite ending. Choose 았 for stems with ㅏ/ㅗ vowels, otherwise 었. 하다 → 했어요.',
        exercises: [
          { prompt: '어제 영화를 ___。', options: ['봐요', '봤어요', '보는'], answer: 1, explanation: '보다 → past polite 봤어요.' },
          { prompt: '밥을 ___。', options: ['먹었어요', '먹어요', '먹을'], answer: 0, explanation: '먹다 → past polite 먹었어요.' },
          { prompt: '공부를 ___。', options: ['했어요', '해요', '하다'], answer: 0, explanation: '하다 → past polite 했어요.' },
        ],
      }),
      lesson('ko-a2-l2', 'vocab', '교통 (Transportation)', {
        items: [
          { term: '지하철', reading: 'jihacheol', translation: '地铁', example: '지하철로 가요.', exampleTranslation: '坐地铁去。' },
          { term: '버스', reading: 'beoseu', translation: '公交车', example: '버스를 타요.', exampleTranslation: '坐公交车。' },
          { term: '택시', reading: 'taeksi', translation: '出租车', example: '택시를 불러 주세요.', exampleTranslation: '请帮我叫辆出租车。' },
          { term: '역', reading: 'yeok', translation: '车站', example: '다음 역에서 내려요.', exampleTranslation: '在下一站下车。' },
        ],
      }),
      lesson('ko-a2-l3', 'listening', '길 찾기 (Finding the way)', {
        items: [
          { text: '실례합니다, 시청역이 어디예요?', translation: '打扰一下，市政厅站在哪里？', question: 'What is the person asking about?', options: ['City Hall Station', 'A restaurant', 'A bank'], answer: 0 },
          { text: '이 길로 쭉 가면 왼쪽에 있어요.', translation: '沿着这条路一直走，在左边。', question: 'Where is the station?', options: ['On the right', 'On the left', 'Behind you'], answer: 1 },
        ],
      }),
    ]),
  ],
};

/* ================================================================== */
/* SPANISH                                                             */
/* ================================================================== */
const spanishA1 = {
  id: 'es-a1', lang: 'es', level: 'A1',
  title: 'Español Básico',
  description: 'Pronounce Spanish accurately and handle greetings, numbers and simple needs.',
  units: [
    unit('es-a1-u1', 'Primeros pasos', '👋', [
      lesson('es-a1-l1', 'vocab', 'Saludos (Greetings)', {
        items: [
          { term: 'hola', translation: '你好', example: '¡Hola! ¿Cómo estás?', exampleTranslation: '你好！你好吗？' },
          { term: 'buenos días', translation: '早上好', example: 'Buenos días, señora.', exampleTranslation: '女士，早上好。' },
          { term: 'gracias', translation: '谢谢', example: 'Muchas gracias por todo.', exampleTranslation: '非常感谢这一切。' },
          { term: 'por favor', translation: '请', example: 'Un café, por favor.', exampleTranslation: '请来一杯咖啡。' },
          { term: 'adiós', translation: '再见', example: 'Adiós, hasta mañana.', exampleTranslation: '再见，明天见。' },
        ],
      }),
      lesson('es-a1-l2', 'grammar', 'ser & estar (to be)', {
        rule: 'ser = identity, estar = state',
        explanation: 'Use “ser” for permanent traits (Soy estudiante) and “estar” for temporary states/location (Estoy cansado).',
        exercises: [
          { prompt: 'Yo ___ estudiante.', options: ['soy', 'estoy', 'es'], answer: 0, explanation: 'Identity → soy.' },
          { prompt: 'Ella ___ muy cansada.', options: ['es', 'está', 'soy'], answer: 1, explanation: 'Temporary state → está.' },
          { prompt: 'Nosotros ___ de China.', options: ['somos', 'estamos', 'son'], answer: 0, explanation: 'Origin → somos.' },
        ],
      }),
      lesson('es-a1-l3', 'listening', 'En el mercado', {
        items: [
          { text: '¿Cuánto cuesta esto?', translation: '这个多少钱？', question: 'What is the customer asking?', options: ['The price', 'The time', 'The name'], answer: 0 },
          { text: 'Cuesta cinco euros.', translation: '五欧元。', question: 'How much does it cost?', options: ['5 euros', '15 euros', '50 euros'], answer: 0 },
        ],
      }),
      lesson('es-a1-l4', 'speaking', 'Presentarse', {
        items: [
          { text: 'Me llamo Carlos. Mucho gusto.', translation: '我叫卡洛斯，很高兴认识你。', tip: 'The “ll” sounds like “y”.' },
          { text: '¿Cómo te llamas?', translation: '你叫什么名字？', tip: 'Rising intonation on the question.' },
        ],
      }),
    ]),
  ],
};

const spanishA2 = {
  id: 'es-a2', lang: 'es', level: 'A2',
  title: 'Español en Práctica',
  description: 'Talk about the past, describe people and make travel plans.',
  units: [
    unit('es-a2-u1', 'Pasado & Viajes', '🧳', [
      lesson('es-a2-l1', 'grammar', 'Pretérito indefinido', {
        rule: 'Regular -ar / -er / -ir past',
        explanation: 'Finished past actions: hablé, comí, viví. Use for completed events: “Ayer viajé a Madrid.”',
        exercises: [
          { prompt: 'Ayer ___ a Madrid.', options: ['viajo', 'viajé', 'viajar'], answer: 1, explanation: 'Completed past → viajé.' },
          { prompt: 'Ella ___ una carta.', options: ['escribió', 'escribe', 'escribir'], answer: 0, explanation: 'Past 3rd person → escribió.' },
          { prompt: 'Nosotros ___ tapas anoche.', options: ['comemos', 'comimos', 'comer'], answer: 1, explanation: 'Past nosotros → comimos.' },
        ],
      }),
      lesson('es-a2-l2', 'vocab', 'Viajes (Travel)', {
        items: [
          { term: 'el billete', translation: '车票/机票', example: 'Quiero un billete de ida.', exampleTranslation: '我想要一张单程票。' },
          { term: 'la maleta', translation: '行李箱', example: 'Mi maleta es pequeña.', exampleTranslation: '我的行李箱很小。' },
          { term: 'la llegada', translation: '到达', example: 'La hora de llegada es a las seis.', exampleTranslation: '到达时间是六点。' },
          { term: 'el aeropuerto', translation: '机场', example: 'El aeropuerto está lejos.', exampleTranslation: '机场很远。' },
        ],
      }),
    ]),
  ],
};

/* ================================================================== */
/* FRENCH                                                              */
/* ================================================================== */
const frenchA1 = {
  id: 'fr-a1', lang: 'fr', level: 'A1',
  title: 'Français Débutant',
  description: 'Learn French sounds, greetings and essential phrases for daily life.',
  units: [
    unit('fr-a1-u1', 'Premiers mots', '👋', [
      lesson('fr-a1-l1', 'vocab', 'Salutations (Greetings)', {
        items: [
          { term: 'bonjour', translation: '你好/早上好', example: 'Bonjour, comment allez-vous ?', exampleTranslation: '你好，您好吗？' },
          { term: 'merci', translation: '谢谢', example: 'Merci beaucoup !', exampleTranslation: '非常感谢！' },
          { term: 's’il vous plaît', translation: '请（尊称）', example: 'Un café, s’il vous plaît.', exampleTranslation: '请来一杯咖啡。' },
          { term: 'au revoir', translation: '再见', example: 'Au revoir, à demain.', exampleTranslation: '再见，明天见。' },
          { term: 'excusez-moi', translation: '打扰一下', example: 'Excusez-moi, où est la gare ?', exampleTranslation: '打扰一下，车站在哪里？' },
        ],
      }),
      lesson('fr-a1-l2', 'grammar', 'être & avoir', {
        rule: 'être = to be, avoir = to have',
        explanation: 'être: je suis, tu es, il est, nous sommes, vous êtes, ils sont. avoir: j’ai, tu as, il a, nous avons, vous avez, ils ont.',
        exercises: [
          { prompt: 'Je ___ français.', options: ['suis', 'es', 'est'], answer: 0, explanation: 'Je → suis.' },
          { prompt: 'Tu ___ un livre.', options: ['as', 'a', 'ai'], answer: 0, explanation: 'Tu → as (avoir).' },
          { prompt: 'Nous ___ étudiants.', options: ['sommes', 'êtes', 'sont'], answer: 0, explanation: 'Nous → sommes.' },
        ],
      }),
      lesson('fr-a1-l3', 'speaking', 'Se présenter', {
        items: [
          { text: 'Je m’appelle Marie. Enchanté(e).', translation: '我叫玛丽。很高兴认识你。', tip: 'The final “e” is often silent.' },
          { text: 'J’habite à Paris.', translation: '我住在巴黎。', tip: 'The “h” is silent; link j’habite.' },
        ],
      }),
    ]),
  ],
};

const frenchA2 = {
  id: 'fr-a2', lang: 'fr', level: 'A2',
  title: 'Français en Route',
  description: 'Talk about the past, order food and get around town.',
  units: [
    unit('fr-a2-u1', 'Passé & Cuisine', '🥐', [
      lesson('fr-a2-l1', 'grammar', 'Passé composé', {
        rule: 'avoir/être + participe passé',
        explanation: 'Most verbs use avoir + past participle (j’ai mangé). A small group (aller, venir…) uses être (je suis allé(e)).',
        exercises: [
          { prompt: 'J’___ mangé une pomme.', options: ['ai', 'suis', 'es'], answer: 0, explanation: 'Most verbs take avoir → j’ai mangé.' },
          { prompt: 'Elle ___ allée au marché.', options: ['a', 'est', 'as'], answer: 1, explanation: 'Aller uses être → elle est allée.' },
          { prompt: 'Nous avons ___ du vin.', options: ['boire', 'bu', 'bois'], answer: 1, explanation: 'Past participle of boire is bu.' },
        ],
      }),
      lesson('fr-a2-l2', 'vocab', 'Au restaurant', {
        items: [
          { term: 'l’addition', translation: '账单', example: 'L’addition, s’il vous plaît.', exampleTranslation: '请结账。' },
          { term: 'le plat du jour', translation: '今日特餐', example: 'Quel est le plat du jour ?', exampleTranslation: '今日特餐是什么？' },
          { term: 'l’eau', translation: '水', example: 'Une carafe d’eau, s’il vous plaît.', exampleTranslation: '请来一壶水。' },
          { term: 'délicieux', translation: '美味的', example: 'C’est délicieux !', exampleTranslation: '太好吃了！' },
        ],
      }),
    ]),
  ],
};

/* ================================================================== */
/* GERMAN                                                              */
/* ================================================================== */
const germanA1 = {
  id: 'de-a1', lang: 'de', level: 'A1',
  title: 'Deutsch für Anfänger',
  description: 'Master German greetings, the alphabet and basic sentence structure.',
  units: [
    unit('de-a1-u1', 'Erste Worte', '👋', [
      lesson('de-a1-l1', 'vocab', 'Begrüßungen (Greetings)', {
        items: [
          { term: 'hallo', translation: '你好', example: 'Hallo, wie geht es dir?', exampleTranslation: '你好，你好吗？' },
          { term: 'guten Morgen', translation: '早上好', example: 'Guten Morgen, Frau Müller.', exampleTranslation: '早上好，穆勒女士。' },
          { term: 'danke', translation: '谢谢', example: 'Vielen Dank für deine Hilfe.', exampleTranslation: '非常感谢你的帮助。' },
          { term: 'bitte', translation: '请/不客气', example: 'Bitte schön!', exampleTranslation: '请（不客气）！' },
          { term: 'tschüss', translation: '再见（非正式）', example: 'Tschüss, bis morgen!', exampleTranslation: '再见，明天见！' },
        ],
      }),
      lesson('de-a1-l2', 'grammar', 'sein & haben', {
        rule: 'sein = to be, haben = to have',
        explanation: 'sein: ich bin, du bist, er ist, wir sind, ihr seid, sie sind. haben: ich habe, du hast, er hat, wir haben.',
        exercises: [
          { prompt: 'Ich ___ Student.', options: ['bin', 'bist', 'ist'], answer: 0, explanation: 'ich → bin.' },
          { prompt: 'Du ___ ein Auto.', options: ['habe', 'hast', 'hat'], answer: 1, explanation: 'du → hast.' },
          { prompt: 'Wir ___ aus China.', options: ['bin', 'sind', 'seid'], answer: 1, explanation: 'wir → sind.' },
        ],
      }),
      lesson('de-a1-l3', 'speaking', 'Sich vorstellen', {
        items: [
          { text: 'Ich heiße Lukas. Freut mich.', translation: '我叫卢卡斯，很高兴认识你。', tip: '“ei” sounds like “eye”: heiße.' },
          { text: 'Ich komme aus Deutschland.', translation: '我来自德国。', tip: 'Stress the first syllable: DEUTSCH-land.' },
        ],
      }),
    ]),
  ],
};

const germanA2 = {
  id: 'de-a2', lang: 'de', level: 'A2',
  title: 'Deutsch im Alltag',
  description: 'Handle shopping, past events and everyday conversations in German.',
  units: [
    unit('de-a2-u1', 'Alltag & Perfekt', '🛒', [
      lesson('de-a2-l1', 'grammar', 'Perfekt (past)', {
        rule: 'haben/sein + Partizip II',
        explanation: 'Spoken past: ich habe gemacht. Movement/change verbs use sein: ich bin gegangen.',
        exercises: [
          { prompt: 'Ich ___ Fußball gespielt.', options: ['habe', 'bin', 'ist'], answer: 0, explanation: 'spielen takes haben → habe gespielt.' },
          { prompt: 'Er ___ nach Hause gegangen.', options: ['hat', 'ist', 'sind'], answer: 1, explanation: 'gehen (movement) → ist gegangen.' },
          { prompt: 'Wir haben Kaffee ___.', options: ['trinken', 'getrunken', 'trank'], answer: 1, explanation: 'Partizip II of trinken is getrunken.' },
        ],
      }),
      lesson('de-a2-l2', 'vocab', 'Einkaufen (Shopping)', {
        items: [
          { term: 'das Geschäft', translation: '商店', example: 'Das Geschäft ist geschlossen.', exampleTranslation: '这家店关门了。' },
          { term: 'der Preis', translation: '价格', example: 'Der Preis ist zu hoch.', exampleTranslation: '价格太高了。' },
          { term: 'die Rechnung', translation: '账单/发票', example: 'Kann ich die Rechnung haben?', exampleTranslation: '可以给我账单吗？' },
          { term: 'günstig', translation: '便宜的/划算的', example: 'Das ist sehr günstig.', exampleTranslation: '这个很划算。' },
        ],
      }),
    ]),
  ],
};

/* ================================================================== */
/* CHINESE (Mandarin)                                                  */
/* ================================================================== */
const chineseA1 = {
  id: 'zh-a1', lang: 'zh', level: 'A1',
  title: '中文入门 (HSK 1)',
  description: 'Greet people, introduce yourself and handle everyday basics in Mandarin Chinese.',
  units: [
    unit('zh-a1-u1', '打招呼 · Greetings', '👋', [
      lesson('zh-a1-l1', 'vocab', '基本问候 (Basic greetings)', {
        items: [
          { term: '你好', reading: 'nǐ hǎo', translation: 'hello', example: '你好，我叫安娜。', exampleTranslation: 'Hello, my name is Anna.' },
          { term: '早上好', reading: 'zǎo shang hǎo', translation: 'good morning', example: '早上好，老师！', exampleTranslation: 'Good morning, teacher!' },
          { term: '谢谢', reading: 'xiè xie', translation: 'thank you', example: '谢谢你的帮助。', exampleTranslation: 'Thank you for your help.' },
          { term: '对不起', reading: 'duì bu qǐ', translation: 'sorry', example: '对不起，我迟到了。', exampleTranslation: 'Sorry, I am late.' },
          { term: '再见', reading: 'zài jiàn', translation: 'goodbye', example: '再见，明天见。', exampleTranslation: 'Goodbye, see you tomorrow.' },
          { term: '请问', reading: 'qǐng wèn', translation: 'excuse me (may I ask)', example: '请问，洗手间在哪里？', exampleTranslation: 'Excuse me, where is the restroom?' },
        ],
      }),
      lesson('zh-a1-l2', 'grammar', '是 (to be) & 吗 (questions)', {
        rule: 'A 是 B / A 是 B 吗？',
        explanation: 'Use 是 (shì) like “to be”: 我是学生 = I am a student. Add 吗 (ma) at the end to make a yes/no question, and 不 (bù) before 是 to negate.',
        exercises: [
          { prompt: '我 ___ 学生。', options: ['是', '不', '吗'], answer: 0, explanation: '是 = “to be”: 我是学生 (I am a student).' },
          { prompt: '你是中国人 ___？', options: ['吗', '的', '了'], answer: 0, explanation: '吗 at the end turns a statement into a question.' },
          { prompt: '他 ___ 是我的老师。', options: ['不', '没', '吗'], answer: 0, explanation: '不 negates 是: 他不是 (he is not).' },
          { prompt: '这 ___ 我的书。', options: ['是', '有', '在'], answer: 0, explanation: '是 links a noun to a description: 这是我的书.' },
        ],
      }),
      lesson('zh-a1-l3', 'listening', '在咖啡馆 (At the café)', {
        items: [
          { text: '你好！请问你喝点什么？', translation: 'Hello! What would you like to drink?', question: 'Where does this conversation happen?', options: ['In a café', 'At an airport', 'In a hospital'], answer: 0 },
          { text: '我要一杯咖啡，谢谢。', translation: 'I would like a coffee, thank you.', question: 'What does the customer want?', options: ['Tea', 'Coffee', 'Water'], answer: 1 },
          { text: '一共二十块钱。', translation: 'That is twenty yuan in total.', question: 'How much does it cost?', options: ['¥12', '¥20', '¥22'], answer: 1 },
        ],
      }),
      lesson('zh-a1-l4', 'speaking', '自我介绍 (Self-introduction)', {
        items: [
          { text: '你好，我叫阿历克斯。', translation: 'Hello, my name is Alex.', tip: '我 (wǒ) has a falling-rising tone — let it dip then rise.' },
          { text: '我来自中国。', translation: 'I am from China.', tip: '中国 (Zhōngguó): keep both syllables high and level.' },
          { text: '很高兴认识你。', translation: 'Nice to meet you.', tip: 'Even rhythm across the four syllables.' },
        ],
      }),
    ]),
    unit('zh-a1-u2', '日常生活 · Everyday Life', '🏠', [
      lesson('zh-a1-l5', 'vocab', '数字和时间 (Numbers & time)', {
        items: [
          { term: '一', reading: 'yī', translation: 'one', example: '我要一个苹果。', exampleTranslation: 'I want one apple.' },
          { term: '三', reading: 'sān', translation: 'three', example: '我要三个苹果。', exampleTranslation: 'I want three apples.' },
          { term: '今天', reading: 'jīn tiān', translation: 'today', example: '今天是星期一。', exampleTranslation: 'Today is Monday.' },
          { term: '明天', reading: 'míng tiān', translation: 'tomorrow', example: '明天见！', exampleTranslation: 'See you tomorrow!' },
          { term: '现在', reading: 'xiàn zài', translation: 'now', example: '现在几点？', exampleTranslation: 'What time is it now?' },
        ],
      }),
      lesson('zh-a1-l6', 'grammar', '有 (to have) & negation 没', {
        rule: 'A 有 B / A 没有 B',
        explanation: '有 (yǒu) means “to have”: 我有一个哥哥 = I have an older brother. Unlike 是, 有 is negated with 没 (not 不): 我没有钱 = I do not have money.',
        exercises: [
          { prompt: '我 ___ 一个哥哥。', options: ['有', '是', '在'], answer: 0, explanation: '有 expresses possession.' },
          { prompt: '你 ___ 时间吗？', options: ['有', '是', '的'], answer: 0, explanation: '有时间吗 = Do you have time?' },
          { prompt: '我 ___ 有妹妹。', options: ['没', '不', '无'], answer: 0, explanation: '有 is negated with 没 → 没有.' },
          { prompt: '他 ___ 很多朋友。', options: ['有', '是', '吗'], answer: 0, explanation: '有很多朋友 = has many friends.' },
        ],
      }),
      lesson('zh-a1-l7', 'reading', '我的一天 (My Day)', {
        passage: '我叫陆西。我每天早上六点起床。我和家人一起吃早饭，然后坐公交车去学校。晚上我做作业，睡觉前看一会儿书。',
        translation: 'My name is Lucy. I get up at six every morning. I eat breakfast with my family, then take the bus to school. In the evening I do my homework and read for a while before I sleep.',
        questions: [
          { prompt: 'What time does Lucy get up?', options: ['At six', 'At seven', 'At eight'], answer: 0 },
          { prompt: 'How does Lucy go to school?', options: ['By car', 'By bus', 'On foot'], answer: 1 },
        ],
      }),
      lesson('zh-a1-l8', 'speaking', '喜欢 (Things you like)', {
        items: [
          { text: '我很喜欢音乐。', translation: 'I really like music.', tip: '很 (hěn) softens the adjective — say it lightly.' },
          { text: '你喜欢中国菜吗？', translation: 'Do you like Chinese food?', tip: 'Rising intonation on the final 吗.' },
        ],
      }),
    ]),
  ],
};

const chineseA2 = {
  id: 'zh-a2', lang: 'zh', level: 'A2',
  title: '中文初级 (HSK 2)',
  description: 'Talk about the past, share experiences and get around town with everyday Mandarin.',
  units: [
    unit('zh-a2-u1', '过去与出行 · Past & Travel', '🚇', [
      lesson('zh-a2-l1', 'grammar', '了 (completed) & 过 (experience)', {
        rule: 'Verb + 了 (done) / Verb + 过 (have ever)',
        explanation: 'Add 了 after a verb for a completed action (我吃了 = I have eaten) and 过 for past experience (我去过北京 = I have been to Beijing). “have not ever” uses 没有 … 过.',
        exercises: [
          { prompt: '我昨天看 ___ 一个电影。', options: ['了', '着', '过'], answer: 0, explanation: '了 marks the completed action 看了.' },
          { prompt: '你吃 ___ 饭了吗？', options: ['了', '着', '的'], answer: 0, explanation: '吃了饭 = have eaten.' },
          { prompt: '我去 ___ 北京。', options: ['过', '了', '着'], answer: 0, explanation: '过 expresses past experience: 去过.' },
          { prompt: '我 ___ 去过日本。', options: ['没', '不', '了'], answer: 0, explanation: 'Past experience is negated with 没 → 没去过.' },
        ],
      }),
      lesson('zh-a2-l2', 'vocab', '交通 (Transportation)', {
        items: [
          { term: '地铁', reading: 'dì tiě', translation: 'subway', example: '我坐地铁去上班。', exampleTranslation: 'I take the subway to work.' },
          { term: '公共汽车', reading: 'gōng gòng qì chē', translation: 'bus', example: '公共汽车来了。', exampleTranslation: 'The bus has arrived.' },
          { term: '出租车', reading: 'chū zū chē', translation: 'taxi', example: '请帮我叫一辆出租车。', exampleTranslation: 'Please call a taxi for me.' },
          { term: '火车站', reading: 'huǒ chē zhàn', translation: 'train station', example: '火车站在前面。', exampleTranslation: 'The train station is ahead.' },
          { term: '飞机', reading: 'fēi jī', translation: 'airplane', example: '我坐飞机去上海。', exampleTranslation: 'I go to Shanghai by plane.' },
        ],
      }),
      lesson('zh-a2-l3', 'listening', '问路 (Asking directions)', {
        items: [
          { text: '请问，火车站在哪里？', translation: 'Excuse me, where is the train station?', question: 'What is the person looking for?', options: ['A train station', 'A hotel', 'A restaurant'], answer: 0 },
          { text: '一直走，然后向左转。', translation: 'Go straight, then turn left.', question: 'Which way should they turn?', options: ['Left', 'Right', 'Back'], answer: 0 },
        ],
      }),
    ]),
  ],
};

/* ------------------------------------------------------------------ */
/* Assemble catalog                                                    */
/* ------------------------------------------------------------------ */
const RAW_COURSES = [
  englishA1, englishA2, englishB1,
  japaneseA1, japaneseA2,
  koreanA1, koreanA2,
  spanishA1, spanishA2,
  frenchA1, frenchA2,
  germanA1, germanA2,
  chineseA1, chineseA2,
];

const COURSES = RAW_COURSES.map((c) => {
  const meta = LANGUAGES[c.lang];
  const lvl = LEVELS[c.level];
  let totalLessons = 0;
  let totalXp = 0;
  c.units.forEach((u) => u.lessons.forEach((l) => { totalLessons += 1; totalXp += l.xp; }));
  return Object.assign({}, c, {
    language: meta.name,
    nativeName: meta.native,
    flag: meta.flag,
    speechCode: meta.code,
    levelName: lvl.name,
    levelNameZh: lvl.zh,
    accent: lvl.color,
    totalLessons,
    totalXp,
  });
});

const COURSE_MAP = Object.fromEntries(COURSES.map((c) => [c.id, c]));
const LESSON_MAP = {};
COURSES.forEach((c) => c.units.forEach((u) =>
  u.lessons.forEach((l) => { LESSON_MAP[l.id] = { lesson: l, course: c, unit: u }; })));

module.exports = { LANGUAGES, LEVELS, COURSES, COURSE_MAP, LESSON_MAP };
