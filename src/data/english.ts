import type { Game, GameSettings, Question, Topic, ExerciseSet } from '../types';

/**
 * English content built from the teacher's workbook pages
 * (Present Simple, What's the time?, timetable, New Words lists and Word Practice pages).
 * Translations are Arabic / Hebrew, as printed in the book.
 */
const S = 's_en';
let n = 0;
const at = Date.now();
type QIn = Omit<Question, 'id' | 'createdAt' | 'source' | 'subjectId'>;
const q = (p: QIn): Question => ({ ...p, subjectId: S, id: `q_en2_${String(++n).padStart(3, '0')}`, createdAt: at + n, source: 'manual' });

export const T_GRAMMAR = 't_en_present';
export const T_TIME = 't_en_time';
export const T_WP1 = 't_en_wp1';
export const T_NW1 = 't_en_nw1';
export const T_NW2 = 't_en_nw2';

export const englishTopics: Topic[] = [
  {
    id: T_GRAMMAR, subjectId: S, title: 'Present Simple – Positive', chapter: 'Grammar', order: 0,
    explanation: 'We use the **Present Simple** to talk about habits, routines and facts.\nWith **he / she / it** we usually add **s** to the verb: *He drinks water.*\n\nI drink water · You drink water · We drink water · They drink water\nHe drinks water · She drinks water · It drinks water',
    notes: 'Spelling rules – He / She / It\n• Verbs ending in ss, sh, ch, x, o → add **es**: guess → guesses, wash → washes, watch → watches, mix → mixes, do → does, go → goes.\n• Consonant + y → change y to **ies**: cry → cries, study → studies, carry → carries.\n• Most other verbs → add **s**: play → plays, bake → bakes.\n\nTime expressions\n• Before the verb (after the verb be): always, usually, often, sometimes, never.\n• At the start or end of the sentence: every day / week / month / year, once a day / week / month / year, in the morning / afternoon / evening, on Friday / Saturday, at five o\'clock / night.',
    examples: ['She catches the train every morning.', 'I play basketball on Wednesdays.', 'He goes to work every day.', 'It rains in the winter.', 'John tries to get to school early.', 'Molly visits her grandma once a week.'],
    vocabulary: [{ term: 'always', definition: 'دائمًا / תמיד' }, { term: 'usually', definition: 'عادةً / בדרך כלל' }, { term: 'often', definition: 'غالبًا / לעיתים קרובות' }, { term: 'sometimes', definition: 'أحيانًا / לפעמים' }, { term: 'never', definition: 'أبدًا / אף פעם' }],
    images: [], materials: [],
  },
  {
    id: T_TIME, subjectId: S, title: "What's the Time? & Timetables", chapter: 'Speaking', order: 1,
    explanation: "Two ways to say the time:\n7:00 – It's seven o'clock.\n7:15 – It's seven fifteen. / It's **a quarter past** seven.\n7:30 – It's seven thirty. / It's **half past** seven.\n7:45 – It's seven forty-five. / It's **a quarter to** eight.",
    notes: '• "past" = after the hour; "to" = before the next hour.\n• A quarter = 15 minutes, half = 30 minutes.\n• On a timetable, "Leaves" is when the train goes, "Arrives" is when it gets there.',
    examples: ["8:30 – It's half past eight.", "9:45 – It's a quarter to ten.", "10:15 – It's a quarter past ten."],
    vocabulary: [{ term: 'leave', definition: 'يغادر / לצאת' }, { term: 'arrive', definition: 'يصل / להגיע' }, { term: 'ticket', definition: 'تذكرة / כרטיס' }, { term: 'quarter', definition: 'ربع / רבע' }],
    images: [], materials: [{ id: 'm_timetable', name: "Be'er Sheva Train Station timetable", addedAt: at, text: "Be'er Sheva Train Station\nTrain to | Leaves | Arrives | Tickets\nTel Aviv | 8:30 | 10:00 | 27 shekels\nHaifa | 9:00 | 11:30 | 53 shekels\nTel Aviv | 9:30 | 11:00 | 27 shekels\nBinyamina | 9:45 | 11:45 | 48 shekels\nHaifa | 10:00 | 12:30 | 53 shekels\nAshkelon | 10:15 | 11:15 | 20 shekels\nThe line goes from Be'er Sheva to Ashkelon, Tel Aviv, Binyamina and Haifa." }],
  },
  {
    id: T_WP1, subjectId: S, title: 'Word Practice 1', chapter: 'Vocabulary', order: 2,
    explanation: 'New words: against, competition, mean, perfect, tasty, all the time, could, message, pocket, collect, instead, only, so.',
    notes: '• **could** is the past of can: I could ride a bike when I was four.\n• **instead of** = in place of something.\n• **so** = that is why: I was tired, so I went to bed.',
    examples: ['In football, one team plays against another team.', 'My brother collects pencils. He has a hundred!', 'Green means go.', 'Susan is hungry because she only ate a sandwich for lunch.'],
    vocabulary: [
      { term: 'against', definition: 'ضدّ / נגד' }, { term: 'competition', definition: 'مسابقة، مباراة / תחרות' }, { term: 'mean', definition: 'يعني، أي / פירושו' },
      { term: 'perfect', definition: 'كامل، رائع / מושלם' }, { term: 'tasty', definition: 'لذيذ، شهي / טעים' }, { term: 'all the time', definition: 'طول الوقت / כל הזמן' },
      { term: 'could', definition: 'إستطاع، قدر على / (היה) יכול' }, { term: 'message', definition: 'رسالة / הודעה' }, { term: 'pocket', definition: 'جيب / כיס' },
      { term: 'collect', definition: 'يجمع / לאסוף' }, { term: 'instead', definition: 'بدلاً من / במקום' }, { term: 'only', definition: 'فقط / רק' }, { term: 'so', definition: 'لذلك، بحيث / כך ש-, לכן' },
    ],
    images: [], materials: [],
  },
  {
    id: T_NW1, subjectId: S, title: 'New Words 1', chapter: 'Vocabulary', order: 3,
    explanation: 'New words: come home, feel well, invite, really, date, get the flu, keep, should, excellent, if, make a mistake, tell a story.',
    notes: '• **keep + verb-ing** = continue: Keep studying!\n• **should** = it is a good idea: You should take an umbrella.\n• **if** = in case: If you are hungry, you can eat an apple.',
    examples: ['When I get the flu, I stay in bed.', 'Sara wants to invite us to dinner on Friday.', 'Jack comes home from work at 16:00.', 'You should take an umbrella. It\'s raining!'],
    vocabulary: [
      { term: 'come home', definition: 'يعود للبيت / לחזור הביתה' }, { term: 'feel well', definition: 'يشعر بخير / להרגיש טוב' }, { term: 'invite', definition: 'يدعو / להזמין' },
      { term: 'really', definition: 'جدًا / מאוד' }, { term: 'date', definition: 'موعد / פגישה' }, { term: 'get the flu', definition: 'يصاب بالإنفلونزا / לחלות בשפעת' },
      { term: 'keep', definition: 'يواصل، يستمرّ / להמשיך' }, { term: 'should', definition: 'ينبغي، يجب / רצוי, צריך' }, { term: 'excellent', definition: 'ممتاز / מצוין' },
      { term: 'if', definition: 'إذا / אם' }, { term: 'make a mistake', definition: 'يُخطئ / לטעות' }, { term: 'tell a story', definition: 'يحكي قصّة / לספר סיפור' },
    ],
    images: [], materials: [],
  },
  {
    id: T_NW2, subjectId: S, title: 'New Words 2', chapter: 'Vocabulary', order: 4,
    explanation: 'New words: a while, both, kiss, much, sorry, almost, full, medical, nurse, believe, get better, miss, see.',
    notes: '• **both** = the two of them: Both of my parents like pizza.\n• **miss** = not catch something in time: I missed the bus.\n• **see** = meet: I see my grandparents every week.',
    examples: ["I'm sorry to hear that you hurt your foot.", 'Be careful. The cup is full of water.', 'My sister is sick. I want her to get better soon.', 'How much does this ticket cost?'],
    vocabulary: [
      { term: 'a while', definition: 'بعض الوقت / זמן מה' }, { term: 'both', definition: 'كلاهما، كلا / שני, שניהם' }, { term: 'kiss', definition: 'قبلة، بوسة / נשיקה' },
      { term: 'much', definition: 'كثير / הרבה' }, { term: 'sorry', definition: 'آسف / מצטער' }, { term: 'almost', definition: 'تقريبًا / כמעט' },
      { term: 'full', definition: 'ممتلئ، كامل / מלא' }, { term: 'medical', definition: 'طبّيّ / רפואי' }, { term: 'nurse', definition: 'ممرّضة / אחות' },
      { term: 'believe', definition: 'يؤمن / להאמין' }, { term: 'get better', definition: 'يشفى / להחלים' }, { term: 'miss', definition: 'يفوّت / לפספס' }, { term: 'see', definition: 'يلتقي / לפגוש' },
    ],
    images: [], materials: [],
  },
];

const tf = (topicId: string, prompt: string, correctBool: boolean, explanation?: string, difficulty: Question['difficulty'] = 'easy') => q({ topicId, type: 'truefalse', prompt, correctBool, explanation, difficulty });
const mc = (topicId: string, prompt: string, options: string[], correct: number, explanation?: string, difficulty: Question['difficulty'] = 'easy', hint?: string) => q({ topicId, type: 'mcq', prompt, options, correctIndex: correct, explanation, difficulty, hint });
const fill = (topicId: string, text: string, prompt: string, explanation?: string, difficulty: Question['difficulty'] = 'medium', hint?: string) => q({ topicId, type: 'fill', text, prompt, explanation, difficulty, hint });
const pairs = (topicId: string, prompt: string, list: [string, string][], difficulty: Question['difficulty'] = 'easy') => q({ topicId, type: 'matching', prompt, pairs: list.map(([left, right]) => ({ left, right })), difficulty });

// ───────── Present Simple ─────────
const g: Question[] = [
  // Highlight the subject and the verb
  ...([
    ['I play basketball on Wednesdays.', ['I play', 'play basketball', 'basketball on', 'on Wednesdays'], 0],
    ['He goes to work every day.', ['goes to', 'He goes', 'to work', 'every day'], 1],
    ["We eat dinner at six o'clock.", ['eat dinner', 'dinner at', 'We eat', "six o'clock"], 2],
    ['It rains in the winter.', ['It rains', 'rains in', 'in the', 'the winter'], 0],
    ['John tries to get to school early.', ['tries to', 'to get', 'John tries', 'to school'], 2],
    ['Molly visits her grandma once a week.', ['visits her', 'Molly visits', 'her grandma', 'once a week'], 1],
  ] as [string, string[], number][]).map(([s, opts, c]) => {
    const [subj, verb] = [opts[c].split(' ').slice(0, -1).join(' '), opts[c].split(' ').slice(-1)[0]];
    return mc(T_GRAMMAR, `Find the subject + verb: “${s}”`, opts, c, `The subject is “${subj}” and the verb is “${verb}”.`, 'easy', 'Who does it? What do they do?');
  }),
  // s / es / ies
  q({ topicId: T_GRAMMAR, type: 'dragdrop', difficulty: 'medium', prompt: 'He / She / It: which ending does each verb take?', buckets: [{ name: '+ s', items: ['bake', 'give', 'play', 'bring'] }, { name: '+ es', items: ['wash', 'finish', 'go', 'push'] }, { name: 'y → ies', items: ['study', 'carry', 'fly', 'copy'] }], explanation: 'bakes, gives, plays, brings · washes, finishes, goes, pushes · studies, carries, flies, copies', hint: 'sh, ch, ss, x, o → es. Consonant + y → ies.' }),
  ...([['wash', 'washes'], ['study', 'studies'], ['play', 'plays'], ['watch', 'watches'], ['fly', 'flies'], ['go', 'goes'], ['mix', 'mixes'], ['cry', 'cries']] as const).map(([v, ans]) =>
    fill(T_GRAMMAR, `She [[${ans}]] (${v}) every day.`, 'Write the verb with the correct ending.', `${v} → ${ans}`, 'easy')),
  // Circle the correct words
  mc(T_GRAMMAR, 'I ___ to music in the car.', ['listen', 'listens'], 0, 'With I we don\'t add s.'),
  mc(T_GRAMMAR, 'My friend and I ___ to read books about animals.', ['like', 'likes'], 0, '"My friend and I" = we → like.'),
  mc(T_GRAMMAR, 'My teacher always ___ me.', ['help', 'helps'], 1, 'My teacher = she/he → helps.'),
  mc(T_GRAMMAR, 'We ___ to school at eight o\'clock.', ['go', 'goes'], 0, 'With we we don\'t add es.'),
  mc(T_GRAMMAR, 'Emily and Lucy ___ TV at night.', ['watch', 'watches'], 0, 'Emily and Lucy = they → watch.'),
  mc(T_GRAMMAR, 'The baby ___ when he\'s hungry.', ['cry', 'cries'], 1, 'The baby = he → cry becomes cries.'),
  // Complete the sentences (carry, drink, catch, wake up, live, write)
  fill(T_GRAMMAR, 'Dad [[drinks]] coffee once a day.', 'Use: carry · drink · catch · wake up · live · write', 'Dad = he → drinks.', 'easy'),
  fill(T_GRAMMAR, 'Billy [[writes]] all the words in his notebook.', 'Use: carry · drink · catch · wake up · live · write', 'Billy = he → writes.'),
  fill(T_GRAMMAR, 'I always [[wake up]] early.', 'Use: carry · drink · catch · wake up · live · write', 'With I → wake up (no s).'),
  fill(T_GRAMMAR, 'Adi [[carries]] a heavy bag to school every day.', 'Use: carry · drink · catch · wake up · live · write', 'carry → carries (consonant + y).'),
  fill(T_GRAMMAR, 'You [[live]] in a big house.', 'Use: carry · drink · catch · wake up · live · write', 'With you → live (no s).'),
  fill(T_GRAMMAR, 'Noa usually [[catches]] the train at 7:00.', 'Use: carry · drink · catch · wake up · live · write', 'catch ends in ch → catches.', 'hard'),
  // Time expressions – word order
  q({ topicId: T_GRAMMAR, type: 'word_order', difficulty: 'medium', prompt: 'Put the words in order.', sequence: ['She', 'always', 'drinks', 'water'], explanation: 'always comes before the verb.' }),
  q({ topicId: T_GRAMMAR, type: 'word_order', difficulty: 'medium', prompt: 'Put the words in order.', sequence: ['He', 'never', 'watches', 'TV', 'at', 'night'], explanation: 'never comes before the verb.' }),
  q({ topicId: T_GRAMMAR, type: 'word_order', difficulty: 'hard', prompt: 'Put the words in order.', sequence: ['We', 'visit', 'our', 'grandma', 'once', 'a', 'week'], explanation: '"once a week" goes at the end.' }),
  q({ topicId: T_GRAMMAR, type: 'word_order', difficulty: 'hard', prompt: 'Put the words in order.', sequence: ['On', 'Friday', 'my', 'sister', 'usually', 'bakes', 'a', 'cake'], explanation: '"On Friday" can start the sentence; usually comes before the verb.' }),
  tf(T_GRAMMAR, '"Sometimes" usually comes before the verb: "I sometimes play football."', true, 'always, usually, often, sometimes, never come before the verb.'),
  tf(T_GRAMMAR, '"He go to school every day" is correct.', false, 'He → goes.'),
  // Write examples (teacher reviews)
  ...([['sometimes', 'I sometimes eat pizza.'], ['always', 'I always brush my teeth.'], ['never', 'I never drink coffee.'], ['every Friday', 'I visit my grandma every Friday.'], ['once a year', 'I go to the beach once a year.']] as const).map(([w, ex]) =>
    q({ topicId: T_GRAMMAR, type: 'open', difficulty: 'hard', prompt: `Write a full sentence about something you do “${w}”.`, rubric: `A full Present Simple sentence using “${w}”. Example: ${ex}` })),
];

// ───────── Time & timetable ─────────
const TT = "Be'er Sheva Train Station\n\nTrain to · Leaves · Arrives · Ticket\nTel Aviv · 8:30 · 10:00 · 27 shekels\nHaifa · 9:00 · 11:30 · 53 shekels\nTel Aviv · 9:30 · 11:00 · 27 shekels\nBinyamina · 9:45 · 11:45 · 48 shekels\nHaifa · 10:00 · 12:30 · 53 shekels\nAshkelon · 10:15 · 11:15 · 20 shekels";
const rd = (prompt: string, options: string[], correct: number, explanation: string, difficulty: Question['difficulty'] = 'medium') => q({ topicId: T_TIME, type: 'reading', passage: TT, prompt, options, correctIndex: correct, explanation, difficulty });
const t: Question[] = [
  pairs(T_TIME, 'Match the time to how we say it.', [['7:00', "seven o'clock"], ['7:15', 'a quarter past seven'], ['7:30', 'half past seven'], ['7:45', 'a quarter to eight']]),
  mc(T_TIME, "7:15 – It's a quarter ___ seven.", ['past', 'to', 'half'], 0, '15 minutes after seven = a quarter past seven.'),
  mc(T_TIME, "7:45 – It's a quarter to ___.", ['seven', 'eight', 'nine'], 1, '15 minutes before eight = a quarter to eight.'),
  mc(T_TIME, "What time is it? 8:30", ["It's half past eight.", "It's half past nine.", "It's a quarter to eight."], 0, '8:30 = eight thirty = half past eight.'),
  mc(T_TIME, "What time is it? 9:45", ["It's a quarter past nine.", "It's a quarter to ten.", "It's nine fifteen."], 1, '9:45 = nine forty-five = a quarter to ten.', 'medium'),
  mc(T_TIME, "What time is it? 10:15", ["It's ten fifteen.", "It's ten fifty.", "It's a quarter to ten."], 0, '10:15 = ten fifteen = a quarter past ten.'),
  tf(T_TIME, "\"It's seven thirty\" and \"It's half past seven\" mean the same time.", true, 'Both are 7:30.'),
  tf(T_TIME, "12:45 is \"a quarter past twelve\".", false, '12:45 = a quarter to one.', 'medium'),
  rd('What time does the train leave for Binyamina?', ['9:00', '9:45', '11:45', '10:15'], 1, 'Binyamina · Leaves 9:45.'),
  rd('What time does the train arrive in Ashkelon?', ['10:15', '11:00', '11:15', '12:30'], 2, 'Ashkelon · Arrives 11:15.'),
  rd('How many trains go to Tel Aviv?', ['1', '2', '3', '4'], 1, 'Two trains: 8:30 and 9:30.'),
  rd('How much does a ticket to Haifa cost?', ['27 shekels', '48 shekels', '53 shekels', '20 shekels'], 2, 'Haifa · 53 shekels.'),
  rd('Which train is the cheapest?', ['Tel Aviv', 'Ashkelon', 'Binyamina', 'Haifa'], 1, 'Ashkelon costs only 20 shekels.', 'hard'),
  rd('You want to be in Haifa before 12:00. Which train do you take?', ['The 9:00 train', 'The 10:00 train', 'The 9:45 train', 'The 10:15 train'], 0, 'The 9:00 train arrives at 11:30. The 10:00 train arrives at 12:30.', 'hard'),
  q({ topicId: T_TIME, type: 'math', difficulty: 'hard', passage: TT, prompt: 'How many minutes is the trip from Be\'er Sheva to Ashkelon?', numeric: 60, tolerance: 0, unit: 'minutes', explanation: '10:15 → 11:15 = 60 minutes.' }),
];

// ───────── Word Practice 1 (against, competition, …) ─────────
const w1: Question[] = [
  pairs(T_WP1, 'Match the word to its translation.', [['against', 'ضدّ / נגד'], ['all the time', 'طول الوقت / כל הזמן'], ['collect', 'يجمع / לאסוף'], ['competition', 'مسابقة / תחרות'], ['could', 'إستطاع / (היה) יכול']]),
  pairs(T_WP1, 'Match the word to its translation.', [['instead', 'بدلاً من / במקום'], ['mean', 'يعني / פירושו'], ['message', 'رسالة / הודעה'], ['only', 'فقط / רק']]),
  pairs(T_WP1, 'Match the word to its translation.', [['perfect', 'كامل، رائع / מושלם'], ['pocket', 'جيب / כיס'], ['so', 'لذلك / לכן'], ['tasty', 'لذيذ / טעים']]),
  mc(T_WP1, '👖 Look at the jeans. The arrow points to a …', ['pocket', 'message'], 0, 'A pocket is a small "bag" in your clothes.'),
  mc(T_WP1, '⚽ Two football teams play … each other.', ['only', 'against'], 1, 'One team plays against another team.'),
  mc(T_WP1, '🐚 She has lots of shells. She likes to … them.', ['collect', 'mean'], 0, 'To collect = to keep many things of one kind.'),
  mc(T_WP1, '💯 100 on the test! The test is …', ['tasty', 'perfect'], 1, '100 = perfect.'),
  tf(T_WP1, "It's good to eat candy instead of vegetables.", false),
  tf(T_WP1, 'Shoes have pockets.', false),
  tf(T_WP1, "It's important to sleep so you aren't tired.", true),
  tf(T_WP1, 'In football, one team plays against another team.', true),
  tf(T_WP1, 'Everyone thinks fish is tasty.', false, 'Not everyone likes fish!'),
  tf(T_WP1, 'Green means go.', true),
  mc(T_WP1, 'You can send messages to … Which one does NOT fit?', ['your mom', 'your friend', 'your dog'], 2, 'You send messages to your mom and your friend — not to your dog.', 'medium'),
  mc(T_WP1, '… usually have pockets in them. Which one does NOT fit?', ['Pants', 'Socks', 'Jackets'], 1, 'Pants and jackets have pockets; socks don\'t.', 'medium'),
  mc(T_WP1, 'You can collect … Which one does NOT fit?', ['time', 'books', 'toys'], 0, 'You can collect books and toys — not time.', 'medium'),
  mc(T_WP1, 'Competitions are usually … Which one does NOT fit?', ['fun', 'difficult', 'clean'], 2, 'Competitions are fun and difficult.', 'medium'),
  ...([
    ['I [[could]] ride a bike when I was only four years old.', 'could'], ['Today is a [[perfect]] day to go to the beach.', 'perfect'],
    ['My brother [[collects]] pencils. He has a hundred!', 'collects'], ['My sister and I love to take pictures. We do it [[all the time]].', 'all the time'],
    ['Susan is hungry because she [[only]] ate a sandwich for lunch.', 'only'], ['I like to watch tennis [[competitions]] on TV.', 'competitions'],
    ['The girl\'s name is Agam and it [[means]] "lake" in Hebrew.', 'means'],
  ] as const).map(([text], i) => fill(T_WP1, text, 'Use: could · collects · means · all the time · perfect · only · competitions', undefined, i < 2 ? 'easy' : 'medium')),
  ...['What does your family do all the time?', 'What do you collect?', 'Who sends messages to you?', 'What do you think is a tasty lunch?', 'Where is the perfect place for a picnic?']
    .map(p => q({ topicId: T_WP1, type: 'open', difficulty: 'hard', prompt: `Answer in a full sentence: ${p}`, rubric: 'A full sentence that uses the bold word correctly.' })),
];

// ───────── New Words 1 ─────────
const w2: Question[] = [
  pairs(T_NW1, 'Match the word to its translation.', [['come home', 'يعود للبيت / לחזור הביתה'], ['date', 'موعد / פגישה'], ['excellent', 'ممتاز / מצוין'], ['feel well', 'يشعر بخير / להרגיש טוב']]),
  pairs(T_NW1, 'Match the word to its translation.', [['get the flu', 'يصاب بالإنفلونزا / לחלות בשפעת'], ['if', 'إذا / אם'], ['invite', 'يدعو / להזמין'], ['keep', 'يواصل / להמשיך']]),
  pairs(T_NW1, 'Match the word to its translation.', [['make a mistake', 'يُخطئ / לטעות'], ['really', 'جدًا / מאוד'], ['should', 'ينبغي / רצוי, צריך'], ['tell a story', 'يحكي قصّة / לספר סיפור']]),
  mc(T_NW1, 'Which picture shows “get the flu”?', ['😄 A girl relaxing and reading in a chair', '🤒 A girl in bed with a thermometer'], 1),
  mc(T_NW1, 'Which picture shows “tell a story”?', ['📖 A teacher reading a book to children', '🎮 Two boys playing a video game'], 0),
  mc(T_NW1, 'Which picture shows “keep walking”?', ['🚶‍♂️ Two men walking in the park', '📱 Two men standing and looking at a phone'], 0),
  mc(T_NW1, 'Which picture shows “come home”?', ['🚪 A woman leaving her house', '🏠 A woman walking into her kitchen with her bag'], 1),
  mc(T_NW1, 'Which picture shows “feel well”?', ['🤕 A boy holding his head', '🏀 A boy playing basketball'], 1),
  mc(T_NW1, 'Which one shows “make a mistake”?', ['✗ realy', '✓ really'], 0, '"realy" is spelled wrong — that\'s a mistake!'),
  pairs(T_NW1, 'Match A and B to make sentences.', [['The movie is excellent so', "I'm watching it again."], ['When I get the flu,', 'I stay in bed.'], ['My family really likes to', 'travel in the summer.'], ['Keep studying', 'if you want to do well on the test.'], ['Sara wants to invite us', 'to dinner on Friday.'], ['If you are hungry,', 'you can eat an apple.']], 'medium'),
  ...[
    'Ben is very sick. I hope he [[feels well]] soon.', 'My grandmother likes to [[tell stories]] when we see her.', 'I made a [[date]] to meet my friend for ice cream.',
    'John plays the piano really well and never [[makes mistakes]].', 'Jack [[comes home]] from work at 16:00.', 'You [[should]] take an umbrella. It\'s raining!',
  ].map((text, i) => fill(T_NW1, text, 'Use: tell stories · comes home · feels well · date · makes mistakes · should', undefined, i < 2 ? 'easy' : 'medium')),
  q({ topicId: T_NW1, type: 'open', difficulty: 'hard', prompt: '💬 Dad: "Your birthday is next week. Do you want to have a party?" Write your text message back.', rubric: 'Uses at least four of: should, invite, really, excellent, if, feel well, date.' }),
  q({ topicId: T_NW1, type: 'open', difficulty: 'hard', prompt: '💬 Nina: "Do you want to come over tomorrow at 13:00?" Write your text message back.', rubric: 'Uses at least four of: should, invite, really, excellent, if, feel well, date.' }),
  q({ topicId: T_NW1, type: 'open', difficulty: 'hard', prompt: '💬 Tom: "Let\'s play basketball." Write your text message back.', rubric: 'Uses at least four of: should, invite, really, excellent, if, feel well, date.' }),
];

// ───────── New Words 2 ─────────
const w3: Question[] = [
  pairs(T_NW2, 'Match the word to its translation.', [['a while', 'بعض الوقت / זמן מה'], ['almost', 'تقريبًا / כמעט'], ['believe', 'يؤمن / להאמין'], ['both', 'كلاهما / שניהם'], ['full', 'ممتلئ / מלא']]),
  pairs(T_NW2, 'Match the word to its translation.', [['get better', 'يشفى / להחלים'], ['kiss', 'قبلة / נשיקה'], ['medical', 'طبّيّ / רפואי'], ['miss', 'يفوّت / לפספס']]),
  pairs(T_NW2, 'Match the word to its translation.', [['much', 'كثير / הרבה'], ['nurse', 'ممرّضة / אחות'], ['see', 'يلتقي / לפגוש'], ['sorry', 'آسف / מצטער']]),
  mc(T_NW2, '👦👦 Two friends meet after school. They … each other.', ['see', 'kiss', 'nurse', 'full'], 0),
  mc(T_NW2, '👩‍⚕️ A woman in a hospital uniform with a clipboard. She is a …', ['kiss', 'nurse', 'see', 'get better'], 1),
  mc(T_NW2, '🥛 A glass of water up to the top. The glass is …', ['full', 'almost', 'much', 'both'], 0),
  mc(T_NW2, '🏥 A smiling girl in a hospital bed. She wants to …', ['miss', 'get better', 'believe', 'see'], 1),
  mc(T_NW2, '😘 A mom gives her son a …', ['nurse', 'full', 'kiss', 'while'], 2),
  pairs(T_NW2, 'Match A and B to make sentences.', [["I'm sorry to hear", 'that you hurt your foot.'], ['I am almost finished', 'my homework.'], ['Be careful. The cup is', 'full of water.'], ['How much', 'does this ticket cost?'], ['Both of my parents', 'like pizza.'], ['My sister is sick. I want her to', 'get better soon.'], ["You shouldn't believe", 'everything that you read.']], 'medium'),
  ...[
    "It's [[almost]] time to go. Are you ready?", "Yossi wants to get on the bus, but it's [[full]].", 'It takes Maya [[a while]] to do her homework every day.',
    "Sam is busy and doesn't have [[much]] time to watch TV.", 'Some people [[believe]] that they can do anything they want.',
  ].map((text, i) => fill(T_NW2, text, 'Use: full · believe · almost · a while · much', undefined, i < 2 ? 'easy' : 'medium')),
  ...([['see', 'a story', 'You see a doctor or a friend.'], ['miss', 'a pocket', 'You miss a bus or a party.'], ['call', 'a reason', 'You call a nurse or a neighbor.'], ['send', 'a year', 'You send a message or a kiss.'], ['work at', 'a pocket', 'You work at a medical center or a school.'], ['wait for', 'an island', 'You wait for a while or an hour.']] as const).map(([verb, odd, ex]) => {
    const opts: Record<string, string[]> = { see: ['a doctor', 'a friend', 'a story'], miss: ['a bus', 'a pocket', 'a party'], call: ['a nurse', 'a neighbor', 'a reason'], send: ['a year', 'a message', 'a kiss'], 'work at': ['a medical center', 'a school', 'a pocket'], 'wait for': ['a while', 'an island', 'an hour'] };
    return mc(T_NW2, `Which one does NOT go with “${verb}”?`, opts[verb], opts[verb].indexOf(odd), ex, 'medium');
  }),
  ...([['My mother is a nurse.', 'nurse'], ['I see my grandparents every week.', 'see'], ['Both of my parents are teachers.', 'Both'], ["I don't like to miss school.", 'miss'], ['I give my parents a kiss before I go to sleep.', 'kiss'], ['I feel sorry for cats that live in the street.', 'sorry']] as const)
    .map(([s, w]) => q({ topicId: T_NW2, type: 'open', difficulty: 'medium', prompt: `Translate “${w}” in: “${s}” — then write if it is true for you (✔ or ✘).`, rubric: 'Correct translation of the bold word, plus ✔/✘.' })),
];

export const englishQuestions: Question[] = [...g, ...t, ...w1, ...w2, ...w3];

const ids = (topic: string, filter: (q: Question) => boolean = () => true) => englishQuestions.filter(x => x.topicId === topic && filter(x)).map(x => x.id);
const page = (re: RegExp) => (x: Question) => re.test(x.prompt + (x.text ?? ''));
const both = ['st_1', 'st_2'];
const set = (id: string, title: string, topicId: string, questionIds: string[], extra: Partial<ExerciseSet> = {}): ExerciseSet => ({ id, title, subjectId: S, topicId, questionIds, kind: 'exercise', timePerQuestion: 0, assignedTo: both, showHints: true, createdAt: at, ...extra });

export const englishSets: ExerciseSet[] = [
  set('set_en_g1', 'Grammar: Find the subject + verb', T_GRAMMAR, ids(T_GRAMMAR, page(/^Find the subject/))),
  set('set_en_g2', 'Grammar: s / es / ies', T_GRAMMAR, ids(T_GRAMMAR, x => x.type === 'dragdrop' || /Write the verb with the correct ending/.test(x.prompt))),
  set('set_en_g3', 'Grammar: Circle the correct words', T_GRAMMAR, ids(T_GRAMMAR, x => x.type === 'mcq' && x.prompt.includes('___'))),
  set('set_en_g4', 'Grammar: Complete the sentences', T_GRAMMAR, ids(T_GRAMMAR, page(/^Use: carry/))),
  set('set_en_g5', 'Grammar: Time expressions', T_GRAMMAR, ids(T_GRAMMAR, x => x.type === 'word_order' || x.type === 'truefalse')),
  set('set_en_g6', 'Grammar: Write examples', T_GRAMMAR, ids(T_GRAMMAR, x => x.type === 'open'), { showHints: false }),
  set('set_en_t1', "What's the time?", T_TIME, ids(T_TIME, x => x.type !== 'reading' && x.type !== 'math')),
  set('set_en_t2', "Be'er Sheva train timetable", T_TIME, ids(T_TIME, x => x.type === 'reading' || x.type === 'math')),
  set('set_en_w1', 'Word Practice 1', T_WP1, ids(T_WP1, x => x.type !== 'open')),
  set('set_en_w1o', 'Word Practice 1: Answer the questions', T_WP1, ids(T_WP1, x => x.type === 'open'), { showHints: false }),
  set('set_en_n1', 'New Words 1', T_NW1, ids(T_NW1, x => x.type !== 'open')),
  set('set_en_n1o', 'New Words 1: Write text messages', T_NW1, ids(T_NW1, x => x.type === 'open'), { showHints: false }),
  set('set_en_n2', 'New Words 2', T_NW2, ids(T_NW2, x => x.type !== 'open')),
  set('set_en_n2o', 'New Words 2: Translate and tick', T_NW2, ids(T_NW2, x => x.type === 'open'), { showHints: false }),
  {
    id: 'set_en_test', title: 'English Test: Present Simple & New Words', subjectId: S, kind: 'test', timePerQuestion: 45, assignedTo: both, showHints: false, createdAt: at,
    dueDate: new Date(at + 6 * 864e5).toISOString().slice(0, 10),
    questionIds: [
      ...ids(T_GRAMMAR, x => x.type === 'mcq' && x.prompt.includes('___')).slice(0, 4), ...ids(T_GRAMMAR, page(/^Use: carry/)).slice(1, 4), ids(T_GRAMMAR, x => x.type === 'dragdrop')[0],
      ...ids(T_TIME, x => x.type === 'reading').slice(0, 3), ...ids(T_WP1, x => x.type === 'truefalse').slice(0, 3), ...ids(T_NW1, x => x.type === 'fill').slice(0, 3), ...ids(T_NW2, x => x.type === 'fill').slice(0, 3),
    ],
  },
];

export function englishGames(defaults: GameSettings): Game[] {
  const g = (id: string, name: string, template: Game['template'], topicIds: string[], s: Partial<GameSettings> = {}, competitive = true): Game =>
    ({ id, name, template, subjectId: S, topicIds, questionIds: [], settings: { ...defaults, ...s }, assignedTo: both, competitive, published: true, createdAt: at });
  return [
    g('g_2', 'Word Memory: New Words 2', 'memory_match', [T_NW2], { numQuestions: 6, timePerQuestion: 0 }),
    g('g_5', 'Wheel of English', 'lucky_wheel', [T_GRAMMAR, T_WP1, T_NW1, T_NW2]),
    g('g_7', 'Word Master: New Words 1', 'word_master', [T_NW1], { numQuestions: 6 }),
    g('g_9', 'Boss Battle: Present Simple', 'boss_battle', [T_GRAMMAR], { numQuestions: 10 }),
    g('g_en_time', "Race the Clock: What's the Time?", 'knowledge_race', [T_TIME], { timePerQuestion: 25 }),
    g('g_en_jeo', 'English Jeopardy', 'brain_jeopardy', [T_GRAMMAR, T_TIME, T_WP1, T_NW1, T_NW2], { numQuestions: 15 }),
    g('g_en_mem1', 'Word Memory: Word Practice 1', 'memory_match', [T_WP1], { numQuestions: 6, timePerQuestion: 0 }),
  ];
}

/** Ids of the original sample English content that this replaces. */
export const OLD_ENGLISH = { topics: ['t_en_vocab', 't_en_grammar'], sets: ['set_2'] };
export const ENGLISH_CONTENT_VERSION = 2;

/**
 * Replace the old sample English content with the workbook content.
 * Keeps all student history. Returns the updated database (pure function).
 */
export function applyEnglishUpdate<D extends { topics: Topic[]; questions: Question[]; sets: ExerciseSet[]; games: Game[]; subjects: { id: string; description: string }[]; settings: { contentVersion?: number } }>(db: D, defaults: GameSettings): D {
  const next = structuredClone(db);
  const oldTopics = new Set(OLD_ENGLISH.topics);
  next.topics = next.topics.filter(t => !oldTopics.has(t.id));
  next.questions = next.questions.filter(x => !oldTopics.has(x.topicId));
  const liveQ = new Set(next.questions.map(x => x.id));
  next.sets = next.sets.filter(x => !OLD_ENGLISH.sets.includes(x.id)).map(x => ({ ...x, questionIds: x.questionIds.filter(id => liveQ.has(id) || englishQuestions.some(e => e.id === id)) })).filter(x => x.questionIds.length > 0 || x.subjectId !== S);
  const add = <T extends { id: string }>(arr: T[], items: T[]) => { for (const it of items) { const i = arr.findIndex(a => a.id === it.id); i >= 0 ? (arr[i] = it) : arr.push(it); } };
  add(next.topics, englishTopics); add(next.questions, englishQuestions); add(next.sets, englishSets);
  // English games: replace the old sample games, keep any game the teacher made.
  next.games = next.games.filter(x => !(x.subjectId === S && x.topicIds.some(t => oldTopics.has(t))));
  add(next.games, englishGames(defaults));
  const en = next.subjects.find(x => x.id === S); if (en) en.description = 'Present Simple, telling the time and new words from your workbook.';
  next.settings.contentVersion = ENGLISH_CONTENT_VERSION;
  return next;
}
