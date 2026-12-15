import type { Game, GameSettings, Question, Topic, ExerciseSet } from '../types';

/**
 * Science content built from the teacher's textbook pages
 * (Science & Technology, Grade 6 · Chapter 3: Electrical energy, pp. 48–64).
 * Arabic, as in the book. Summaries are written for the app, not copied from the book.
 */
const S = 's_sci';
let n = 0;
const at = Date.now();
type QIn = Omit<Question, 'id' | 'createdAt' | 'source' | 'subjectId'>;
const q = (p: QIn): Question => ({ ...p, subjectId: S, id: `q_sci3_${String(++n).padStart(3, '0')}`, createdAt: at + n, source: 'manual' });
const svg = (body: string) => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 130">${body}</svg>`);

export const T_NATURE = 't_sci_el_nature';
export const T_SOLAR = 't_sci_el_solar';
export const T_GEN = 't_sci_el_gen';
export const T_PLANT = 't_sci_el_plant';
export const T_WAYS = 't_sci_el_ways';
const CH = 'الفصل الثالث: الطاقة الكهربائية';

export const scienceTopics: Topic[] = [
  {
    id: T_NATURE, subjectId: S, title: 'الطاقة الكهربائية في الطبيعة', chapter: CH, order: 1,
    explanation: 'الكهرباء موجودة في الطبيعة بثلاثة أشكال:\n• **الكهرباء الساكنة**: عندما نحكّ جسمين ببعضهما قد يُشحن الجسم، والجسم المشحون يجذب إليه أشياء خفيفة.\n• **البرق (الصاعقة)**: شرارة كهربائية ضخمة تنتقل من غيمة إلى غيمة أو من غيمة إلى الأرض.\n• **الكهرباء في أجسام الكائنات الحيّة**: مثل سمك الطوربيد والسمك الرعّاد، وجسم الإنسان (القلب والدماغ).',
    notes: '• كمية الطاقة في الكهرباء الساكنة **قليلة جدًا** فلا تكفي لتشغيل الأجهزة.\n• البرق طاقته **هائلة** لكننا لا نعرف متى وأين ستصيب البرقة التالية، لذلك لا نستطيع استغلاله.\n• الكهرباء في أجسام الحيوانات قليلة ولا يمكن استغلالها كمصدر لتوليد الكهرباء.\n• **لذلك** نحتاج إلى **إنتاج** الطاقة الكهربائية بأنفسنا.',
    examples: ['مسطرة بلاستيكية نفركها بقطعة صوف تجذب قطع ورق صغيرة.', 'مشط مرّرناه في الشعر الجاف يجذب الورق.', 'بالون منفوخ نحكّه بقميص صوف يفصل الفلفل الأسود عن الملح.', 'جهاز تخطيط كهربائية القلب يسجّل إشارات القلب الكهربائية.'],
    vocabulary: [
      { term: 'الكهرباء الساكنة', definition: 'شحنة تنتج من احتكاك الأجسام ببعضها' },
      { term: 'البرق', definition: 'شرارة كهربائية ضخمة بين الغيوم أو إلى الأرض' },
      { term: 'الجسم المشحون', definition: 'يجذب نحوه أشياء خفيفة' },
      { term: 'سمك الطوربيد', definition: 'سمك مسطّح يعيش في قاع البحر ويصدر كهرباء' },
      { term: 'تخطيط كهربائية القلب', definition: 'جهاز يسجّل إشارات القلب الكهربائية' },
    ],
    images: [], materials: [],
  },
  {
    id: T_SOLAR, subjectId: S, title: 'الخلية الشمسية', chapter: CH, order: 2,
    explanation: '**الخلية الشمسية** حلّ تكنولوجي يُنتج طاقة كهربائية من طاقة الشمس.\nفي الخلية الشمسية تتحوّل **الطاقة الضوئية** إلى **طاقة كهربائية**.\n\nالمُدخَل: ضوء الشمس ← المرحلة: تحويل الطاقة في الخلية ← المُخرَج: طاقة كهربائية.',
    notes: 'استخدامات الخلية الشمسية:\n• أجهزة إضاءة في المفارق تخزّن الطاقة في النهار وتضيء في الليل.\n• أجهزة في الحقول الزراعية (مناطق مفتوحة).\n• الأقمار الاصطناعية.\n• لافتات محطات الحافلات التي تُخبر عن موعد وصول الحافلة.\n• أنظمة كبيرة للبيت أو لبيع الكهرباء لشركة الكهرباء (مثلًا في منطقة وادي عربة).\n\nتوسيع استغلال الطاقة الشمسية لمدينة كاملة أو لدولة كاملة هو تحدٍّ علمي وتكنولوجي.',
    examples: ['دوّارة رياح صغيرة تدور بمساعدة خلية شمسية.', 'آلة حاسبة تعمل بخلية شمسية صغيرة.'],
    vocabulary: [
      { term: 'الخلية الشمسية', definition: 'تحوّل الطاقة الضوئية إلى طاقة كهربائية' },
      { term: 'القمر الاصطناعي', definition: 'يستغلّ الخلايا الشمسية كمصدر للطاقة في الفضاء' },
      { term: 'حلّ تكنولوجي', definition: 'منتج أو نظام يلبّي حاجة الإنسان' },
    ],
    images: [], materials: [],
  },
  {
    id: T_GEN, subjectId: S, title: 'المولِّد الكهربائي والدينامو', chapter: CH, order: 3,
    explanation: '**مبدأ إنتاج التيار الكهربائي**: عندما يتحرّك مغناطيس داخل لفّة أسلاك نحاسية (أو تتحرّك اللفّة حول المغناطيس) يمرّ **تيار كهربائي** في الدائرة، ويتحرّك عقرب **مقياس التيار الحسّاس**.\nإذا كان المغناطيس واللفّة في حالة استرخاء (لا حركة) **لا** يمرّ تيار.\n\nالمولِّد الكهربائي اليدوي فيه لفّة أسلاك نحاسية ومغناطيس. عندما ندوّر المقبض يضيء المصباح.',
    notes: 'تحوّلات الطاقة في المولّد اليدوي:\nالطاقة الكيميائية في العضلات ← طاقة حركية ← طاقة كهربائية ← حرارة وطاقة ضوئية (في المصباح).\n\n**الدينامو** مولّد كهربائي صغير يُضيء فانوس الدرّاجة الهوائية: الراكب يدوّر العجل، فتدور اللفّة بين قطبي المغناطيس.\n• الهدف: إنتاج الطاقة الكهربائية.\n• المُدخَل: طاقة حركية.\n• العملية: تحويل الطاقة الحركية الدورانية إلى طاقة كهربائية.\n• المُخرَج: طاقة كهربائية.\n\n**مايكل فارادي** (1791–1867) عالِم إنجليزي بحث في المغناطيس والكهرباء، واخترع المولّد الكهربائي (الجنراتور) الذي ينتج الكهرباء بمساعدة مغناطيس ولفّة أسلاك.',
    examples: ['نحرّك المغناطيس ذهابًا وإيابًا داخل اللفّة فيتحرّك عقرب المقياس.', 'ندوّر مقبض المولّد اليدوي فيتوهّج سلك المصباح.'],
    vocabulary: [
      { term: 'المولِّد الكهربائي', definition: 'نظام يحوّل الحركة إلى طاقة كهربائية' },
      { term: 'الدينامو', definition: 'مولّد صغير يضيء فانوس الدرّاجة' },
      { term: 'مقياس التيار الحسّاس', definition: 'عقربه يتحرّك عندما يمرّ تيار في الدائرة' },
      { term: 'لفّة الأسلاك', definition: 'أسلاك نحاسية ملفوفة في المولّد' },
      { term: 'مايكل فارادي', definition: 'العالِم الذي اخترع المولّد الكهربائي' },
    ],
    images: [], materials: [],
  },
  {
    id: T_PLANT, subjectId: S, title: 'محطة الكهرباء والطوربينة', chapter: CH, order: 4,
    explanation: 'محطات الكهرباء **أنظمة تكنولوجية معقّدة** لإنتاج الطاقة الكهربائية، وفيها **أنظمة فرعية** مختلفة.\n• **المولِّد الكهربائي (الجنراتور)** هو "قلب" محطة الكهرباء: مولّد ضخم من مغناطيس (إلكترومغناطيس) ولفّة أسلاك نحاسية.\n• **الطوربينة** هي العجلة التي تدوّر المولّد، وتبدو كعجلة مراوح ضخمة. هي موصولة بمحور بمغناطيس المولّد.\n• عندما تُضرب مراوح الطوربينة يدور المحور والمغناطيس داخل لفّة الأسلاك، وهكذا تُنتَج الطاقة الكهربائية.',
    notes: 'الطوربينة نظام فرعي في محطة الكهرباء:\n• الهدف: إنتاج حركة دورانية.\n• المُخرَج: حركة دورانية.\n\nقاموس:\n• **الطوربينة**: جسم يدور.\n• **النظام الفرعي**: نظام تكنولوجي هو جزء من نظام تكنولوجي كبير جدًا.\n• **الإلكترومغناطيس**: لفّة أسلاك نحاسية (معطّاة بمواد عازلة) موصولة بدائرة كهربائية مغلقة، ولها خواص المغناطيس.',
    examples: ['الرياح أو الماء المتحرّك أو البخار يمكن أن يدوّر الطوربينة.'],
    vocabulary: [
      { term: 'الطوربينة', definition: 'جسم يدور' },
      { term: 'النظام الفرعي', definition: 'نظام هو جزء من نظام تكنولوجي كبير' },
      { term: 'الإلكترومغناطيس', definition: 'لفّة أسلاك موصولة بدائرة مغلقة لها خواص المغناطيس' },
      { term: 'الجنراتور', definition: 'المولّد الكهربائي – قلب محطة الكهرباء' },
      { term: 'المحور', definition: 'يصل الطوربينة بمغناطيس المولّد' },
    ],
    images: [], materials: [],
  },
  {
    id: T_WAYS, subjectId: S, title: 'طرق إنتاج الكهرباء: الرياح، الماء والبخار', chapter: CH, order: 5,
    explanation: 'في محطات الكهرباء يمكن تدوير الطوربينة بطرق مختلفة:\n• **الرياح** ← طوربينة الرياح (المُدخَل: طاقة حركية من الرياح، المُخرَج: طاقة حركية في الطوربينة).\n• **الماء المتحرّك** ← محطة الكهرباء **الكهرومائية** (هيدرو = ماء، إلكترو = كهرباء).\n• **البخار** ← الماء المغليّ يُنتج بخارًا يدوّر العجلة.\n\nفي المحطة الكهرومائية: الطاقة الحركية في الماء ← تنتقل إلى الطوربينة ← تنتقل إلى المولّد ← تتحوّل إلى طاقة كهربائية.',
    notes: '**طوربينات الرياح** (مثلًا في جبال يودفات في الجليل، هضبة الجولان ووادي عربة)\n• حسنات: لا تلوّث البيئة بالدخان؛ الرياح مصدر طاقة متجدّد لا ينفد.\n• سيّئات: تحتاج إلى طوربينات كثيرة على مساحات واسعة؛ تُصدر ضجيجًا؛ تشوّه المنظر الطبيعي؛ قد تصيب الطيور؛ تعمل فقط حيث تهبّ رياح ثابتة وقوية.\n\n**المحطة الكهرومائية** (تُبنى عند أسفل السدود)\n• حسنات: تكاد لا تلوّث البيئة؛ الماء مورد متجدّد بفضل دورة الماء.\n• سيّئات: تحتاج إلى أنهار غزيرة وأحواض كبيرة لتجميع الماء؛ قد تشوّه المناظر الطبيعية.\n\n**البخار** – عرض توضيحي من قِبل المعلّم فقط! نظارات واقية، ربط الشعر، والتلاميذ على بعد متر ونصف.',
    examples: ['ننفخ على دوّارة الرياح فتدور.', 'نسكب الماء على دوّارة الماء فتدور.', 'بخار الماء المغليّ من الدورق يدوّر دوّارة الرياح.'],
    vocabulary: [
      { term: 'طوربينة الرياح', definition: 'تحوّل حركة الرياح إلى حركة دورانية' },
      { term: 'الكهرومائية', definition: 'كهرباء من الماء المتحرّك' },
      { term: 'السدّ', definition: 'يحجز الماء في مخزن كبير' },
      { term: 'مصدر متجدّد', definition: 'مصدر طاقة لا ينفد' },
      { term: 'البخار', definition: 'ماء مغليّ يستطيع تدوير العجلة' },
    ],
    images: [], materials: [],
  },
];

// ───────── Topic 1: electricity in nature (pp. 48–51) ─────────
const nat: Question[] = [
  q({ topicId: T_NATURE, type: 'mcq', difficulty: 'easy', prompt: 'فركنا مسطرة بلاستيكية بقطعة صوف وقرّبناها من قطع ورق صغيرة. ماذا حدث؟', options: ['قطع الورق انجذبت إلى المسطرة', 'قطع الورق ابتعدت عن المسطرة', 'لم يحدث شيء', 'قطع الورق احترقت'], correctIndex: 0, explanation: 'الاحتكاك شحن المسطرة بكهرباء ساكنة، والجسم المشحون يجذب أشياء خفيفة.' }),
  q({ topicId: T_NATURE, type: 'mcq', difficulty: 'easy', prompt: 'كيف تنشأ الكهرباء الساكنة؟', options: ['من احتكاك الأشياء ببعضها', 'من تسخين الماء', 'من ضوء الشمس', 'من البطارية'], correctIndex: 0, explanation: 'احتكاك الأشياء ببعضها قد يشحن الأجسام بالكهرباء الساكنة.' }),
  q({ topicId: T_NATURE, type: 'truefalse', difficulty: 'easy', prompt: 'صوت الطقطقات عندما نخلع السترة هو مثال على الكهرباء الساكنة.', correctBool: true, explanation: 'احتكاك السترة باللباس يشحنها، وتصدر طقطقات صغيرة.' }),
  q({ topicId: T_NATURE, type: 'truefalse', difficulty: 'medium', prompt: 'يمكن تشغيل الثلاجة بواسطة الكهرباء الساكنة.', correctBool: false, explanation: 'كمية الطاقة في الكهرباء الساكنة قليلة جدًا، فلا يمكن تشغيل الأجهزة بها.' }),
  q({ topicId: T_NATURE, type: 'mcq', difficulty: 'medium', prompt: 'لماذا لا يمكن تسخير الطاقة الكهربائية الموجودة في الكهرباء الساكنة لتشغيل الأجهزة الكهربائية؟', options: ['لأن كمية الطاقة فيها قليلة جدًا', 'لأنها خطيرة جدًا', 'لأنها موجودة في الفضاء فقط', 'لأنها لا تجذب الأشياء'], correctIndex: 0, explanation: 'الكهرباء الساكنة طاقتها قليلة جدًا.' }),
  q({ topicId: T_NATURE, type: 'mcq', difficulty: 'medium', prompt: 'حكّينا بالونًا منفوخًا بقميص من الصوف وقرّبناه من خليط الملح والفلفل الأسود. ماذا نتوقّع؟', options: ['حبّات الفلفل تقفز إلى البالون', 'البالون ينفجر', 'الملح يذوب', 'الخليط يسخن'], correctIndex: 0, explanation: 'البالون المشحون يجذب حبّات الفلفل الخفيفة، فينفصل الفلفل عن الملح.' }),
  q({ topicId: T_NATURE, type: 'mcq', difficulty: 'easy', prompt: 'ما هو البرق؟', options: ['شرارة كهربائية ضخمة', 'ضوء من الشمس', 'غيمة ممطرة', 'صوت الرعد فقط'], correctIndex: 0, explanation: 'البرق شرارة كهربائية ضخمة تنتج عندما تنتقل الكهرباء الساكنة من غيمة إلى أخرى أو إلى الأرض.' }),
  q({ topicId: T_NATURE, type: 'fill', difficulty: 'medium', prompt: 'اختاروا: كيلومترات · غيمة · الأرض', text: 'البرق ينتج عندما تنتقل الكهرباء الساكنة من [[غيمة|الغيمة]] إلى أخرى، أو من غيمة إلى [[الأرض|ارض]]. طريق البرق قد يصل إلى ثمانية [[كيلومترات|كيلو مترات|كم]].', explanation: 'هكذا وُصف البرق في قطعة المعلومات.' }),
  q({ topicId: T_NATURE, type: 'mcq', difficulty: 'hard', prompt: 'لماذا لا يمكن تسخير الطاقة الكهربائية الكامنة في البرق لتشغيل الأجهزة الكهربائية؟', options: ['لأننا لا نعرف متى وأين ستصيب البرقة التالية', 'لأن طاقة البرق قليلة جدًا', 'لأن البرق يحدث في الصيف فقط', 'لأن البرق لا يحتوي على كهرباء'], correctIndex: 0, explanation: 'طاقة البرق هائلة، لكن حتى لو وُجد جهاز يحجزه، لا يمكن معرفة توقيت البرقة التالية ومكانها.' }),
  q({ topicId: T_NATURE, type: 'truefalse', difficulty: 'medium', prompt: 'كمية الطاقة الكهربائية في البرق كبيرة جدًا.', correctBool: true, explanation: 'وبسبب شدّته الكبيرة قد تؤدّي إصابة البرق إلى أضرار جسيمة.' }),
  q({ topicId: T_NATURE, type: 'matching', difficulty: 'medium', prompt: 'صِلوا كل مثال بنوع الكهرباء في الطبيعة.', pairs: [{ left: 'مشط يجذب الورق', right: 'كهرباء ساكنة' }, { left: 'شرارة بين غيمة والأرض', right: 'البرق' }, { left: 'سمكة تكهرب فريستها', right: 'كهرباء في أجسام الحيوانات' }, { left: 'إشارات القلب', right: 'كهرباء في جسم الإنسان' }] }),
  q({ topicId: T_NATURE, type: 'mcq', difficulty: 'easy', prompt: 'أيّ سمكة تعيش في قاع البحر وجسمها المسطّح يساعدها على الرقود والترصّد للفريسة، وتُنتج الكهرباء؟', options: ['سمك الطوربيد', 'سمك السلمون', 'سمك القرش', 'سمك التونة'], correctIndex: 0, explanation: 'سمك الطوربيد من الأسماك المفترسة التي تُنتج الكهرباء.' }),
  q({ topicId: T_NATURE, type: 'mcq', difficulty: 'medium', prompt: 'ماذا يحدث عندما يلامس حيوانٌ السمكَ الرعّاد؟', options: ['يتكهرب، فيسهل على السمك الرعّاد افتراسه', 'يصبح أقوى', 'يضيء في الماء', 'لا يحدث له شيء'], correctIndex: 0, explanation: 'السمك الرعّاد يكهرب الحيوان الذي يلامسه.' }),
  q({ topicId: T_NATURE, type: 'mcq', difficulty: 'medium', prompt: 'ماذا يسمّى الجهاز الذي يسجّل إشارات القلب الكهربائية؟', options: ['جهاز تخطيط كهربائية القلب', 'مقياس الحرارة', 'المجهر', 'البوصلة'], correctIndex: 0, explanation: 'بواسطة تسجيل هذه الإشارات يفحص الأطباء سلامة عمل القلب.' }),
  q({ topicId: T_NATURE, type: 'truefalse', difficulty: 'easy', prompt: 'جسم الإنسان يُنتج كمية قليلة من الكهرباء، مثلًا أثناء انقباضات القلب ونشاط الدماغ.', correctBool: true }),
  q({ topicId: T_NATURE, type: 'mcq', difficulty: 'hard', prompt: 'لماذا لا يتمّ استغلال الكهرباء الموجودة في أجسام الحيوانات كمصدر لتوليد الطاقة الكهربائية؟', options: ['لأن كميتها قليلة ولا يمكن جمعها بسهولة', 'لأن الحيوانات كثيرة جدًا', 'لأنها أقوى من البرق', 'لأنها موجودة فقط في الإنسان'], correctIndex: 0, explanation: 'الكهرباء في أجسام الحيوانات قليلة وغير عملية كمصدر لإنتاج الكهرباء.' }),
  q({ topicId: T_NATURE, type: 'dragdrop', difficulty: 'hard', prompt: 'صنّفوا: هل كمية الطاقة الكهربائية قليلة أم كبيرة؟', buckets: [{ name: 'طاقة قليلة', items: ['الكهرباء الساكنة', 'جسم الإنسان', 'مشط مشحون'] }, { name: 'طاقة كبيرة جدًا', items: ['البرق', 'الصاعقة'] }] }),
  q({ topicId: T_NATURE, type: 'image', difficulty: 'easy', prompt: 'أيّ ظاهرة كهربائية في الطبيعة ترونها في الصورة؟', image: svg('<rect width="200" height="130" fill="#1e1b4b"/><ellipse cx="70" cy="30" rx="55" ry="20" fill="#64748b"/><ellipse cx="130" cy="26" rx="60" ry="22" fill="#475569"/><path d="M105 40 L88 75 L102 75 L84 120 L122 66 L106 66 L120 40 Z" fill="#fde047"/><rect y="118" width="200" height="12" fill="#14532d"/>'), options: ['البرق', 'الخلية الشمسية', 'الكهرباء الساكنة في المشط', 'السمك الرعّاد'], correctIndex: 0 }),
  q({ topicId: T_NATURE, type: 'open', difficulty: 'hard', prompt: 'سؤال تلخيصي: لماذا لا نستغلّ الطاقة الكهربائية الموجودة في الطبيعة لتوليد الكهرباء؟ اذكروا الكهرباء الساكنة، البرق والكهرباء في أجسام الحيوانات.', rubric: 'الكهرباء الساكنة: طاقتها قليلة جدًا. البرق: طاقته هائلة لكن لا يمكن معرفة متى وأين سيضرب. الحيوانات: كميتها قليلة. لذلك نحتاج إلى إنتاج الكهرباء بأنفسنا.' }),
  q({ topicId: T_NATURE, type: 'open', difficulty: 'hard', prompt: 'لو لم تكن الطاقة الكهربائية الموجودة في الطبيعة متاحة لنا، فكيف يمكننا الحصول على الطاقة الكهربائية بالرغم من ذلك؟', rubric: 'ننتجها بأنفسنا: بواسطة مولّدات كهربائية في محطات الكهرباء (رياح، ماء، بخار)، وبواسطة الخلايا الشمسية.' }),
];

// ───────── Topic 2: solar cell (pp. 53–54) ─────────
const sol: Question[] = [
  q({ topicId: T_SOLAR, type: 'mcq', difficulty: 'easy', prompt: 'في الخلية الشمسية تتحوّل الطاقة الضوئية إلى…', options: ['طاقة كهربائية', 'طاقة كيميائية', 'طاقة صوتية', 'ماء'], correctIndex: 0, explanation: 'الخلية الشمسية حلّ تكنولوجي يولّد طاقة كهربائية من ضوء الشمس.' }),
  q({ topicId: T_SOLAR, type: 'truefalse', difficulty: 'easy', prompt: 'الخلية الشمسية هي حلّ تكنولوجي.', correctBool: true }),
  q({ topicId: T_SOLAR, type: 'matching', difficulty: 'medium', prompt: 'صِلوا أجزاء النظام التكنولوجي "الخلية الشمسية".', pairs: [{ left: 'المُدخَل', right: 'ضوء الشمس (طاقة ضوئية)' }, { left: 'المرحلة', right: 'تحويل الطاقة في الخلية' }, { left: 'المُخرَج', right: 'طاقة كهربائية' }] }),
  q({ topicId: T_SOLAR, type: 'mcq', difficulty: 'medium', prompt: 'أجهزة الإضاءة في المفارق تعمل بالخلايا الشمسية. كيف تضيء في الليل؟', options: ['تستخدم الطاقة الكهربائية التي خُزّنت خلال النهار', 'تأخذ الطاقة من ضوء القمر', 'يشغّلها عامل كل ليلة بالوقود', 'لا تضيء في الليل أبدًا'], correctIndex: 0, explanation: 'تستقبل ضوء الشمس في النهار، وفي الليل تستخدم الطاقة المخزّنة للإضاءة.' }),
  q({ topicId: T_SOLAR, type: 'dragdrop', difficulty: 'medium', prompt: 'صنّفوا: أين تُستخدم الخلايا الشمسية حسب القطعة؟', buckets: [{ name: 'تُستخدم فيه الخلايا الشمسية', items: ['الأقمار الاصطناعية', 'إضاءة المفارق', 'لافتات محطات الحافلات', 'الحقول الزراعية'] }, { name: 'ليس من الأمثلة في القطعة', items: ['البرق', 'سمك الطوربيد'] }] }),
  q({ topicId: T_SOLAR, type: 'mcq', difficulty: 'easy', prompt: 'ما مصدر الطاقة في القمر الاصطناعي الذي يحتوي على خلايا شمسية؟', options: ['الشمس', 'الرياح', 'الماء المتحرّك', 'البرق'], correctIndex: 0 }),
  q({ topicId: T_SOLAR, type: 'truefalse', difficulty: 'medium', prompt: 'هناك أنظمة كبيرة من الخلايا الشمسية تُنتج كهرباء للبيت أو لبيعها لشركة الكهرباء، مثلًا في منطقة وادي عربة.', correctBool: true }),
  q({ topicId: T_SOLAR, type: 'truefalse', difficulty: 'medium', prompt: 'تزويد مدينة كاملة أو دولة كاملة بالكهرباء من الطاقة الشمسية أمرٌ سهل وقد تمّ إنجازه تمامًا.', correctBool: false, explanation: 'توسيع استغلال الطاقة الشمسية لمدينة أو دولة كاملة هو تحدٍّ يعمل عليه علماء ومهندسون.' }),
  q({ topicId: T_SOLAR, type: 'fill', difficulty: 'medium', prompt: 'اختاروا: الضوئية · كهربائية', text: 'في الخلية الشمسية تتحوّل الطاقة [[الضوئية|الضوءية]] إلى طاقة [[كهربائية|كهربائيه]].' }),
  q({ topicId: T_SOLAR, type: 'image', difficulty: 'easy', prompt: 'ماذا ترون في الصورة؟', image: svg('<rect width="200" height="130" fill="#7dd3fc"/><circle cx="170" cy="25" r="16" fill="#facc15"/><rect x="96" y="70" width="8" height="60" fill="#334155"/><g transform="rotate(-20 100 60)"><rect x="40" y="35" width="120" height="50" fill="#1e3a8a" stroke="#e2e8f0" stroke-width="2"/><path d="M70 35v50M100 35v50M130 35v50M40 60h120" stroke="#93c5fd" stroke-width="1.5"/></g>'), options: ['لوح خلايا شمسية', 'طوربينة رياح', 'سدّ ماء', 'مولّد يدوي'], correctIndex: 0 }),
  q({ topicId: T_SOLAR, type: 'open', difficulty: 'hard', prompt: 'اكتبوا حسنة واحدة وسيّئة واحدة لاستخدام الخلية الشمسية كمصدر كهربائي.', rubric: 'حسنة: الشمس مصدر متجدّد ولا تلوّث البيئة / تعمل في أماكن بعيدة (أقمار اصطناعية، حقول). سيّئة: لا تعمل بدون ضوء (في الليل نحتاج إلى تخزين) / تحتاج إلى مساحات كبيرة لإنتاج كميات كبيرة.' }),
];

// ───────── Topic 3: generator, induction, dynamo, Faraday (pp. 56–58) ─────────
const gen: Question[] = [
  q({ topicId: T_GEN, type: 'mcq', difficulty: 'easy', prompt: 'وصلنا لفّة أسلاك نحاسية بمقياس التيار الحسّاس. متى يتحرّك العقرب؟', options: ['عندما نحرّك المغناطيس داخل فراغ اللفّة', 'عندما يكون المغناطيس واللفّة في حالة استرخاء', 'عندما نضع اللفّة في الماء', 'عندما نطفئ الضوء'], correctIndex: 0, explanation: 'حركة المغناطيس بالنسبة للّفّة تُنتج تيارًا كهربائيًا.' }),
  q({ topicId: T_GEN, type: 'dragdrop', difficulty: 'medium', prompt: 'جدول الإمكانيات: هل يمرّ التيار الكهربائي في الدائرة؟', buckets: [{ name: 'يمرّ تيار ✔', items: ['اللفّة ساكنة والمغناطيس يتحرّك في فراغها', 'اللفّة تتحرّك والمغناطيس ساكن', 'اللفّة والمغناطيس يتحرّكان باتجاهين متعاكسين'] }, { name: 'لا يمرّ تيار ✘', items: ['اللفّة والمغناطيس كلاهما في حالة استرخاء'] }], explanation: 'يمرّ التيار فقط عندما توجد حركة بين المغناطيس واللفّة.' }),
  q({ topicId: T_GEN, type: 'truefalse', difficulty: 'easy', prompt: 'إذا كان المغناطيس واللفّة في حالة استرخاء، يشير مقياس التيار إلى الصفر (لا يمرّ تيار).', correctBool: true }),
  q({ topicId: T_GEN, type: 'mcq', difficulty: 'medium', prompt: 'ما هو مبدأ إنتاج التيار الكهربائي الذي تعرّفنا عليه في التجربة؟', options: ['حركة مغناطيس بالنسبة للفّة أسلاك تُنتج تيارًا كهربائيًا', 'احتكاك الصوف بالمسطرة يُنتج تيارًا قويًا', 'تسخين الأسلاك يُنتج مغناطيسًا', 'الماء يُنتج كهرباء دون حركة'], correctIndex: 0 }),
  q({ topicId: T_GEN, type: 'mcq', difficulty: 'easy', prompt: 'ماذا يحدث للمصباح عندما ندوّر مقبض المولّد الكهربائي اليدوي؟', options: ['يضيء', 'ينكسر', 'يبرد', 'لا يحدث شيء'], correctIndex: 0, explanation: 'الطاقة الحركية تتحوّل إلى طاقة كهربائية، والتيار يجعل سلك التوهّج يضيء.' }),
  q({ topicId: T_GEN, type: 'sentence_order', difficulty: 'medium', prompt: 'رتّبوا تحوّلات الطاقة في المولّد الكهربائي اليدوي.', sequence: ['الطاقة الكيميائية في العضلات', 'طاقة حركية', 'طاقة كهربائية', 'حرارة وطاقة ضوئية'], explanation: 'العضلات تحرّك المقبض، الحركة تتحوّل إلى كهرباء، والمصباح يحوّل الكهرباء إلى حرارة وضوء.' }),
  q({ topicId: T_GEN, type: 'matching', difficulty: 'medium', prompt: 'صِلوا مركّبات المولّد اليدوي بدورها.', pairs: [{ left: 'المغناطيس', right: 'يتحرّك بالنسبة للّفّة' }, { left: 'لفّة الأسلاك النحاسية', right: 'يمرّ فيها التيار الكهربائي' }, { left: 'المقبض', right: 'ندوّره بأيدينا' }, { left: 'المصباح', right: 'يضيء عندما يمرّ تيار' }] }),
  q({ topicId: T_GEN, type: 'mcq', difficulty: 'easy', prompt: 'ما هو الدينامو؟', options: ['مولّد كهربائي بسيط', 'بطارية صغيرة', 'نوع من الخلايا الشمسية', 'مصباح الدرّاجة'], correctIndex: 0, explanation: 'الدينامو يُستخدم مثلًا لإضاءة فانوس الدرّاجة الهوائية.' }),
  q({ topicId: T_GEN, type: 'matching', difficulty: 'medium', prompt: 'الدينامو كنظام تكنولوجي: صِلوا كل جزء بما يناسبه.', pairs: [{ left: 'الهدف', right: 'إنتاج الطاقة الكهربائية' }, { left: 'المُدخَل', right: 'طاقة حركية' }, { left: 'العملية', right: 'تحويل الطاقة الحركية الدورانية إلى كهربائية' }, { left: 'المُخرَج', right: 'طاقة كهربائية' }] }),
  q({ topicId: T_GEN, type: 'truefalse', difficulty: 'medium', prompt: 'في الدينامو تدور لفّة الأسلاك بين قطبي المغناطيس عندما يدور عجل الدرّاجة.', correctBool: true }),
  q({ topicId: T_GEN, type: 'mcq', difficulty: 'medium', prompt: 'من أين تأتي الطاقة التي تُضيء فانوس الدرّاجة بواسطة الدينامو؟', options: ['من الطاقة الكيميائية في عضلات رجلي الراكب', 'من الشمس مباشرة', 'من البرق', 'من بطارية الهاتف'], correctIndex: 0, explanation: 'الراكب يدوّر العجل بعضلاته، فتتحوّل الطاقة إلى حركية ثم كهربائية.' }),
  q({ topicId: T_GEN, type: 'mcq', difficulty: 'easy', prompt: 'من هو العالِم الإنجليزي الذي اخترع المولّد الكهربائي (الجنراتور)؟', options: ['مايكل فارادي', 'إسحاق نيوتن', 'ألبرت أينشتاين', 'توماس أديسون'], correctIndex: 0, explanation: 'مايكل فارادي (1791–1867) بحث في المغناطيس والظواهر الكهربائية.' }),
  q({ topicId: T_GEN, type: 'math', difficulty: 'hard', prompt: 'عاش مايكل فارادي بين السنوات 1791 و‑1867. كم سنة عاش تقريبًا؟', numeric: 76, tolerance: 0, unit: 'سنة', explanation: '1867 − 1791 = 76' }),
  q({ topicId: T_GEN, type: 'short', difficulty: 'medium', prompt: 'ماذا نسمّي المولّد الكهربائي الصغير الموجود في الدرّاجة الهوائية؟', accepted: ['الدينامو', 'دينامو', 'الداينمو', 'داينمو'] }),
  q({ topicId: T_GEN, type: 'open', difficulty: 'hard', prompt: 'فسّروا: كيف يعمل المولّد الكهربائي؟ استعينوا بمبدأ إنتاج الطاقة الذي تعلّمتموه.', rubric: 'ندوّر المقبض فيتحرّك المغناطيس بالنسبة للفّة الأسلاك النحاسية؛ الحركة تُنتج تيارًا كهربائيًا يمرّ في الأسلاك فيضيء المصباح.' }),
];

// ───────── Topic 4: power station & turbine (p. 59) ─────────
const plant: Question[] = [
  q({ topicId: T_PLANT, type: 'mcq', difficulty: 'easy', prompt: 'ما هو "قلب" محطة الكهرباء؟', options: ['المولّد الكهربائي (الجنراتور)', 'المدخنة', 'الأسلاك في الشارع', 'المصباح'], correctIndex: 0 }),
  q({ topicId: T_PLANT, type: 'mcq', difficulty: 'easy', prompt: 'ماذا نسمّي العجلة التي تدوّر المولّد الكهربائي؟', options: ['الطوربينة', 'الدينامو', 'الخلية الشمسية', 'البطارية'], correctIndex: 0, explanation: 'الطوربينة تبدو كعجلة مراوح ضخمة.' }),
  q({ topicId: T_PLANT, type: 'truefalse', difficulty: 'easy', prompt: 'محطات الكهرباء هي أنظمة تكنولوجية معقّدة لإنتاج الطاقة الكهربائية.', correctBool: true }),
  q({ topicId: T_PLANT, type: 'matching', difficulty: 'medium', prompt: 'قاموس: صِلوا كل مصطلح بمعناه.', pairs: [{ left: 'الطوربينة', right: 'جسم يدور' }, { left: 'النظام الفرعي', right: 'جزء من نظام تكنولوجي كبير جدًا' }, { left: 'الإلكترومغناطيس', right: 'لفّة أسلاك في دائرة مغلقة لها خواص المغناطيس' }] }),
  q({ topicId: T_PLANT, type: 'sentence_order', difficulty: 'medium', prompt: 'رتّبوا ما يحدث في محطة الكهرباء.', sequence: ['شيء ما يضرب مراوح الطوربينة', 'الطوربينة تدور', 'المحور يدوّر المغناطيس داخل لفّة الأسلاك', 'تُنتَج طاقة كهربائية'] }),
  q({ topicId: T_PLANT, type: 'mcq', difficulty: 'medium', prompt: 'الطوربينة نظام فرعي في محطة الكهرباء. ما هو هدفها؟', options: ['إنتاج حركة دورانية', 'إنتاج ضوء', 'تخزين الماء', 'تبريد المحطة'], correctIndex: 0 }),
  q({ topicId: T_PLANT, type: 'mcq', difficulty: 'medium', prompt: 'بماذا تتّصل الطوربينة بمغناطيس المولّد الكهربائي؟', options: ['بمحور', 'بخلية شمسية', 'بأنبوب ماء', 'بسلك هاتف'], correctIndex: 0 }),
  q({ topicId: T_PLANT, type: 'truefalse', difficulty: 'medium', prompt: 'المولّد الكهربائي هو نظام فرعي للنظام التكنولوجي المعقّد – محطة الكهرباء.', correctBool: true }),
  q({ topicId: T_PLANT, type: 'fill', difficulty: 'medium', prompt: 'اختاروا: نحاسية · مغناطيس · ضخم', text: 'في محطة الكهرباء مولّد كهربائي [[ضخم]] مكوّن من [[مغناطيس|إلكترومغناطيس|الكترومغناطيس]] ولفّة أسلاك [[نحاسية|نحاسيه]].' }),
  q({ topicId: T_PLANT, type: 'mcq', difficulty: 'hard', prompt: 'افترضوا: أيّ مُدخَل طاقة نحتاج من أجل تدوير الطوربينة الكبيرة الموصولة بمحور المولّد الكهربائي؟', options: ['طاقة حركية (من الرياح أو الماء أو البخار)', 'طاقة صوتية', 'طاقة ضوئية من المصابيح', 'لا نحتاج إلى أيّ طاقة'], correctIndex: 0, explanation: 'الطوربينة تحتاج إلى طاقة حركية تضرب مراوحها لكي تدور.' }),
  q({ topicId: T_PLANT, type: 'open', difficulty: 'medium', prompt: 'من خلال أيّ أنواع من مُدخَلات الطاقة يمكن الحصول على حركة دورانية؟ اكتبوا ثلاثة أمثلة.', rubric: 'الرياح، الماء المتحرّك (أو الساقط من سدّ)، البخار. (أيضًا: طاقة العضلات في المولّد اليدوي.)' }),
];

// ───────── Topic 5: wind, water, steam (pp. 60–64) ─────────
const ways: Question[] = [
  q({ topicId: T_WAYS, type: 'mcq', difficulty: 'easy', prompt: 'نفخنا على دوّارة الرياح. ماذا حدث لها؟', options: ['دارت', 'سخنت', 'أضاءت', 'لم يحدث شيء'], correctIndex: 0 }),
  q({ topicId: T_WAYS, type: 'mcq', difficulty: 'easy', prompt: 'أيّ مصدر طاقة أدّى إلى تشغيل دوّارة الرياح؟', options: ['الطاقة الحركية في الرياح (الهواء المتحرّك)', 'الطاقة الضوئية', 'الطاقة الكيميائية في البطارية', 'الحرارة'], correctIndex: 0 }),
  q({ topicId: T_WAYS, type: 'matching', difficulty: 'medium', prompt: 'طوربينة الرياح في رسم تخطيطي: صِلوا كل جزء.', pairs: [{ left: 'المُدخَل', right: 'طاقة حركية من الرياح' }, { left: 'الإجراء/العملية', right: 'الطاقة الحركية انتقلت إلى الطوربينة' }, { left: 'المُخرَج', right: 'طاقة حركية في الطوربينة' }, { left: 'الهدف', right: 'تحريك أجنحة الطوربينة' }] }),
  q({ topicId: T_WAYS, type: 'dragdrop', difficulty: 'medium', prompt: 'صنّفوا حسنات وسيّئات محطات طوربينات الرياح.', buckets: [{ name: 'حسنات', items: ['لا تلوّث البيئة بالدخان', 'الرياح مصدر طاقة متجدّد', 'المصدر لا ينفد'] }, { name: 'سيّئات', items: ['تحتاج إلى مساحات واسعة جدًا', 'تُصدر ضجيجًا', 'قد تصيب الطيور', 'تشوّه المنظر الطبيعي'] }] }),
  q({ topicId: T_WAYS, type: 'mcq', difficulty: 'medium', prompt: 'أين توجد طوربينات رياح في بلادنا حسب القطعة؟', options: ['جبال يودفات، هضبة الجولان ووادي عربة', 'في وسط المدن فقط', 'في قاع البحر', 'لا توجد طوربينات رياح في بلادنا'], correctIndex: 0 }),
  q({ topicId: T_WAYS, type: 'truefalse', difficulty: 'medium', prompt: 'يمكن تشغيل طوربينات الرياح في كل مكان، حتى لو كانت الرياح ضعيفة.', correctBool: false, explanation: 'تعمل فقط في الأماكن التي تهبّ فيها رياح ثابتة بقوّة كبيرة.' }),
  q({ topicId: T_WAYS, type: 'reading', difficulty: 'medium', prompt: 'حسب الرسم البياني: كيف تغيّرت كمية الطاقة الكهربائية التي أُنتجت عالميًا بواسطة طوربينات الهواء بين 2001 و‑2018؟', passage: 'الرسم البياني يبيّن كمية الطاقة الكهربائية التي أُنتجت عالميًا بواسطة طوربينات الهواء بين السنين 2001 و‑2018. الخطّ يبدأ منخفضًا جدًا في 2001 ويرتفع بالتدريج كل سنة حتى يصل إلى أعلى نقطة في 2018.', options: ['ازدادت كثيرًا', 'انخفضت', 'بقيت كما هي', 'اختفت تمامًا'], correctIndex: 0 }),
  q({ topicId: T_WAYS, type: 'reading', difficulty: 'easy', prompt: 'في أيّ سنة تمّ إنتاج أقلّ كمية من الطاقة بواسطة طوربينات الهواء؟', passage: 'الرسم البياني يبيّن كمية الطاقة الكهربائية التي أُنتجت عالميًا بواسطة طوربينات الهواء بين السنين 2001 و‑2018. الخطّ يبدأ منخفضًا جدًا في 2001 ويرتفع بالتدريج كل سنة حتى يصل إلى أعلى نقطة في 2018.', options: ['2001', '2010', '2015', '2018'], correctIndex: 0 }),
  q({ topicId: T_WAYS, type: 'reading', difficulty: 'easy', prompt: 'في أيّ سنة تمّ إنتاج أكبر كمية من الطاقة بواسطة طوربينات الهواء؟', passage: 'الرسم البياني يبيّن كمية الطاقة الكهربائية التي أُنتجت عالميًا بواسطة طوربينات الهواء بين السنين 2001 و‑2018. الخطّ يبدأ منخفضًا جدًا في 2001 ويرتفع بالتدريج كل سنة حتى يصل إلى أعلى نقطة في 2018.', options: ['2018', '2001', '2005', '2009'], correctIndex: 0 }),
  q({ topicId: T_WAYS, type: 'mcq', difficulty: 'easy', prompt: 'سكبنا الماء على دوّارة الماء. ما الذي جعلها تدور؟', options: ['الطاقة الحركية للماء المتحرّك', 'لون الماء', 'برودة الماء', 'الضوء'], correctIndex: 0 }),
  q({ topicId: T_WAYS, type: 'short', difficulty: 'medium', prompt: 'ماذا نسمّي محطات الكهرباء التي تستغلّ الطاقة الحركية للماء؟ (هيدرو = ماء، إلكترو = كهرباء)', accepted: ['الكهرومائية', 'كهرومائية', 'الهيدروالكترية', 'هيدروالكترية', 'الهيدرو الكترية', 'هيدرو الكترية', 'محطة كهرومائية', 'المحطة الكهرومائية'] }),
  q({ topicId: T_WAYS, type: 'sentence_order', difficulty: 'hard', prompt: 'رتّبوا انتقال الطاقة وتحويلها في محطة الكهرباء الكهرومائية.', sequence: ['الطاقة الحركية في الماء', 'طاقة حركية في الطوربينة', 'طاقة حركية في المولّد', 'طاقة كهربائية'] }),
  q({ topicId: T_WAYS, type: 'mcq', difficulty: 'medium', prompt: 'أين تُبنى محطات الكهرباء الكهرومائية؟', options: ['عند أسفل السدود', 'على قمم الجبال الجافة', 'داخل البيوت', 'في الصحراء بعيدًا عن الماء'], correctIndex: 0, explanation: 'الماء الجاري من مخازن كبيرة خلف السدّ يحرّك الطوربينات الموجودة عند أسفله.' }),
  q({ topicId: T_WAYS, type: 'dragdrop', difficulty: 'medium', prompt: 'صنّفوا حسنات وسيّئات المحطة الكهرومائية.', buckets: [{ name: 'حسنات', items: ['تكاد لا تلوّث البيئة', 'الماء مورد متجدّد بفضل دورة الماء'] }, { name: 'سيّئات', items: ['تحتاج إلى أنهار غزيرة المياه', 'تحتاج إلى أحواض كبيرة لتجميع الماء', 'قد تشوّه المناظر الطبيعية'] }] }),
  q({ topicId: T_WAYS, type: 'truefalse', difficulty: 'medium', prompt: 'بفضل دورة الماء في الطبيعة، الماء هو مورد طبيعي متجدّد.', correctBool: true }),
  q({ topicId: T_WAYS, type: 'image', difficulty: 'easy', prompt: 'أيّ طريقة لإنتاج الكهرباء ترونها في الصورة؟', image: svg('<rect width="200" height="130" fill="#bae6fd"/><rect y="105" width="200" height="25" fill="#a16207"/><g fill="#f8fafc"><rect x="56" y="45" width="4" height="62"/><rect x="136" y="35" width="5" height="72"/></g><g stroke="#f8fafc" stroke-width="4" stroke-linecap="round"><path d="M58 45 L58 18M58 45 L35 58M58 45 L80 58"/><path d="M138 35 L138 4M138 35 L112 50M138 35 L164 50"/></g>'), options: ['طوربينات رياح', 'محطة كهرومائية', 'خلايا شمسية', 'برق'], correctIndex: 0 }),
  q({ topicId: T_WAYS, type: 'image', difficulty: 'medium', prompt: 'في الرسم: نهر، عجلة ومولّد موصول بأسلاك. أيّ نوع محطة هذا؟', image: svg('<rect width="200" height="130" fill="#dcfce7"/><path d="M0 70 Q60 60 90 90 T200 100 V130 H0Z" fill="#38bdf8"/><circle cx="70" cy="92" r="20" fill="none" stroke="#334155" stroke-width="4"/><path d="M70 72v40M50 92h40M56 78l28 28M84 78l-28 28" stroke="#334155" stroke-width="3"/><path d="M70 92 L120 60" stroke="#334155" stroke-width="4"/><rect x="115" y="40" width="45" height="35" fill="#e2e8f0" stroke="#475569" stroke-width="2"/><circle cx="137" cy="57" r="10" fill="none" stroke="#b45309" stroke-width="3"/><path d="M160 45 L190 10" stroke="#475569" stroke-width="2"/>'), options: ['محطة كهرباء كهرومائية', 'طوربينة رياح', 'خلية شمسية', 'دينامو درّاجة'], correctIndex: 0 }),
  q({ topicId: T_WAYS, type: 'mcq', difficulty: 'medium', prompt: 'في القسم ج: ماذا أدار دوّارة الرياح فوق الدورق؟', options: ['البخار الخارج من الماء المغليّ', 'الهواء البارد', 'الرمل', 'ضوء المصباح'], correctIndex: 0 }),
  q({ topicId: T_WAYS, type: 'truefalse', difficulty: 'easy', prompt: 'تجربة البخار يجب أن تكون عرضًا توضيحيًا من قِبل المعلّم فقط.', correctBool: true, explanation: 'الأمان: نظارات واقية، ربط الشعر، والتلاميذ يجلسون على بعد متر ونصف.' }),
  q({ topicId: T_WAYS, type: 'math', difficulty: 'easy', prompt: 'الأمان في تجربة البخار: على أيّ بُعد (بالسنتيمترات) يجب أن يجلس التلاميذ من طاولة العرض؟ (متر ونصف)', numeric: 150, tolerance: 0, unit: 'سم' }),
  q({ topicId: T_WAYS, type: 'dragdrop', difficulty: 'hard', prompt: 'صنّفوا: ماذا يدوّر العجلة في كل حالة؟', buckets: [{ name: 'الرياح', items: ['دوّارة نفخنا عليها', 'طوربينات وادي عربة'] }, { name: 'الماء', items: ['دوّارة الماء تحت الحنفية', 'المحطة عند أسفل السدّ'] }, { name: 'البخار', items: ['الدورق على الموقد الغازي'] }] }),
  q({ topicId: T_WAYS, type: 'open', difficulty: 'hard', prompt: 'عبّروا عن رأيكم: هل يمكن في إسرائيل استخدام الطوربينات التي تعمل بواسطة الطاقة الحركية للماء لإنتاج الكهرباء؟ علّلوا!', rubric: 'إجابة معلَّلة. مثلًا: صعب، لأن المحطة الكهرومائية تحتاج إلى أنهار غزيرة المياه وأحواض كبيرة، وفي البلاد أنهار قليلة. أو: ممكن بشكل محدود في الشمال.' }),
  q({ topicId: T_WAYS, type: 'open', difficulty: 'medium', prompt: 'خمّنوا: أيّ استعمالات يمكن أن تكون لدوّارة الرياح أو لدوّارة الماء؟', rubric: 'مثلًا: إنتاج الكهرباء، طحن الحبوب، ضخّ الماء، تهوية.' }),
];

export const scienceQuestions: Question[] = [...nat, ...sol, ...gen, ...plant, ...ways];

const ids = (topic: string, filter: (q: Question) => boolean = () => true) => scienceQuestions.filter(x => x.topicId === topic && filter(x)).map(x => x.id);
const notOpen = (x: Question) => x.type !== 'open';
const isOpen = (x: Question) => x.type === 'open';
const isWaterOrSteam = (x: Question) => /الماء|الكهرومائية|البخار|السدّ|هيدرو|متر ونصف|القسم ج|العجلة في كل حالة|نهر/.test(x.prompt);
const both = ['st_1', 'st_2'];
const set = (id: string, title: string, topicId: string, questionIds: string[], extra: Partial<ExerciseSet> = {}): ExerciseSet => ({ id, title, subjectId: S, topicId, questionIds, kind: 'exercise', timePerQuestion: 0, assignedTo: both, showHints: true, createdAt: at, ...extra });

export const scienceSets: ExerciseSet[] = [
  set('set_sci_nat', 'الطاقة الكهربائية في الطبيعة', T_NATURE, ids(T_NATURE, notOpen)),
  set('set_sci_nato', 'الطبيعة: أسئلة تلخيصية', T_NATURE, ids(T_NATURE, isOpen), { showHints: false }),
  set('set_sci_sol', 'الخلية الشمسية', T_SOLAR, ids(T_SOLAR)),
  set('set_sci_gen', 'المولّد الكهربائي والدينامو', T_GEN, ids(T_GEN, notOpen)),
  set('set_sci_plant', 'محطة الكهرباء والطوربينة', T_PLANT, ids(T_PLANT)),
  set('set_sci_wind', 'طوربينات الرياح', T_WAYS, ids(T_WAYS, x => notOpen(x) && !isWaterOrSteam(x))),
  set('set_sci_water', 'الماء والبخار', T_WAYS, ids(T_WAYS, x => notOpen(x) && isWaterOrSteam(x))),
  set('set_sci_wayso', 'طرق الإنتاج: عبّروا عن رأيكم', T_WAYS, ids(T_WAYS, isOpen), { showHints: false }),
  {
    id: 'set_sci_test', title: 'اختبار العلوم: إنتاج الكهرباء', subjectId: S, kind: 'test', timePerQuestion: 45, assignedTo: both, showHints: false, createdAt: at,
    dueDate: new Date(at + 7 * 864e5).toISOString().slice(0, 10),
    questionIds: [
      ...ids(T_NATURE, x => x.type === 'mcq').slice(0, 3), ...ids(T_NATURE, x => x.type === 'truefalse').slice(0, 1),
      ...ids(T_SOLAR, x => x.type === 'mcq').slice(0, 2), ...ids(T_SOLAR, x => x.type === 'matching'),
      ...ids(T_GEN, x => x.type === 'dragdrop' || x.type === 'sentence_order'), ...ids(T_GEN, x => x.type === 'mcq').slice(2, 4),
      ...ids(T_PLANT, x => x.type === 'mcq').slice(0, 3),
      ...ids(T_WAYS, x => x.type === 'dragdrop').slice(0, 2), ...ids(T_WAYS, x => x.type === 'sentence_order'), ...ids(T_WAYS, x => x.type === 'mcq').slice(3, 5),
    ],
  },
];

export function scienceGames(defaults: GameSettings): Game[] {
  const all = [T_NATURE, T_SOLAR, T_GEN, T_PLANT, T_WAYS];
  const g = (id: string, name: string, template: Game['template'], topicIds: string[], s: Partial<GameSettings> = {}, competitive = true): Game =>
    ({ id, name, template, subjectId: S, topicIds, questionIds: [], settings: { ...defaults, ...s }, assignedTo: both, competitive, published: true, createdAt: at });
  return [
    g('g_sci_el_battle', 'معركة الكهرباء', 'quiz_battle', all, { numQuestions: 10 }),
    g('g_sci_el_mem', 'ذاكرة: مصطلحات الكهرباء', 'memory_match', all, { numQuestions: 8, timePerQuestion: 0 }),
    g('g_sci_el_race', 'سباق: الكهرباء في الطبيعة', 'knowledge_race', [T_NATURE, T_SOLAR], { timePerQuestion: 25 }),
    g('g_sci_el_boss', 'الزعيم: محطة الكهرباء', 'boss_battle', [T_GEN, T_PLANT, T_WAYS], { numQuestions: 10 }),
    g('g_sci_el_surv', 'البقاء: الرياح والماء والبخار', 'survival', [T_WAYS]),
    g('g_sci_el_escape', 'غرفة الهروب: المولّد', 'escape_room', [T_GEN, T_PLANT], {}, false),
    g('g_sci_el_jeo', 'جيوباردي الطاقة الكهربائية', 'brain_jeopardy', all, { numQuestions: 15 }),
  ];
}

/** Starter-content version that added these Science pages. */
export const SCIENCE_CONTENT_VERSION = 3;

/** Add the Science chapter (keeps everything already there; replaces only these ids). Pure. */
export function applyScienceUpdate<D extends { topics: Topic[]; questions: Question[]; sets: ExerciseSet[]; games: Game[]; subjects: { id: string; description: string }[]; settings: { contentVersion?: number } }>(db: D, defaults: GameSettings): D {
  const next = structuredClone(db);
  if (!next.subjects.some(x => x.id === S)) { next.settings.contentVersion = Math.max(next.settings.contentVersion ?? 1, SCIENCE_CONTENT_VERSION); return next; }
  const add = <T extends { id: string }>(arr: T[], items: T[]) => { for (const it of items) { const i = arr.findIndex(a => a.id === it.id); i >= 0 ? (arr[i] = it) : arr.push(it); } };
  add(next.topics, scienceTopics); add(next.questions, scienceQuestions); add(next.sets, scienceSets); add(next.games, scienceGames(defaults));
  next.settings.contentVersion = Math.max(next.settings.contentVersion ?? 1, SCIENCE_CONTENT_VERSION);
  return next;
}
