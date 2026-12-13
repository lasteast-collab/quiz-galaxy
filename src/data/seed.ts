import type { Db, Question, GameSettings } from '../types';

// Starter content so the platform is usable on first launch.
// Student progress always starts empty — nothing is hardcoded.

const now = Date.now();
let n = 0;
const q = (p: Omit<Question, 'id' | 'createdAt' | 'source'>): Question => ({ ...p, id: `q_seed_${++n}`, createdAt: now + n, source: 'manual' });

export const defaultGameSettings: GameSettings = {
  difficulty: 'mixed', numQuestions: 8, timePerQuestion: 20, duration: 0,
  pointsCorrect: 100, pointsWrong: 0, speedBonus: true, maxMistakes: 3,
  theme: 'nebula', sound: true, mode: 'both',
};

export function makeSeed(): Db {
  n = 0;
  const questions: Question[] = [
    // English – Vocabulary: Animals & Nature
    q({ subjectId: 's_en', topicId: 't_en_vocab', type: 'mcq', difficulty: 'easy', prompt: 'What is the opposite of "ancient"?', options: ['Old', 'Modern', 'Broken', 'Huge'], correctIndex: 1, explanation: '"Ancient" means very old, so the opposite is "modern".', hint: 'Think of something brand new.' }),
    q({ subjectId: 's_en', topicId: 't_en_vocab', type: 'truefalse', difficulty: 'easy', prompt: '"Enormous" means very small.', correctBool: false, explanation: '"Enormous" means extremely large.' }),
    q({ subjectId: 's_en', topicId: 't_en_vocab', type: 'matching', difficulty: 'medium', prompt: 'Match each word with its meaning.', pairs: [{ left: 'Brave', right: 'Not afraid' }, { left: 'Curious', right: 'Wants to know' }, { left: 'Generous', right: 'Likes to give' }, { left: 'Fragile', right: 'Breaks easily' }], explanation: 'These adjectives describe character and qualities.' }),
    q({ subjectId: 's_en', topicId: 't_en_vocab', type: 'short', difficulty: 'medium', prompt: 'Write a synonym for "happy".', accepted: ['glad', 'joyful', 'cheerful', 'pleased', 'delighted', 'content'], hint: 'It starts with g, j or c…', explanation: 'Synonyms include glad, joyful, cheerful, delighted.' }),
    q({ subjectId: 's_en', topicId: 't_en_vocab', type: 'mcq', difficulty: 'medium', prompt: 'Which word means "to look at something carefully"?', options: ['Ignore', 'Examine', 'Forget', 'Hurry'], correctIndex: 1, explanation: 'To examine is to inspect closely.' }),
    q({ subjectId: 's_en', topicId: 't_en_vocab', type: 'mcq', difficulty: 'hard', prompt: 'Choose the best meaning of "reluctant".', options: ['Very excited', 'Unwilling', 'Extremely fast', 'Well known'], correctIndex: 1, explanation: 'Reluctant = not wanting to do something.' }),
    // English – Grammar: Present Simple vs Continuous
    q({ subjectId: 's_en', topicId: 't_en_grammar', type: 'fill', difficulty: 'easy', prompt: 'Complete the sentence.', text: 'She [[plays]] tennis every Saturday.', explanation: 'Present simple for habits: she plays.' }),
    q({ subjectId: 's_en', topicId: 't_en_grammar', type: 'fill', difficulty: 'medium', prompt: 'Complete with the correct verb form.', text: 'Look! The children [[are playing]] in the garden.', explanation: '"Look!" signals something happening now → present continuous.' }),
    q({ subjectId: 's_en', topicId: 't_en_grammar', type: 'word_order', difficulty: 'medium', prompt: 'Put the words in the correct order.', sequence: ['I', 'am', 'reading', 'a', 'book', 'now'], explanation: 'Subject + am/is/are + verb-ing.' }),
    q({ subjectId: 's_en', topicId: 't_en_grammar', type: 'sentence_order', difficulty: 'hard', prompt: 'Put the story in order.', sequence: ['Tom wakes up at seven o\'clock.', 'He brushes his teeth and gets dressed.', 'He eats breakfast with his family.', 'Then he walks to school.'], explanation: 'Follow the daily routine from morning onwards.' }),
    q({ subjectId: 's_en', topicId: 't_en_grammar', type: 'truefalse', difficulty: 'easy', prompt: '"He go to school every day" is grammatically correct.', correctBool: false, explanation: 'Third person singular needs -s: "He goes".' }),
    q({ subjectId: 's_en', topicId: 't_en_grammar', type: 'reading', difficulty: 'medium', prompt: 'Why is Maya at the library today?', passage: 'Maya usually plays football after school. Today, however, she is sitting in the library because she is preparing for her science test tomorrow.', options: ['She always goes there', 'She is studying for a test', 'Football was cancelled', 'She is meeting a friend'], correctIndex: 1, explanation: 'The text says she is preparing for her science test.' }),
    q({ subjectId: 's_en', topicId: 't_en_grammar', type: 'open', difficulty: 'hard', prompt: 'Write two sentences about what you are doing this week (present continuous).', rubric: 'Uses am/is/are + verb-ing correctly in two sentences.' }),
    // Math – Fractions
    q({ subjectId: 's_math', topicId: 't_math_frac', type: 'math', difficulty: 'easy', prompt: 'What is 1/2 + 1/4? (answer as a decimal)', numeric: 0.75, tolerance: 0.001, explanation: '1/2 = 2/4, so 2/4 + 1/4 = 3/4 = 0.75', hint: 'Make the denominators the same.' }),
    q({ subjectId: 's_math', topicId: 't_math_frac', type: 'mcq', difficulty: 'easy', prompt: 'Which fraction is equal to 2/4?', options: ['1/3', '1/2', '3/4', '2/3'], correctIndex: 1, explanation: 'Divide top and bottom by 2: 2/4 = 1/2.' }),
    q({ subjectId: 's_math', topicId: 't_math_frac', type: 'dragdrop', difficulty: 'medium', prompt: 'Sort the fractions: less than ½ or greater than ½?', buckets: [{ name: 'Less than ½', items: ['1/3', '1/5', '2/7'] }, { name: 'Greater than ½', items: ['3/4', '5/6', '7/10'] }], explanation: 'Compare each fraction with 0.5.' }),
    q({ subjectId: 's_math', topicId: 't_math_frac', type: 'math', difficulty: 'medium', prompt: 'What is 3/5 of 40?', numeric: 24, tolerance: 0, explanation: '40 ÷ 5 = 8, then 8 × 3 = 24.' }),
    q({ subjectId: 's_math', topicId: 't_math_frac', type: 'truefalse', difficulty: 'medium', prompt: '3/8 is greater than 1/2.', correctBool: false, explanation: '1/2 = 4/8, and 3/8 < 4/8.' }),
    q({ subjectId: 's_math', topicId: 't_math_frac', type: 'mcq', difficulty: 'hard', prompt: 'What is 2/3 × 3/4?', options: ['1/2', '5/7', '6/7', '1/4'], correctIndex: 0, explanation: '(2×3)/(3×4) = 6/12 = 1/2.' }),
    // Math – Multiplication
    q({ subjectId: 's_math', topicId: 't_math_mult', type: 'math', difficulty: 'easy', prompt: '7 × 6 = ?', numeric: 42, tolerance: 0, explanation: '7 × 6 = 42.' }),
    q({ subjectId: 's_math', topicId: 't_math_mult', type: 'math', difficulty: 'easy', prompt: '9 × 8 = ?', numeric: 72, tolerance: 0, explanation: '9 × 8 = 72.' }),
    q({ subjectId: 's_math', topicId: 't_math_mult', type: 'math', difficulty: 'medium', prompt: '12 × 12 = ?', numeric: 144, tolerance: 0, explanation: '12 × 12 = 144.' }),
    q({ subjectId: 's_math', topicId: 't_math_mult', type: 'mcq', difficulty: 'medium', prompt: 'Which is equal to 6 × 7?', options: ['3 × 14', '5 × 8', '4 × 11', '2 × 20'], correctIndex: 0, explanation: '3 × 14 = 42 = 6 × 7.' }),
    q({ subjectId: 's_math', topicId: 't_math_mult', type: 'math', difficulty: 'hard', prompt: '25 × 16 = ?', numeric: 400, tolerance: 0, explanation: '25 × 16 = 25 × 4 × 4 = 100 × 4 = 400.' }),
    q({ subjectId: 's_math', topicId: 't_math_mult', type: 'matching', difficulty: 'medium', prompt: 'Match each product to its answer.', pairs: [{ left: '6 × 9', right: '54' }, { left: '7 × 8', right: '56' }, { left: '4 × 12', right: '48' }, { left: '5 × 11', right: '55' }] }),
    // Science – Solar System
    q({ subjectId: 's_sci', topicId: 't_sci_space', type: 'mcq', difficulty: 'easy', prompt: 'Which planet is closest to the Sun?', options: ['Venus', 'Earth', 'Mercury', 'Mars'], correctIndex: 2, explanation: 'Mercury is the first planet from the Sun.' }),
    q({ subjectId: 's_sci', topicId: 't_sci_space', type: 'truefalse', difficulty: 'easy', prompt: 'The Moon produces its own light.', correctBool: false, explanation: 'The Moon reflects sunlight.' }),
    q({ subjectId: 's_sci', topicId: 't_sci_space', type: 'mcq', difficulty: 'medium', prompt: 'What is the largest planet in our solar system?', options: ['Saturn', 'Jupiter', 'Neptune', 'Earth'], correctIndex: 1, explanation: 'Jupiter is the largest planet.' }),
    q({ subjectId: 's_sci', topicId: 't_sci_space', type: 'sentence_order', difficulty: 'medium', prompt: 'Order the planets from the Sun outwards.', sequence: ['Mercury', 'Venus', 'Earth', 'Mars'], explanation: 'My Very Easy Method…' }),
    q({ subjectId: 's_sci', topicId: 't_sci_space', type: 'short', difficulty: 'medium', prompt: 'Which planet is known as the Red Planet?', accepted: ['mars'], explanation: 'Iron oxide makes Mars look red.' }),
    q({ subjectId: 's_sci', topicId: 't_sci_space', type: 'image', difficulty: 'easy', prompt: 'Which planet is famous for the rings you can see here?', image: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120"><rect width="200" height="120" fill="#0b0b2e"/><ellipse cx="100" cy="60" rx="80" ry="18" fill="none" stroke="#e8c27a" stroke-width="6"/><circle cx="100" cy="60" r="34" fill="#d9a65b"/><path d="M20 60a80 18 0 0 0 160 0" fill="none" stroke="#f3d79c" stroke-width="6"/></svg>'), options: ['Mars', 'Saturn', 'Venus', 'Mercury'], correctIndex: 1, explanation: 'Saturn has the most visible ring system.' }),
    q({ subjectId: 's_sci', topicId: 't_sci_space', type: 'mcq', difficulty: 'hard', prompt: 'Why do we have seasons on Earth?', options: ['Earth\'s distance from the Sun changes a lot', 'Earth\'s axis is tilted', 'The Sun gets hotter in summer', 'The Moon blocks sunlight in winter'], correctIndex: 1, explanation: 'The 23.5° tilt changes how directly sunlight hits each hemisphere.' }),
    q({ subjectId: 's_sci', topicId: 't_sci_space', type: 'dragdrop', difficulty: 'hard', prompt: 'Sort into rocky planets and gas giants.', buckets: [{ name: 'Rocky', items: ['Mercury', 'Earth', 'Mars'] }, { name: 'Gas giants', items: ['Jupiter', 'Saturn'] }] }),
  ];

  return {
    settings: {
      teacherName: 'Teacher', teacherPin: '0000',
      competitionTemplates: ['quiz_battle', 'knowledge_race', 'brain_jeopardy', 'lucky_wheel', 'memory_match', 'word_master', 'boss_battle'],
      aiEnabled: true, aiRequireSources: true,
    },
    students: [
      { id: 'st_1', name: 'Aya', avatar: '👩‍🚀', color: '#a855f7', pin: '1111', xp: 0, badges: [], streak: 0 },
      { id: 'st_2', name: 'Dareen', avatar: '🦄', color: '#22d3ee', pin: '2222', xp: 0, badges: [], streak: 0 },
    ],
    subjects: [
      { id: 's_en', name: 'English', description: 'Vocabulary, grammar and reading skills.', icon: '📘', color: '#8b5cf6', order: 0, createdAt: now },
      { id: 's_math', name: 'Mathematics', description: 'Numbers, fractions and problem solving.', icon: '🧮', color: '#f59e0b', order: 1, createdAt: now },
      { id: 's_sci', name: 'Science', description: 'Explore space, nature and how things work.', icon: '🔭', color: '#10b981', order: 2, createdAt: now },
    ],
    topics: [
      { id: 't_en_vocab', subjectId: 's_en', title: 'Describing Words', chapter: 'Unit 1', order: 0,
        explanation: 'Adjectives are words that describe nouns. They tell us what something is like: its size, colour, feeling or quality.',
        notes: '• Adjectives usually come before a noun: a brave knight.\n• Synonyms have similar meanings (big / large).\n• Antonyms have opposite meanings (ancient / modern).',
        examples: ['The enormous whale swam past.', 'She is a curious and generous girl.'],
        vocabulary: [{ term: 'ancient', definition: 'very old' }, { term: 'enormous', definition: 'extremely large' }, { term: 'curious', definition: 'eager to know or learn' }, { term: 'fragile', definition: 'easily broken' }, { term: 'generous', definition: 'happy to give to others' }, { term: 'reluctant', definition: 'unwilling to do something' }, { term: 'brave', definition: 'ready to face danger' }, { term: 'examine', definition: 'to look at closely' }],
        images: [], materials: [] },
      { id: 't_en_grammar', subjectId: 's_en', title: 'Present Simple vs Continuous', chapter: 'Unit 2', order: 1,
        explanation: 'Use the present simple for habits and facts (I play). Use the present continuous for actions happening now (I am playing).',
        notes: '• Present simple: he/she/it + verb-s.\n• Present continuous: am/is/are + verb-ing.\n• Signal words: every day, usually (simple) — now, look!, at the moment (continuous).',
        examples: ['I walk to school every day.', 'Right now I am walking to school.'],
        vocabulary: [{ term: 'habit', definition: 'something you do regularly' }, { term: 'routine', definition: 'a usual order of doing things' }],
        images: [], materials: [] },
      { id: 't_math_frac', subjectId: 's_math', title: 'Fractions', chapter: 'Chapter 3', order: 0,
        explanation: 'A fraction shows part of a whole. The bottom number (denominator) says how many equal parts; the top (numerator) says how many we have.',
        notes: '• To add fractions, make the denominators equal first.\n• Simplify by dividing top and bottom by the same number.\n• To find a fraction of a number: divide by the denominator, multiply by the numerator.',
        examples: ['1/2 + 1/4 = 2/4 + 1/4 = 3/4', '3/5 of 40 = (40 ÷ 5) × 3 = 24'],
        vocabulary: [{ term: 'numerator', definition: 'top number of a fraction' }, { term: 'denominator', definition: 'bottom number of a fraction' }, { term: 'equivalent', definition: 'equal in value' }],
        images: [], materials: [] },
      { id: 't_math_mult', subjectId: 's_math', title: 'Multiplication Masters', chapter: 'Chapter 1', order: 1,
        explanation: 'Multiplication is repeated addition. 4 × 3 means four groups of three.',
        notes: '• Order does not matter: 6 × 7 = 7 × 6.\n• Break big numbers apart: 25 × 16 = 25 × 4 × 4.',
        examples: ['7 × 6 = 42', '12 × 12 = 144'], vocabulary: [{ term: 'product', definition: 'the answer to a multiplication' }, { term: 'factor', definition: 'a number being multiplied' }],
        images: [], materials: [] },
      { id: 't_sci_space', subjectId: 's_sci', title: 'The Solar System', chapter: 'Space', order: 0,
        explanation: 'The solar system is the Sun and everything that orbits it: eight planets, their moons, asteroids and comets.',
        notes: '• Order: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.\n• Inner planets are rocky; outer planets are gas or ice giants.\n• Seasons are caused by the tilt of Earth\'s axis.',
        examples: ['Jupiter is so large that more than 1,300 Earths could fit inside it.'],
        vocabulary: [{ term: 'orbit', definition: 'path around a star or planet' }, { term: 'planet', definition: 'large body orbiting a star' }, { term: 'comet', definition: 'icy body with a glowing tail' }, { term: 'gravity', definition: 'force that pulls objects together' }],
        images: [], materials: [] },
    ],
    questions,
    sets: [
      { id: 'set_1', title: 'Fractions Warm-up', subjectId: 's_math', topicId: 't_math_frac', questionIds: questions.filter(x => x.topicId === 't_math_frac').map(x => x.id), kind: 'exercise', timePerQuestion: 0, assignedTo: ['st_1', 'st_2'], showHints: true, createdAt: now },
      { id: 'set_2', title: 'English Unit 1–2 Practice Test', subjectId: 's_en', questionIds: questions.filter(x => x.subjectId === 's_en' && x.type !== 'open').map(x => x.id), kind: 'test', timePerQuestion: 45, dueDate: new Date(now + 6 * 864e5).toISOString().slice(0, 10), assignedTo: ['st_1', 'st_2'], showHints: false, createdAt: now },
    ],
    games: [
      { id: 'g_1', name: 'Space Quiz Battle', template: 'quiz_battle', subjectId: 's_sci', topicIds: ['t_sci_space'], questionIds: [], settings: { ...defaultGameSettings }, assignedTo: ['st_1', 'st_2'], competitive: true, published: true, createdAt: now },
      { id: 'g_2', name: 'Vocabulary Memory', template: 'memory_match', subjectId: 's_en', topicIds: ['t_en_vocab'], questionIds: [], settings: { ...defaultGameSettings, numQuestions: 6, timePerQuestion: 0 }, assignedTo: ['st_1', 'st_2'], competitive: true, published: true, createdAt: now },
      { id: 'g_3', name: 'Times-Table Race', template: 'knowledge_race', subjectId: 's_math', topicIds: ['t_math_mult'], questionIds: [], settings: { ...defaultGameSettings, timePerQuestion: 15 }, assignedTo: ['st_1', 'st_2'], competitive: true, published: true, createdAt: now },
      { id: 'g_4', name: 'Fraction Escape Room', template: 'escape_room', subjectId: 's_math', topicIds: ['t_math_frac'], questionIds: [], settings: { ...defaultGameSettings, numQuestions: 5, mode: 'single' }, assignedTo: ['st_1', 'st_2'], competitive: false, published: true, createdAt: now },
      { id: 'g_5', name: 'Wheel of Knowledge', template: 'lucky_wheel', subjectId: 's_en', topicIds: ['t_en_vocab', 't_en_grammar'], questionIds: [], settings: { ...defaultGameSettings }, assignedTo: ['st_1', 'st_2'], competitive: true, published: true, createdAt: now },
      { id: 'g_6', name: 'Brain Jeopardy: Mixed', template: 'brain_jeopardy', subjectId: 's_sci', topicIds: ['t_sci_space'], questionIds: [], settings: { ...defaultGameSettings, numQuestions: 9 }, assignedTo: ['st_1', 'st_2'], competitive: true, published: true, createdAt: now },
      { id: 'g_7', name: 'Word Master: Adjectives', template: 'word_master', subjectId: 's_en', topicIds: ['t_en_vocab'], questionIds: [], settings: { ...defaultGameSettings, numQuestions: 6 }, assignedTo: ['st_1', 'st_2'], competitive: true, published: true, createdAt: now },
      { id: 'g_8', name: 'Survival: Times Tables', template: 'survival', subjectId: 's_math', topicIds: ['t_math_mult', 't_math_frac'], questionIds: [], settings: { ...defaultGameSettings, numQuestions: 20, maxMistakes: 3, timePerQuestion: 12, mode: 'single' }, assignedTo: ['st_1', 'st_2'], competitive: false, published: true, createdAt: now },
      { id: 'g_9', name: 'Boss Battle: Grammar Golem', template: 'boss_battle', subjectId: 's_en', topicIds: ['t_en_grammar', 't_en_vocab'], questionIds: [], settings: { ...defaultGameSettings, numQuestions: 8 }, assignedTo: ['st_1', 'st_2'], competitive: true, published: true, createdAt: now },
      { id: 'g_10', name: 'Mystery Challenge', template: 'mystery_challenge', subjectId: 's_sci', topicIds: ['t_sci_space'], questionIds: [], settings: { ...defaultGameSettings, numQuestions: 6, mode: 'single' }, assignedTo: ['st_1', 'st_2'], competitive: false, published: true, createdAt: now },
    ],
    activity: [],
  };
}
