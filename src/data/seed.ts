import type { Db, Question, GameSettings } from '../types';
import { englishTopics, englishQuestions, englishSets, englishGames } from './english';
import { scienceTopics, scienceQuestions, scienceSets, scienceGames, SCIENCE_CONTENT_VERSION } from './science';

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
      aiEnabled: true, aiRequireSources: true, contentVersion: SCIENCE_CONTENT_VERSION,
    },
    students: [
      { id: 'st_1', name: 'Aya', avatar: '👩‍🚀', color: '#a855f7', pin: '1111', xp: 0, badges: [], streak: 0 },
      { id: 'st_2', name: 'Dareen', avatar: '🦄', color: '#22d3ee', pin: '2222', xp: 0, badges: [], streak: 0 },
    ],
    subjects: [
      { id: 's_en', name: 'English', description: 'Present Simple, telling the time and new words from your workbook.', icon: '📘', color: '#8b5cf6', order: 0, createdAt: now },
      { id: 's_math', name: 'Mathematics', description: 'Numbers, fractions and problem solving.', icon: '🧮', color: '#f59e0b', order: 1, createdAt: now },
      { id: 's_sci', name: 'Science', description: 'Space, nature and electrical energy – how things work.', icon: '🔭', color: '#10b981', order: 2, createdAt: now },
    ],
    topics: [
      ...englishTopics,
      ...scienceTopics,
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
    questions: [...englishQuestions, ...scienceQuestions, ...questions],
    sets: [
      { id: 'set_1', title: 'Fractions Warm-up', subjectId: 's_math', topicId: 't_math_frac', questionIds: questions.filter(x => x.topicId === 't_math_frac').map(x => x.id), kind: 'exercise', timePerQuestion: 0, assignedTo: ['st_1', 'st_2'], showHints: true, createdAt: now },
      ...englishSets,
      ...scienceSets,
    ],
    games: [
      ...englishGames(defaultGameSettings),
      ...scienceGames(defaultGameSettings),
      { id: 'g_1', name: 'Space Quiz Battle', template: 'quiz_battle', subjectId: 's_sci', topicIds: ['t_sci_space'], questionIds: [], settings: { ...defaultGameSettings }, assignedTo: ['st_1', 'st_2'], competitive: true, published: true, createdAt: now },
      { id: 'g_3', name: 'Times-Table Race', template: 'knowledge_race', subjectId: 's_math', topicIds: ['t_math_mult'], questionIds: [], settings: { ...defaultGameSettings, timePerQuestion: 15 }, assignedTo: ['st_1', 'st_2'], competitive: true, published: true, createdAt: now },
      { id: 'g_4', name: 'Fraction Escape Room', template: 'escape_room', subjectId: 's_math', topicIds: ['t_math_frac'], questionIds: [], settings: { ...defaultGameSettings, numQuestions: 5, mode: 'single' }, assignedTo: ['st_1', 'st_2'], competitive: false, published: true, createdAt: now },
      { id: 'g_6', name: 'Brain Jeopardy: Mixed', template: 'brain_jeopardy', subjectId: 's_sci', topicIds: ['t_sci_space'], questionIds: [], settings: { ...defaultGameSettings, numQuestions: 9 }, assignedTo: ['st_1', 'st_2'], competitive: true, published: true, createdAt: now },
      { id: 'g_8', name: 'Survival: Times Tables', template: 'survival', subjectId: 's_math', topicIds: ['t_math_mult', 't_math_frac'], questionIds: [], settings: { ...defaultGameSettings, numQuestions: 20, maxMistakes: 3, timePerQuestion: 12, mode: 'single' }, assignedTo: ['st_1', 'st_2'], competitive: false, published: true, createdAt: now },
      { id: 'g_10', name: 'Mystery Challenge', template: 'mystery_challenge', subjectId: 's_sci', topicIds: ['t_sci_space'], questionIds: [], settings: { ...defaultGameSettings, numQuestions: 6, mode: 'single' }, assignedTo: ['st_1', 'st_2'], competitive: false, published: true, createdAt: now },
    ],
    activity: [],
  };
}
