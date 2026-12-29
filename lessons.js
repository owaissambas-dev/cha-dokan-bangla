/* Cha Dokan: 30 daily lessons (romanized-first). Owner: lessons agent. Schema: CONTRACT.md v2 §2 */
(() => {
const x = (bn, ro, en) => ({ bn, ro, en });
const l = (who, bn, ro, en) => ({ who, bn, ro, en });
const ids = (d, n) => Array.from({ length: n }, (_, i) => `d${d}_${i + 1}`);

window.LESSONS = [
/* ---------------- L0 ---------------- */
{ day: 1, title: 'Reading romanized Bangla, and saying hello', goal: 'By the end you can read our romanized spelling and greet someone the Bangladeshi way.', minutes: 6, cards: [
  { type: 'intro', text: 'For the next 30 days you will learn Bangla by ear, written in English letters (romanized). That way you can start speaking today. The Bangla alphabet comes after day 30.' },
  { type: 'tip', title: 'Reading our spelling: vowels', text: '"o" is the o in British "hot". "a" is the long a in "father". Tap to hear.', examples: [x('কেমন', 'kemon', 'how'), x('ভালো', 'bhalo', 'good, fine'), x('আমি', 'ami', 'I'), x('নাম', 'nam', 'name')] },
  { type: 'tip', title: 'An "h" means a puff of air', text: 'bh, kh, chh, th, dh: say the first letter with a little breath after it. bhalo is b + breath, never "valo".', examples: [x('ভালো', 'bhalo', 'good, fine'), x('খান', 'khan', 'eat (polite)'), x('আছি', 'achhi', 'I am (doing)')] },
  { type: 'vocab', items: ids(1, 6) },
  { type: 'culture', title: 'Many faiths, one neighbourhood', text: 'About nine in ten people in Bangladesh are Muslim, and Hindu, Buddhist, Christian and indigenous communities live here too. So greetings, festivals and food customs vary from family to family, and these culture cards point out the differences as you go.', sources: [{ name: 'Wikipedia: Religion in Bangladesh (2022 census, Bangladesh Bureau of Statistics)', url: 'https://en.wikipedia.org/wiki/Religion_in_Bangladesh' }, { name: 'Banglapedia: Customs and Traditions', url: 'https://en.banglapedia.org/index.php/Customs_and_Traditions' }] },
  { type: 'grammar', title: 'No word for "am" or "is"', text: 'In Bangla you simply drop "am / is / are" in short sentences: "ami bhalo" is literally "I fine", and it is a perfect sentence. To say how you are doing, Bangla adds achhi ("I am, I\'m doing"): bhalo achhi = I\'m doing well. Asking someone else uses achhen: kemon achhen?', pattern: 'ami + bhalo  =  I (am) fine', examples: [x('আমি ভালো।', 'ami bhalo.', 'I am fine.'), x('চা ভালো।', 'cha bhalo.', 'The tea is good.'), x('ভালো আছি।', 'bhalo achhi.', "I'm doing well.")] },
  { type: 'dialogue', title: 'Didi stops by your new stall', lines: [
    l('didi', 'আসসালামু আলাইকুম!', 'assalamu alaikum!', 'Hello!'),
    l('you', 'ওয়ালাইকুম আসসালাম।', 'walaikum assalam.', 'Hello to you too.'),
    l('didi', 'কেমন আছেন?', 'kemon achhen?', 'How are you?'),
    l('you', 'ভালো আছি। আপনি?', 'bhalo achhi. apni?', "I'm fine. And you?"),
    l('didi', 'আলহামদুলিল্লাহ, ভালো।', 'alhamdulillah, bhalo.', 'Fine, thank God.'),
    l('you', 'আবার দেখা হবে!', 'abar dekha hobe!', 'See you again!') ] },
  { type: 'tip', text: 'In Bangladesh "assalamu alaikum" is the everyday hello, and the reply is always "walaikum assalam". Hindu friends may say "nomoshkar"; "adab" works with anyone.' },
  { type: 'try', prompt: 'Someone says "kemon achhen?" Answer that you are fine and ask them back.', answer: x('ভালো আছি। আপনি?', 'bhalo achhi. apni?', "I'm fine. And you?"), accept: ['bhalo achhi apni', 'valo achi apni', 'bhalo achi apni', 'bhalo achhi apni kemon achhen', 'ami bhalo apni', 'bhalo apni'] },
  { type: 'try', prompt: 'Reply to "assalamu alaikum".', answer: x('ওয়ালাইকুম আসসালাম', 'walaikum assalam', 'And peace be upon you'), accept: ['walaikum assalam', 'walaikum salam', 'wa alaikum assalam', 'walaikumus salam', 'oalaikum assalam'] } ] },

{ day: 2, title: 'Names, yes and no, and a cup of tea', goal: 'By the end you can ask a name, give yours, and serve one cup of tea.', minutes: 5, cards: [
  { type: 'intro', text: 'Today Rahim, a rickshaw driver, wants tea. You need two things: names and a polite way to ask for something.' },
  { type: 'tip', title: 'Capital T and D, and the tilde', text: 'A capital T or D: curl the tongue back (Taka). Small t and d touch the teeth (tumi, din). A tilde (ã) means say the vowel through your nose. Names start with a capital letter (Rahim, Dhaka); inside words, capitals mean curled sounds.', examples: [x('টাকা', 'Taka', 'money (taka)'), x('তুমি', 'tumi', 'you (friendly)'), x('হ্যাঁ', 'hã', 'yes')] },
  { type: 'vocab', items: ids(2, 8) },
  { type: 'culture', title: 'The tea stall', text: 'A 2021 national survey counted about 344,000 roadside tea stalls (Tong) in Bangladesh. Office workers, students and rickshaw drivers stop for a cup and a long, wandering chat, called aDDa.', sources: [{ name: 'The Daily Star: Seven unique facts about tea culture in Bangladesh', url: 'https://www.thedailystar.net/news/bangladesh/news/seven-unique-facts-about-tea-culture-bangladesh-3626521' }, { name: 'Prothom Alo: A cup of tea and a thousand conversations', url: 'https://en.prothomalo.com/lifestyle/izzwdh2cv2' }] },
  { type: 'grammar', title: '"ki" asks "what"', text: 'Put "ki" where the answer goes, usually near the end. "amar" means my, "apnar" means your (polite). Again no "is".', pattern: 'apnar nam ki?  →  amar nam ___', examples: [x('আপনার নাম কী?', 'apnar nam ki?', "What's your name?"), x('আমার নাম রাহিম।', 'amar nam Rahim.', 'My name is Rahim.'), x('এটা কী?', 'eTa ki?', 'What is this?')] },
  { type: 'grammar', title: 'Asking politely with "din"', text: '"din" is the polite "please give". Put the thing first, then "din". Bangla rarely uses "please" as a word; the verb ending is what makes it polite.', pattern: '[thing] + din', examples: [x('এক কাপ চা দিন।', 'aek kap cha din.', 'One cup of tea, please.'), x('পানি দিন।', 'pani din.', 'Water, please.')] },
  { type: 'dialogue', title: 'Rahim at the counter', lines: [
    l('rahim', 'মামা, এক কাপ চা হবে?', 'mama, aek kap cha hobe?', 'Mama, can I get a cup of tea?'),
    l('you', 'হ্যাঁ। আপনার নাম কী?', 'hã. apnar nam ki?', "Yes. What's your name?"),
    l('rahim', 'আমার নাম রাহিম। আপনার নাম?', 'amar nam Rahim. apnar nam?', 'My name is Rahim. Yours?'),
    l('you', 'আমার নাম মোমো।', 'amar nam Momo.', 'My name is Momo.'),
    l('you', 'এই যে, চা।', 'ei je, cha.', 'Here you go, tea.'),
    l('rahim', 'ধন্যবাদ!', 'dhonnobad!', 'Thank you!') ] },
  { type: 'tip', text: '"mama" (uncle on mum\'s side) is how people call a rickshaw driver or tea seller in Dhaka. It is friendly, not rude.' },
  { type: 'try', prompt: 'Ask the customer their name.', answer: x('আপনার নাম কী?', 'apnar nam ki?', "What's your name?"), accept: ['apnar nam ki', 'apnar naam ki', 'apnar nam ki apnar'] },
  { type: 'try', prompt: 'Order one cup of tea politely.', answer: x('এক কাপ চা দিন', 'aek kap cha din', 'One cup of tea, please'), accept: ['aek kap cha din', 'ek kap cha din', 'ek cup cha din', 'aek cup cha din', 'ek kap cha den'] } ] },

{ day: 3, title: 'Counting to five, and "please say it again"', goal: 'By the end you can count 1 to 5 and slow a fast talker down.', minutes: 5, cards: [
  { type: 'intro', text: 'Tuhin talks very fast. Survival phrases are your safety net: with them, you can never get completely lost in a conversation.' },
  { type: 'vocab', items: ids(3, 7) },
  { type: 'culture', title: 'Right hand, please', text: 'When you hand over biscuits, money or a cup, use your right hand or both hands. Many people eat rice with the right hand too; the left is kept for washing.', sources: [{ name: 'Cultural Atlas: Bangladeshi Culture, Etiquette', url: 'https://theculturalatlas.org/bangladeshi-culture/bangladeshi-culture-etiquette' }, { name: 'CIEE: Bangladesh orientation guide', url: 'https://www.ciee.org/sites/default/files/documents/hsib-orientation/bangladesh.pdf' }] },
  { type: 'grammar', title: 'Counting things: add -Ta', text: 'When you count objects, add -Ta to the number. Watch the first one, the vowel shortens: aek → ekTa, dui → duiTa, tin → tinTa, char → charTa, pãch → pãchTa. Then the thing.', pattern: '[number]-Ta + [thing]', examples: [x('একটা বিস্কুট', 'ekTa biskuT', 'one biscuit'), x('দুইটা বিস্কুট দিন।', 'duiTa biskuT din.', 'Two biscuits, please.'), x('পাঁচটা চা', 'pãchTa cha', 'five teas')] },
  { type: 'compare', title: 'Polite command endings', rows: [
    { a: x('বলুন', 'bolun', 'say (polite)'), b: x('বলবেন?', 'bolben?', 'would you say?'), note: '-un is a polite request; -ben? is even softer, like "would you".' },
    { a: x('আস্তে বলুন', 'aste bolun', 'speak slowly, please'), b: x('আবার বলবেন?', 'abar bolben?', 'could you say it again?'), note: 'Both are safe with anyone.' } ] },
  { type: 'dialogue', title: 'Tuhin wants biscuits', lines: [
    l('tuhin', 'মামা, বিস্কুট আছে? তিনটা দেন, না চারটা!', 'mama, biskuT achhe? tinTa den, na charTa!', 'Mama, got biscuits? Give me three, no, four!'),
    l('you', 'আমি বুঝিনি। আস্তে বলুন।', 'ami bujhini. aste bolun.', "I didn't understand. Please speak slowly."),
    l('tuhin', 'চারটা বিস্কুট।', 'charTa biskuT.', 'Four biscuits.'),
    l('you', 'আচ্ছা। এক, দুই, তিন, চার।', 'achchha. aek, dui, tin, char.', 'OK. One, two, three, four.') ] },
  { type: 'tip', text: 'Locals are happy to slow down for a learner. "ami bujhini" said with a smile usually gets you a slower, simpler sentence.' },
  { type: 'try', prompt: 'You did not catch that. Ask them to say it again.', answer: x('আবার বলবেন?', 'abar bolben?', 'Could you say that again?'), accept: ['abar bolben', 'abar bolen', 'abar bolun', 'aabar bolben'] },
  { type: 'try', prompt: 'Count from one to five.', answer: x('এক, দুই, তিন, চার, পাঁচ', 'aek dui tin char pãch', 'one two three four five'), accept: ['aek dui tin char pach', 'ek dui tin char pach', 'ek dui tin char panch', 'aek dui tin char panch'] } ] },

/* ---------------- L1 ---------------- */
{ day: 4, title: 'Introducing yourself', goal: 'By the end you can say where you are from, what you do and that you are learning Bangla.', minutes: 6, cards: [
  { type: 'intro', text: 'Level 2 starts. Bengalis ask about you early: where your home is, what you do. Today you learn the answers.' },
  { type: 'vocab', items: ids(4, 7) },
  { type: 'culture', title: 'Students who stood up for Bangla', text: 'On 21 February 1952, police in Dhaka fired on students demanding Bangla as a state language, and several were killed. UNESCO later made 21 February International Mother Language Day, observed worldwide since 2000.', sources: [{ name: 'Banglapedia: Language Movement', url: 'https://en.banglapedia.org/index.php/Language_Movement' }, { name: 'Banglapedia: International Mother Language Day', url: 'https://en.banglapedia.org/index.php/International_Mother_Language_Day' }] },
  { type: 'grammar', title: 'Verb at the end', text: 'Bangla puts the verb last: "I Bangla learning". The ending of the verb shows who does it: ami → -i, apni → -en.', pattern: 'ami + [thing] + [verb-i]', examples: [x('আমি বাংলা শিখছি।', 'ami Bangla shikhchhi.', "I'm learning Bangla."), x('আমি একটু বাংলা বলি।', 'ami ekTu Bangla boli.', 'I speak a little Bangla.'), x('আপনি কী করেন?', 'apni ki koren?', 'What do you do?')] },
  { type: 'compare', title: 'Same verb, two people', rows: [
    { a: x('আমি করি', 'ami kori', 'I do'), b: x('আপনি করেন', 'apni koren', 'you do (polite)'), note: 'ami takes -i, apni takes -en.' },
    { a: x('আমি বলি', 'ami boli', 'I speak'), b: x('আপনি বলেন', 'apni bolen', 'you speak'), note: 'The pattern repeats for almost every verb.' } ] },
  { type: 'dialogue', title: 'Rina, the student', lines: [
    l('rina', 'আসসালামু আলাইকুম। আমি রিনা। আপনার বাড়ি কোথায়?', 'assalamu alaikum. ami Rina. apnar baRi kothay?', "Hello. I'm Rina. Where are you from?"),
    l('you', 'আমি আমেরিকা থেকে এসেছি। আমি বাংলা শিখছি।', 'ami Amerika theke eshechhi. ami Bangla shikhchhi.', "I'm from America. I'm learning Bangla."),
    l('rina', 'বাহ! আমি ছাত্রী। আপনি কী করেন?', 'bah! ami chhatri. apni ki koren?', "Wow! I'm a student. What do you do?"),
    l('you', 'আমি চাকরি করি। আপনার সাথে পরিচয় হয়ে ভালো লাগলো।', 'ami chakri kori. apnar shathe porichoy hoye bhalo laglo.', 'I have a job. Nice to meet you.') ] },
  { type: 'tip', text: 'Swap in your own country: "ami KanaDa theke eshechhi", "ami InglanD theke eshechhi". A man says "ami chhatro" (student), a woman "ami chhatri".' },
  { type: 'try', prompt: 'Tell someone you are learning Bangla.', answer: x('আমি বাংলা শিখছি', 'ami Bangla shikhchhi', "I'm learning Bangla"), accept: ['ami bangla shikhchhi', 'ami bangla shikhchi', 'ami bangla sikhchi', 'ami bangla shikhci'] },
  { type: 'try', prompt: 'Ask someone politely what they do.', answer: x('আপনি কী করেন?', 'apni ki koren?', 'What do you do?'), accept: ['apni ki koren', 'apni ki koren apni', 'apni ki kaj koren'] } ] },

{ day: 5, title: 'Family: who do you have?', goal: 'By the end you can ask about someone’s family and talk about yours.', minutes: 6, cards: [
  { type: 'intro', text: 'Family comes up in almost every first conversation in Bangladesh. Khala from upstairs will ask, so get ready.' },
  { type: 'vocab', items: ids(5, 7) },
  { type: 'culture', title: 'Families live close', text: 'Especially in villages, one household often spans several generations: parents, unmarried children, married sons with their families, sometimes grandparents. In cities many families now live as smaller units, but relatives stay close.', sources: [{ name: 'Cultural Atlas: Bangladeshi Culture, Family', url: 'https://theculturalatlas.org/bangladeshi-culture/bangladeshi-culture-family' }, { name: 'Banglapedia: Family', url: 'https://en.banglapedia.org/index.php/Family' }] },
  { type: 'grammar', title: '"have" = achhe', text: 'Bangla has no verb "to have". You say "my brother exists": amar + [person] + achhe. "Not have" is nei.', pattern: 'amar + [thing] + achhe / nei', examples: [x('আমার এক ভাই আছে।', 'amar aek bhai achhe.', 'I have a brother.'), x('আমার বোন নেই।', 'amar bon nei.', "I don't have a sister."), x('আপনার ছেলেমেয়ে আছে?', 'apnar chhelemeye achhe?', 'Do you have children?')] },
  { type: 'grammar', title: '"of" = -r / -er', text: 'Add -r after a vowel or -er after a consonant to say whose: Rina → Rinar, Rahim → Rahimer. ma (mother) usually becomes mayer.', pattern: '[person]-r / -er + [thing]', examples: [x('মায়ের নাম', 'mayer nam', "mother's name"), x('রাহিমের রিকশা', 'Rahimer riksha', "Rahim's rickshaw"), x('আমার মেয়ের বাচ্চা', 'amar meyer bachcha', "my daughter's baby")] },
  { type: 'dialogue', title: 'Khala wants milk tea', lines: [
    l('khala', 'কী খবর? এক কাপ দুধ চা দিন।', 'ki khobor? aek kap dudh cha din.', "What's new? A cup of milk tea, please."),
    l('you', 'জি। আপনার বাড়িতে কে কে আছে?', 'ji. apnar baRite ke ke achhe?', 'Sure. Who is in your family?'),
    l('khala', 'আমার স্বামী আর এক মেয়ে। আপনার?', 'amar shami ar aek meye. apnar?', 'My husband and a daughter. Yours?'),
    l('you', 'আমার মা, বাবা, এক ভাই আর এক বোন আছে।', 'amar ma, baba, aek bhai ar aek bon achhe.', 'I have a mum, dad, a brother and a sister.') ] },
  { type: 'tip', text: '"ke ke" (who, who) asks for a list of people. Doubling question words is how Bangla asks "which ones".' },
  { type: 'try', prompt: 'Say: I have a brother and a sister.', answer: x('আমার এক ভাই আর এক বোন আছে', 'amar aek bhai ar aek bon achhe', 'I have a brother and a sister'), accept: ['amar aek bhai ar aek bon achhe', 'amar ek bhai ar ek bon ache', 'amar ek bhai ar ek bon achhe', 'amar ekjon bhai ar ekjon bon achhe'] },
  { type: 'try', prompt: 'Ask: Do you have children?', answer: x('আপনার ছেলেমেয়ে আছে?', 'apnar chhelemeye achhe?', 'Do you have children?'), accept: ['apnar chhelemeye achhe', 'apnar chelemeye ache', 'apnar bachcha achhe', 'apnar bachcha ache'] } ] },

{ day: 6, title: 'What you like', goal: 'By the end you can say what you like and ask others.', minutes: 5, cards: [
  { type: 'intro', text: 'Liking things is said "backwards" in Bangla: the thing feels good TO you. Once you get it, it is one of the most useful patterns in the language.' },
  { type: 'vocab', items: ids(6, 7) },
  { type: 'culture', title: 'Lungi and panjabi', text: 'Many men wear a lungi, a sewn cotton wrap, for daily life and at home, and a long panjabi shirt for festivals and cultural events. Workers like Rahim often tie a cotton gamchha round the head against sun and sweat.', sources: [{ name: 'Banglapedia: Dress', url: 'https://en.banglapedia.org/index.php/Dress' }, { name: 'The Daily Star: The life cycle of gamcha', url: 'https://www.thedailystar.net/lifestyle/cover-story/the-life-cycle-gamcha-1566922' }] },
  { type: 'grammar', title: 'amar ... bhalo lage', text: 'Literally "to me, [thing] feels good". The person takes -r (amar, apnar) and the verb "lage" never changes.', pattern: 'amar + [thing] + bhalo lage', examples: [x('আমার চা ভালো লাগে।', 'amar cha bhalo lage.', 'I like tea.'), x('আপনার কী ভালো লাগে?', 'apnar ki bhalo lage?', 'What do you like?'), x('আমার মাছ ভালো লাগে না।', 'amar machh bhalo lage na.', "I don't like fish.")] },
  { type: 'compare', title: 'Two ways to like', rows: [
    { a: x('আমার চা ভালো লাগে', 'amar cha bhalo lage', 'I like tea'), b: x('আমার চা পছন্দ', 'amar cha pochhondo', 'tea is my favourite / I like tea'), note: 'Both work. "pochhondo" sounds like "my choice".' },
    { a: x('খুব ভালো', 'khub bhalo', 'very good'), b: x('ভালো না', 'bhalo na', 'not good'), note: '"na" goes after the word it makes negative.' } ] },
  { type: 'dialogue', title: 'Shafiq next door', lines: [
    l('shafiq', 'আসসালামু আলাইকুম, ভাই! সব ঠিক?', 'assalamu alaikum, bhai! shob Thik?', 'Hello, brother! All good?'),
    l('you', 'সব ঠিক। আপনার কী ভালো লাগে, চা না কফি?', 'shob Thik. apnar ki bhalo lage, cha na kofi?', 'All good. What do you like, tea or coffee?'),
    l('shafiq', 'আমার চা খুব ভালো লাগে।', 'amar cha khub bhalo lage.', 'I really like tea.'),
    l('you', 'আমারও! আর আমার মাছ পছন্দ।', 'amaro! ar amar machh pochhondo.', 'Me too! And I love fish.') ] },
  { type: 'tip', text: '"-o" on the end means "too": amaro = me too, apnio = you too.' },
  { type: 'try', prompt: 'Say: I like tea.', answer: x('আমার চা ভালো লাগে', 'amar cha bhalo lage', 'I like tea'), accept: ['amar cha bhalo lage', 'amar cha valo lage', 'amar cha pochhondo', 'amar cha pochondo'] },
  { type: 'try', prompt: 'Ask Shafiq what he likes.', answer: x('আপনার কী ভালো লাগে?', 'apnar ki bhalo lage?', 'What do you like?'), accept: ['apnar ki bhalo lage', 'apnar ki valo lage', 'apnar ki pochhondo'] } ] },

{ day: 7, title: 'Review: you, in one minute', goal: 'By the end you are ready to introduce yourself to the whole neighbourhood.', minutes: 5, cards: [
  { type: 'intro', text: 'Boss day! No new words today. You will string together everything from week 1 into a one-minute self-introduction.' },
  { type: 'grammar', title: 'Your introduction, piece by piece', text: 'Five building blocks, all from this week. Swap in your own details.', pattern: 'amar nam ___ · ami ___ theke eshechhi · ami ___ kori · amar ___ achhe · amar ___ bhalo lage', examples: [x('আমার নাম মোমো।', 'amar nam Momo.', 'My name is Momo.'), x('আমি আমেরিকা থেকে এসেছি।', 'ami Amerika theke eshechhi.', "I'm from America."), x('আমি চাকরি করি।', 'ami chakri kori.', 'I have a job.'), x('আমার এক ভাই আছে।', 'amar aek bhai achhe.', 'I have a brother.'), x('আমার চা ভালো লাগে।', 'amar cha bhalo lage.', 'I like tea.')] },
  { type: 'compare', title: 'Patterns from week 1', rows: [
    { a: x('আমি ভালো', 'ami bhalo', 'I (am) fine'), b: x('আপনার নাম কী?', 'apnar nam ki?', "what's your name?"), note: 'No "is"; ki for questions.' },
    { a: x('আমি করি', 'ami kori', 'I do'), b: x('আপনি করেন', 'apni koren', 'you do'), note: 'Verb last, ending shows the person.' },
    { a: x('আমার ভাই আছে', 'amar bhai achhe', 'I have a brother'), b: x('আমার চা ভালো লাগে', 'amar cha bhalo lage', 'I like tea'), note: 'Both start with amar.' } ] },
  { type: 'culture', title: 'Guests come first', text: 'Hosts nearly always offer guests tea and snacks, and a visitor at mealtime is usually invited to eat. You may say no, but expect a kind "ekTu khan" (just have a little) more than once.', sources: [{ name: 'CIEE: Bangladesh orientation guide', url: 'https://www.ciee.org/sites/default/files/documents/hsib-orientation/bangladesh.pdf' }, { name: 'Cultural Atlas: Bangladeshi Culture, Etiquette', url: 'https://theculturalatlas.org/bangladeshi-culture/bangladeshi-culture-etiquette' }, { name: 'The Daily Star: Have you eaten? Finding echoes of China in Bangladesh', url: 'https://online92.thedailystar.net/slow-reads/wisdom/news/have-you-eaten-finding-echoes-china-bangladesh-4194961' }] },
  { type: 'dialogue', title: 'Preview: the welcome party', lines: [
    l('didi', 'সবাই এসেছে! নিজের সম্পর্কে একটু বলুন।', 'shobai eshechhe! nijer shomporke ekTu bolun.', "Everyone's here! Tell us a little about yourself."),
    l('you', 'আসসালামু আলাইকুম। আমার নাম মোমো। আমি আমেরিকা থেকে এসেছি।', 'assalamu alaikum. amar nam Momo. ami Amerika theke eshechhi.', "Hello. My name is Momo. I'm from America."),
    l('you', 'আমি চাকরি করি। আমার এক ভাই আছে। আমার চা খুব ভালো লাগে!', 'ami chakri kori. amar aek bhai achhe. amar cha khub bhalo lage!', 'I have a job. I have a brother. I really like tea!'),
    l('khala', 'বাহ! খুব সুন্দর বাংলা!', 'bah! khub shundor Bangla!', 'Wow! Very nice Bangla!') ] },
  { type: 'try', prompt: 'Say your name and where you are from.', answer: x('আমার নাম মোমো। আমি আমেরিকা থেকে এসেছি।', 'amar nam Momo. ami Amerika theke eshechhi.', "My name is Momo. I'm from America."), accept: ['amar nam momo ami amerika theke eshechhi', 'amar nam momo ami america theke eshechi', 'amar nam momo ami amerika theke eshechi'] } ] },

/* ---------------- L2 ---------------- */
{ day: 8, title: 'tumi: talking to friends, and your first price', goal: 'By the end you can switch to friendly "tumi" and say a price in Taka.', minutes: 6, cards: [
  { type: 'intro', text: 'Week 2 is market week. Babul the vegetable seller is your age and treats you like a friend, so he uses "tumi", the friendly you.' },
  { type: 'vocab', items: ids(8, 7) },
  { type: 'culture', title: 'Tea from Sylhet', text: 'Bangladesh grows its own tea, mostly on estates in Moulvibazar, Habiganj, Sylhet and Chattogram. Commercial growing in Sylhet began in 1857, and the country is now the world\'s 12th-largest tea producer.', sources: [{ name: 'The Daily Star: Seven unique facts about tea culture in Bangladesh', url: 'https://www.thedailystar.net/news/bangladesh/news/seven-unique-facts-about-tea-culture-bangladesh-3626521' }] },
  { type: 'compare', title: 'apni (polite) vs tumi (friendly)', rows: [
    { a: x('আপনি কেমন আছেন?', 'apni kemon achhen?', 'how are you? (polite)'), b: x('তুমি কেমন আছো?', 'tumi kemon achho?', 'how are you? (friendly)'), note: 'apni → -en, tumi → -o.' },
    { a: x('আপনি চা খাবেন?', 'apni cha khaben?', 'will you have tea?'), b: x('তুমি চা খাবে?', 'tumi cha khabe?', 'will you have tea?'), note: 'Use apni with elders and strangers; tumi with friends your age.' },
    { a: x('চা দিন', 'cha din', 'give tea (polite)'), b: x('চা দাও', 'cha dao', 'give tea (friendly)'), note: 'Babul says "dao" to you.' } ] },
  { type: 'grammar', title: 'Asking the price', text: '"dam" is price, "koto" is how much. Prices are a number plus "Taka" (capital T, tongue curled back).', pattern: 'dam koto?  →  [number] Taka', examples: [x('দাম কত?', 'dam koto?', 'How much is it?'), x('দশ টাকা।', 'dosh Taka.', 'Ten Taka.'), x('রং চা দশ টাকা।', 'rong cha dosh Taka.', 'Black tea is ten Taka.')] },
  { type: 'dialogue', title: 'Babul’s morning tea', lines: [
    l('babul', 'ভাই, এক কাপ রং চা দাও! চিনি ছাড়া।', 'bhai, aek kap rong cha dao! chini chhaRa.', 'Brother, a black tea! Without sugar.'),
    l('you', 'কেমন আছো, বাবুল?', 'kemon achho, Babul?', 'How are you, Babul?'),
    l('babul', 'ভালো। দাম কত?', 'bhalo. dam koto?', 'Good. How much?'),
    l('you', 'দশ টাকা।', 'dosh Taka.', 'Ten Taka.') ] },
  { type: 'tip', text: 'In Bangladesh, "rong cha" (colour tea) is black tea, often with ginger or lemon. "dudh cha" is milk tea. Tea is "eaten": cha khai.' },
  { type: 'try', prompt: 'Ask Babul how he is, using tumi.', answer: x('কেমন আছো?', 'kemon achho?', 'How are you? (familiar)'), accept: ['kemon achho', 'kemon acho', 'tumi kemon achho', 'tumi kemon acho'] },
  { type: 'try', prompt: 'Tell him it is ten Taka.', answer: x('দশ টাকা', 'dosh Taka', 'ten Taka'), accept: ['dosh taka', 'dosh Taka', 'dos taka', 'dosh taka bhai'] } ] },

{ day: 9, title: 'Bargaining at the market', goal: 'By the end you can say "too expensive", bargain, and buy or say no.', minutes: 6, cards: [
  { type: 'intro', text: 'Bargaining is normal at markets in Bangladesh, and doing it in Bangla gets you a smile and a better price.' },
  { type: 'vocab', items: ids(9, 7) },
  { type: 'culture', title: 'The weekly haT', text: 'Besides daily bajar markets, rural areas have the haT: an open-air market held on fixed days, often once to three times a week. It is also a meeting place, and many towns grew up around one.', sources: [{ name: 'Wikipedia: Haat bazaar', url: 'https://en.wikipedia.org/wiki/Haat' }] },
  { type: 'grammar', title: '"not" goes after the verb', text: 'To make a sentence negative, put "na" AFTER the verb. "lagbe" (will be needed) becomes "lagbe na" (no need).', pattern: '[verb] + na', examples: [x('লাগবে না।', 'lagbe na.', "I don't need it."), x('আমি চা খাই না।', 'ami cha khai na.', "I don't drink tea."), x('আমি এটা নেবো না।', 'ami eTa nebo na.', "I won't take this.")] },
  { type: 'compare', title: 'Polite requests', rows: [
    { a: x('কম করুন', 'kom korun', 'lower it (polite)'), b: x('একটু কম করুন', 'ekTu kom korun', 'lower it a little'), note: '"ekTu" (a little) softens any request.' },
    { a: x('আলু আছে?', 'alu achhe?', 'do you have potatoes?'), b: x('পেঁয়াজ আছে?', 'pẽyaj achhe?', 'do you have onions?'), note: '[thing] + achhe? asks if they have it.' } ] },
  { type: 'tip', title: 'Market numbers', text: 'Market numbers: dosh (10), ponero (15), bish (20), põchish (25). You will learn to count properly from Day 10; for now just recognise these prices.' },
  { type: 'dialogue', title: 'Haggling with Babul', lines: [
    l('babul', 'আলু লাগবে? এক কেজি পঁচিশ টাকা।', 'alu lagbe? aek keji põchish Taka.', 'Need potatoes? Twenty-five Taka a kilo.'),
    l('you', 'অনেক দাম! একটু কম করুন। পনেরো টাকা?', 'onek dam! ekTu kom korun. ponero Taka?', 'Too expensive! Lower it a bit. Fifteen Taka?'),
    l('babul', 'আচ্ছা, বিশ।', 'achchha, bish.', 'OK, twenty.'),
    l('you', 'ঠিক আছে, বিশ। আমি এটা নেবো।', 'Thik achhe, bish. ami eTa nebo.', "All right, twenty. I'll take it.") ] },
  { type: 'tip', text: '"lagbe na" is the polite way to wave off a seller. Say it with a smile and keep walking.' },
  { type: 'try', prompt: 'The price is too high. Say so and ask for a lower price.', answer: x('অনেক দাম! একটু কম করুন।', 'onek dam! ekTu kom korun.', 'Too expensive! Lower it a bit.'), accept: ['onek dam ekTu kom korun', 'onek dam ektu kom korun', 'onek daam ektu kom koren', 'onek dam ektu kom koren'] },
  { type: 'try', prompt: 'Say: I’ll take this.', answer: x('আমি এটা নেবো', 'ami eTa nebo', "I'll take this"), accept: ['ami eta nebo', 'ami eTa nebo', 'ami eta nibo', 'eta nebo'] } ] },

{ day: 10, title: 'Numbers 6 to 10 and "how many?"', goal: 'By the end you can count to ten and order several of something.', minutes: 5, cards: [
  { type: 'intro', text: 'Tuhin brings his whole class. Time to count higher and talk about groups: we, everyone.' },
  { type: 'vocab', items: ids(10, 7) },
  { type: 'culture', title: 'A sweet for every town', text: 'Many towns are famous for one sweet: chomchom from Porabari in Tangail, doi (sweet yoghurt) from Bogura, monDa from Muktagachha. Boxes of mishTi are shared for births, weddings and good exam results.', sources: [{ name: 'Banglapedia: Sweetmeats', url: 'https://en.banglapedia.org/index.php/Sweetmeats' }] },
  { type: 'grammar', title: 'koyTa? = how many?', text: 'Ask "koyTa?" for objects. Answer with number + -Ta: chhoyTa, shatTa, aTTa, noyTa, doshTa.', pattern: 'koyTa [thing]?  →  [number]-Ta [thing]', examples: [x('কয়টা বিস্কুট লাগবে?', 'koyTa biskuT lagbe?', 'How many biscuits do you need?'), x('সাতটা বিস্কুট দিন।', 'shatTa biskuT din.', 'Seven biscuits, please.'), x('দশটা চা।', 'doshTa cha.', 'Ten teas.')] },
  { type: 'compare', title: 'People counter: -jon', rows: [
    { a: x('কয়টা?', 'koyTa?', 'how many (things)?'), b: x('কয়জন?', 'koyjon?', 'how many (people)?'), note: 'Use -jon for people.' },
    { a: x('আমরা ছয়জন', 'amra chhoyjon', 'there are six of us'), b: x('সবাই', 'shobai', 'everyone'), note: 'amra = we.' } ] },
  { type: 'dialogue', title: 'A class full of customers', lines: [
    l('tuhin', 'মামা, আমরা ছয়জন!', 'mama, amra chhoyjon!', 'Mama, there are six of us!'),
    l('you', 'সবাই বিস্কুট খাবে? কয়টা?', 'shobai biskuT khabe? koyTa?', 'Will everyone have biscuits? How many?'),
    l('tuhin', 'সাতটা বিস্কুট দিন। আর একটা মিষ্টি!', 'shatTa biskuT din. ar ekTa mishTi!', 'Seven biscuits, please. And one sweet!'),
    l('you', 'এক, দুই, তিন, চার, পাঁচ, ছয়, সাত।', 'aek, dui, tin, char, pãch, chhoy, shat.', 'One, two, three, four, five, six, seven.') ] },
  { type: 'tip', text: 'Bangladeshis use English numbers a lot for phone numbers and prices too, but bargaining in Bangla numbers wins hearts.' },
  { type: 'try', prompt: 'Count from six to ten.', answer: x('ছয়, সাত, আট, নয়, দশ', 'chhoy shat aT noy dosh', 'six seven eight nine ten'), accept: ['chhoy shat at noy dosh', 'choy shat at noy dosh', 'chhoy sat aat noy dosh', 'choy sat at noy dosh'] },
  { type: 'try', prompt: 'Ask: How many?', answer: x('কয়টা?', 'koyTa?', 'How many?'), accept: ['koyta', 'koyTa', 'koita', 'kota'] } ] },

{ day: 11, title: 'Hungry, thirsty, tired', goal: 'By the end you can say how you feel and offer food and water.', minutes: 5, cards: [
  { type: 'intro', text: 'Feelings like hunger "happen to you" in Bangla, just like liking things. Rina is up late studying and needs food.' },
  { type: 'vocab', items: ids(11, 7) },
  { type: 'culture', title: 'Iftar at sunset', text: 'During Ramadan many Muslims fast from before dawn to sunset, then break the fast at iftar, often with dates and a cool drink, while roadside stalls sell iftar treats. The month ends with Eid ul-Fitr, when many city people travel home to their villages.', sources: [{ name: 'Banglapedia: Ramadan', url: 'https://en.banglapedia.org/index.php/Ramadan' }, { name: 'Banglapedia: Eid-ul Fitr', url: 'https://en.banglapedia.org/index.php/Eid-ul_Fitr' }] },
  { type: 'grammar', title: 'amar ... peyechhe', text: 'Hunger and thirst "have come" to you: amar khide peyechhe (to me hunger has come). The person takes -r. In everyday Dhaka speech the most common way is "amar khida lagse" (khida = khide, lagse = lagchhe, "hunger is striking"): same meaning, and you can say either.', pattern: 'amar + khide / teshTa + peyechhe', examples: [x('আমার খিদে পেয়েছে।', 'amar khide peyechhe.', "I'm hungry."), x('আপনার তেষ্টা পেয়েছে?', 'apnar teshTa peyechhe?', 'Are you thirsty?'), x('আমি ক্লান্ত।', 'ami klanto.', "I'm tired.")] },
  { type: 'compare', title: 'Polite offers and asks', rows: [
    { a: x('কী খাবেন?', 'ki khaben?', 'what will you have?'), b: x('কী খাবে?', 'ki khabe?', 'what will you have? (tumi)'), note: '-ben for apni, -be for tumi.' },
    { a: x('পানি দেবেন?', 'pani deben?', 'could you give water?'), b: x('পানি দিন', 'pani din', 'give water, please'), note: '"deben?" is the gentlest way to ask.' } ] },
  { type: 'dialogue', title: 'Midnight study break', lines: [
    l('rina', 'এত রাতেও দোকান খোলা? আমার খিদে পেয়েছে!', 'eto rateo dokan khola? amar khide peyechhe!', "Still open this late? I'm hungry!"),
    l('you', 'কী খাবেন?', 'ki khaben?', 'What will you have?'),
    l('rina', 'ডিম পরোটা। আর একটু পানি দেবেন? আমি ক্লান্ত।', 'Dim poroTa. ar ekTu pani deben? ami klanto.', "Egg paratha. And could I have some water? I'm tired."),
    l('you', 'অবশ্যই।', 'oboshshoi.', 'Of course.') ] },
  { type: 'tip', text: '"kheyechhen?" (have you eaten?) is asked as a caring hello in Bangladesh, especially by elders.' },
  { type: 'try', prompt: 'Say: I’m hungry.', answer: x('আমার খিদে পেয়েছে', 'amar khide peyechhe', "I'm hungry"), accept: ['amar khide peyechhe', 'amar khide peyeche', 'amar khida lagse', 'amar khide lagche'] },
  { type: 'try', prompt: 'Ask the customer what they will have (polite).', answer: x('কী খাবেন?', 'ki khaben?', 'What will you have?'), accept: ['ki khaben', 'apni ki khaben', 'ki khaben apni'] } ] },

{ day: 12, title: 'Ordering lunch and paying', goal: 'By the end you can order a meal, ask for less spice and handle the bill.', minutes: 6, cards: [
  { type: 'intro', text: 'Lunch rush! Rice and lentils (bhat-Dal) is the heart of a Bangladeshi meal, and most people want to control the spice.' },
  { type: 'vocab', items: ids(12, 8) },
  { type: 'culture', title: 'Fish and rice', text: 'An old saying, "machhe bhate Bangali", means a Bengali is made of fish and rice. Great rivers like the Padma (Ganges), Jamuna and Meghna made fish such as ilish and rui an everyday food.', sources: [{ name: 'Dhaka Tribune: The story behind "maache bhathe Bengali"', url: 'https://www.dhakatribune.com/business/330560/flavours-of-bengal-the-story-behind-maache' }] },
  { type: 'grammar', title: 'The "the" ending: -Ta', text: 'Add -Ta to a noun to mean "the" (that specific one): bil → bilTa (the bill), cha → chaTa (the tea).', pattern: '[thing]-Ta + din', examples: [x('বিলটা দিন।', 'bilTa din.', 'The bill, please.'), x('চাটা খুব মজা।', 'chaTa khub moja.', 'The tea is really tasty.'), x('ভাত আর ডাল দিন।', 'bhat ar Dal din.', 'Rice and lentils, please.')] },
  { type: 'compare', title: 'Bigger numbers', rows: [
    { a: x('বিশ', 'bish', '20'), b: x('ত্রিশ', 'trish', '30'), note: 'Learn the tens first. trish (30) is sometimes heard as tirish in casual speech.' },
    { a: x('চল্লিশ', 'chollish', '40'), b: x('পঞ্চাশ', 'ponchash', '50'), note: 'ponchash Taka = 50 Taka.' } ] },
  { type: 'dialogue', title: 'Nusrat’s lunch', lines: [
    l('nusrat', 'দুপুরের খাবার আছে? ভাত আর ডাল দিন। কম ঝাল দেবেন।', 'dupurer khabar achhe? bhat ar Dal din. kom jhal deben.', 'Do you have lunch? Rice and lentils, please. Less spicy.'),
    l('you', 'জি, এই যে।', 'ji, ei je.', 'Sure, here you go.'),
    l('nusrat', 'খুব মজা!', 'khub moja!', 'Delicious!'),
    l('you', 'ধন্যবাদ!', 'dhonnobad!', 'Thank you!'),
    l('nusrat', 'পেট ভরে গেছে। বিলটা দিন।', 'peT bhore gechhe. bilTa din.', "I'm full. The bill, please."),
    l('you', 'পঞ্চাশ টাকা।', 'ponchash Taka.', 'Fifty Taka.') ] },
  { type: 'tip', text: '"jhal" is spicy-hot; "mishTi" is sweet. Many dishes are jhal by default, so "kom jhal" (less spicy) is a life-saver.' },
  { type: 'try', prompt: 'Ask for your food less spicy.', answer: x('কম ঝাল দেবেন', 'kom jhal deben', 'Less spicy, please'), accept: ['kom jhal deben', 'kom jhal din', 'kom jal deben', 'kom jhal diben'] },
  { type: 'try', prompt: 'Ask for the bill.', answer: x('বিলটা দিন', 'bilTa din', 'The bill, please'), accept: ['bilta din', 'bilTa din', 'bil din', 'bill ta din'] } ] },

{ day: 13, title: 'Age, home, and respecting elders', goal: 'By the end you can ask an elder’s age politely and say where you live.', minutes: 5, cards: [
  { type: 'intro', text: 'Dadu is in his eighties. With elders, always use apni. Today: where people live, and how old they are.' },
  { type: 'vocab', items: ids(13, 7) },
  { type: 'culture', title: 'Greeting an elder', text: 'Many Muslims greet an elder with "assalamu alaikum" and the right hand raised to the forehead; many Hindus say "nomoshkar" with folded palms. The eldest people of a family are shown special respect and consulted on big decisions.', sources: [{ name: 'Banglapedia: Customs and Traditions', url: 'https://en.banglapedia.org/index.php/Customs_and_Traditions' }, { name: 'Banglapedia: Kinship', url: 'https://en.banglapedia.org/index.php/Kinship' }] },
  { type: 'grammar', title: 'In / at: -e, -y, -te', text: 'Add -e (after a consonant) or -y / -te (after a vowel) to a place to mean "in": Dhaka → Dhakay, gram → grame, baRi → baRite.', pattern: 'ami + [place]-e/-y + thaki', examples: [x('আমি ঢাকায় থাকি।', 'ami Dhakay thaki.', 'I live in Dhaka.'), x('আমার নানি গ্রামে থাকেন।', 'amar nani grame thaken.', 'My grandmother lives in the village.'), x('আপনি কোথায় থাকেন?', 'apni kothay thaken?', 'Where do you live?')] },
  { type: 'compare', title: 'Age', rows: [
    { a: x('আপনার বয়স কত?', 'apnar boyosh koto?', 'how old are you?'), b: x('আমার বয়স ত্রিশ বছর', 'amar boyosh trish bochhor', "I'm thirty years old"), note: 'Literally "my age is thirty years".' },
    { a: x('আশি', 'ashi', '80'), b: x('আশি বছর', 'ashi bochhor', '80 years'), note: 'bochhor = year.' } ] },
  { type: 'compare', title: '"she" means he, too', rows: [
    { a: x('সে', 'she', 'he or she (a friend, a child)'), b: x('উনি', 'uni', 'he or she (an elder, polite)'), note: 'Say it like "shay". Bangla has one word for he and she; what changes is respect.' },
    { a: x('সে আমার ভাই।', 'she amar bhai.', 'He is my brother.'), b: x('উনি আমার নানি।', 'uni amar nani.', 'She is my grandmother.'), note: 'No "is", as always.' },
    { a: x('সে ঢাকায় থাকে।', 'she Dhakay thake.', 'He / She lives in Dhaka.'), b: x('উনি গ্রামে থাকেন।', 'uni grame thaken.', 'He / She lives in the village.'), note: 'she → -e, uni → -en, the same ending as apni.' } ] },
  { type: 'dialogue', title: 'Ginger tea for Dadu', lines: [
    l('dadu', 'আজ খুব ঠান্ডা। এক কাপ আদা চা দাও।', 'aj khub ThanDa. aek kap ada cha dao.', "It's very cold today. Give me a ginger tea."),
    l('you', 'জি, দাদু। আপনার বয়স কত?', 'ji, dadu. apnar boyosh koto?', 'Yes, Dadu. How old are you?'),
    l('dadu', 'আশি বছর! তুমি কোথায় থাকো?', 'ashi bochhor! tumi kothay thako?', 'Eighty! Where do you live?'),
    l('you', 'আমি ঢাকায় থাকি।', 'ami Dhakay thaki.', 'I live in Dhaka.') ] },
  { type: 'tip', text: 'Elders often call younger people "tumi" while you answer with "apni". That is normal and respectful, not rude.' },
  { type: 'try', prompt: 'Ask an elder politely how old they are.', answer: x('আপনার বয়স কত?', 'apnar boyosh koto?', 'How old are you?'), accept: ['apnar boyosh koto', 'apnar boyos koto', 'apnar boyosh kot'] },
  { type: 'try', prompt: 'Say: I live in Dhaka.', answer: x('আমি ঢাকায় থাকি', 'ami Dhakay thaki', 'I live in Dhaka'), accept: ['ami dhakay thaki', 'ami Dhakay thaki', 'ami dhakai thaki', 'ami dhaka te thaki'] } ] },

{ day: 14, title: 'Review: market-week patterns', goal: 'By the end you are ready to serve three customers in a row.', minutes: 5, cards: [
  { type: 'intro', text: 'Boss day: rush hour! No new words. Here are the week-2 patterns you will need at speed.' },
  { type: 'compare', title: 'apni and tumi', rows: [
    { a: x('কী খাবেন?', 'ki khaben?', 'what will you have? (apni)'), b: x('কী খাবে?', 'ki khabe?', 'what will you have? (tumi)'), note: 'Match the customer.' },
    { a: x('দিন', 'din', 'give (apni)'), b: x('দাও', 'dao', 'give (tumi)'), note: '' } ] },
  { type: 'grammar', title: 'Prices and counting', text: 'Count with -Ta, ask with koto, answer with Taka.', pattern: '[number]-Ta [thing] · dam koto? · [number] Taka', examples: [x('দুইটা দুধ চা আর একটা রং চা।', 'duiTa dudh cha ar ekTa rong cha.', 'Two milk teas and one black tea.'), x('মোট চল্লিশ টাকা।', 'moT chollish Taka.', 'Forty Taka in total.'), x('একটু কম করুন।', 'ekTu kom korun.', 'Lower it a bit.')] },
  { type: 'compare', title: 'Saying no', rows: [
    { a: x('লাগবে', 'lagbe', 'needed'), b: x('লাগবে না', 'lagbe na', 'not needed'), note: 'na after the verb.' },
    { a: x('আমি খাই', 'ami khai', 'I eat'), b: x('আমি খাই না', 'ami khai na', "I don't eat"), note: '' } ] },
  { type: 'culture', title: 'Everyone is bhai or apa', text: 'Strangers are often addressed like family: "bhai" (brother) for a man, "apa" or "apu" (sister) for a woman, even when bargaining or asking the way. Older people may become "khala" (auntie) or "chacha" (uncle).', sources: [{ name: 'Five College Center for World Languages: Greetings and partings in Bangladesh', url: 'https://www.langmedia.fivecolleges.edu/resources/bangladesh/basic-communications/greetings-and-partings' }, { name: 'Cultural Atlas: Bangladeshi Culture, Greetings', url: 'https://theculturalatlas.org/bangladeshi-culture/bangladeshi-culture-greetings' }, { name: 'Banglapedia: Kinship', url: 'https://en.banglapedia.org/index.php/Kinship' }, { name: 'The Daily Star: How to address whom in Bangla', url: 'https://www.thedailystar.net/news/how-to-address-whom-in-bangla' }] },
  { type: 'dialogue', title: 'Preview: rush hour', lines: [
    l('babul', 'ভাই, তাড়াতাড়ি! দুইটা দুধ চা আর একটা রং চা!', 'bhai, taRataRi! duiTa dudh cha ar ekTa rong cha!', 'Quick, brother! Two milk teas and one black tea!'),
    l('you', 'আচ্ছা। মোট চল্লিশ টাকা।', 'achchha. moT chollish Taka.', 'OK. Forty Taka in total.'),
    l('babul', 'অনেক দাম! ত্রিশ?', 'onek dam! trish?', 'Too much! Thirty?'),
    l('you', 'ঠিক আছে, ত্রিশ।', 'Thik achhe, trish.', 'All right, thirty.') ] },
  { type: 'try', prompt: 'Order two milk teas.', answer: x('দুইটা দুধ চা দিন', 'duiTa dudh cha din', 'Two milk teas, please'), accept: ['duita dudh cha din', 'duiTa dudh cha din', 'duita dudh cha dao', 'dui kap dudh cha din'] } ] },

/* ---------------- L3 ---------------- */
{ day: 15, title: 'Directions: left, right, straight', goal: 'By the end you can ask where something is and follow directions.', minutes: 6, cards: [
  { type: 'intro', text: 'Week 3, and bad news: the stall may have to move. You need to find a new place, so today is all about where things are.' },
  { type: 'vocab', items: ids(15, 7) },
  { type: 'culture', title: 'Shoes off', text: 'People take their shoes off before entering mosques and temples, and usually before walking on the rugs inside a home. Look for the row of sandals at the door and add yours.', sources: [{ name: 'CIEE: Bangladesh orientation guide', url: 'https://www.ciee.org/sites/default/files/documents/hsib-orientation/bangladesh.pdf' }, { name: 'Wikipedia: Removal of footwear indoors', url: 'https://en.wikipedia.org/wiki/Removal_of_footwear_indoors' }] },
  { type: 'grammar', title: 'Where-words go after the place', text: 'Bangla uses "after-words": the place first, then pashe (next to), kachhe (near), shamne (in front). The place takes -r/-er.', pattern: '[place]-er + pashe / kachhe / shamne', examples: [x('মসজিদের পাশে', 'mosjider pashe', 'next to the mosque'), x('বাজারের কাছে', 'bajarer kachhe', 'near the market'), x('দোকানের সামনে', 'dokaner shamne', 'in front of the shop')] },
  { type: 'compare', title: 'Directions', rows: [
    { a: x('ডানে যান', 'Dane jan', 'go right'), b: x('বাঁয়ে যান', 'bãye jan', 'go left'), note: 'jan = go (polite command). In Dhaka speech "bame" (left) and "Dan dike / bam dike" (to the right / left side) are the everyday forms; bãye is the same word, a little more careful.' },
    { a: x('সোজা যান', 'shoja jan', 'go straight'), b: x('কাছে / দূরে', 'kachhe / dure', 'near / far'), note: '' } ] },
  { type: 'dialogue', title: 'The notice', lines: [
    l('didi', 'খারাপ খবর আছে। এই রাস্তা বড় হবে।', 'kharap khobor achhe. ei rasta boRo hobe.', 'There is bad news. This road will be widened.'),
    l('you', 'কী হলো? নতুন জায়গা কোথায়?', 'ki holo? notun jayga kothay?', 'What happened? Where is the new place?'),
    l('didi', 'সোজা যান, তারপর ডানে। মসজিদের পাশে। খুব কাছে।', 'shoja jan, tarpor Dane. mosjider pashe. khub kachhe.', "Go straight, then right. Next to the mosque. Very close."),
    l('didi', 'চিন্তা করবেন না।', 'chinta korben na.', "Don't worry.") ] },
  { type: 'tip', text: 'Directions in Dhaka are given by landmarks (the mosque, the pharmacy, the big tree) more than street names.' },
  { type: 'try', prompt: 'Ask: Where is the new place?', answer: x('নতুন জায়গা কোথায়?', 'notun jayga kothay?', 'Where is the new place?'), accept: ['notun jayga kothay', 'notun jaiga kothay', 'notun jayga kothai', 'notun jaga kothay'] },
  { type: 'try', prompt: 'Tell someone: go straight, then left.', answer: x('সোজা যান, তারপর বাঁয়ে', 'shoja jan, tarpor bãye', 'Go straight, then left'), accept: ['shoja jan tarpor baye', 'soja jan tarpor baye', 'shoja jan tarpor bame', 'shoja tarpor baye'] } ] },

{ day: 16, title: 'Big news: the everyday past', goal: 'By the end you can share and react to news that just happened.', minutes: 6, cards: [
  { type: 'intro', text: 'Khala\'s grandson is born! To talk about news you need the "has happened" past, the most common past tense in speech.' },
  { type: 'vocab', items: ids(16, 7) },
  { type: 'culture', title: 'shaRi and salwar kameez', text: 'Many women wear a shaRi (sari) for festivals, weddings and work, while the salwar kameez with an oRna (scarf) is everyday wear for many students and working women. Some Muslim women also choose a hijab or burqa.', sources: [{ name: 'Banglapedia: Dress', url: 'https://en.banglapedia.org/index.php/Dress' }, { name: 'UNESCO: Traditional art of Jamdani weaving (2013)', url: 'https://ich.unesco.org/en/RL/traditional-art-of-jamdani-weaving-00879' }, { name: 'The Daily Star: What women wear', url: 'https://www.thedailystar.net/shout/news/what-women-wear-2979406' }, { name: 'CIEE: Bangladesh orientation guide', url: 'https://www.ciee.org/sites/default/files/documents/hsib-orientation/bangladesh.pdf' }] },
  { type: 'grammar', title: 'Has done: -echhi / -echhen', text: 'For things that just happened (or "have happened"), the ending is -echhi (I) and -echhen (you, polite). hoyechhe = has happened.', pattern: 'ami + [verb]-echhi', examples: [x('আমি মিষ্টি এনেছি।', 'ami mishTi enechhi.', "I've brought sweets."), x('বাচ্চা হয়েছে!', 'bachcha hoyechhe!', 'The baby has been born!'), x('আপনি খেয়েছেন?', 'apni kheyechhen?', 'Have you eaten?')] },
  { type: 'compare', title: 'Asking when', rows: [
    { a: x('কখন?', 'kokhon?', 'when?'), b: x('কখন হলো?', 'kokhon holo?', 'when did it happen?'), note: '' },
    { a: x('গতকাল রাতে', 'gotokal rate', 'last night'), b: x('আজ সকালে', 'aj shokale', 'this morning'), note: 'Time + -e = "at/in".' } ] },
  { type: 'dialogue', title: 'A baby upstairs', lines: [
    l('khala', 'সুখবর! আমার মেয়ের ছেলে হয়েছে!', 'shukhobor! amar meyer chhele hoyechhe!', 'Good news! My daughter had a baby boy!'),
    l('you', 'সত্যি? কখন হলো?', 'shotti? kokhon holo?', 'Really? When did it happen?'),
    l('khala', 'গতকাল রাতে।', 'gotokal rate.', 'Last night.'),
    l('you', 'অভিনন্দন! আমি খুব খুশি। বাচ্চা কেমন আছে?', 'obhinondon! ami khub khushi. bachcha kemon achhe?', "Congratulations! I'm so happy. How is the baby?") ] },
  { type: 'tip', text: 'Good news in Bangladesh means sweets (mishTi). People bring a box of mishTi to share, and say "mishTi mukh" (a sweet mouth).' },
  { type: 'try', prompt: 'React to the news: Really? When did it happen?', answer: x('সত্যি? কখন হলো?', 'shotti? kokhon holo?', 'Really? When did it happen?'), accept: ['shotti kokhon holo', 'sotti kokhon holo', 'shotti kokhon hoyechhe', 'shotti kokhon hoise'] },
  { type: 'try', prompt: 'Congratulate Khala.', answer: x('অভিনন্দন!', 'obhinondon!', 'Congratulations!'), accept: ['obhinondon', 'abhinandan', 'obhinondon khala', 'ovinondon'] } ] },

{ day: 17, title: 'Taking a rickshaw', goal: 'By the end you can hire a rickshaw, agree the fare and tell the driver where to stop.', minutes: 6, cards: [
  { type: 'intro', text: 'Rickshaws are how Dhaka moves. The driver is "mama". You ask if he will go first, THEN agree on the price before you sit down.' },
  { type: 'vocab', items: ids(17, 7) },
  { type: 'culture', title: 'Rickshaw art', text: 'Dhaka\'s cycle rickshaws are painted with flowers, birds, film stars, heroes and village scenes. In 2023 UNESCO listed rickshaws and rickshaw painting in Dhaka as intangible cultural heritage of humanity.', sources: [{ name: 'UNESCO: Rickshaws and rickshaw painting in Dhaka (2023)', url: 'https://ich.unesco.org/en/RL/rickshaws-and-rickshaw-painting-in-dhaka-01589' }, { name: 'Banglapedia: Rickshaw', url: 'https://en.banglapedia.org/index.php/Rickshaw' }] },
  { type: 'grammar', title: 'Commands: -un (polite)', text: 'Polite commands end in -un or -en: thamun (stop), cholun (let\'s go), bolun (say). With a rickshaw mama people also say the casual "rakhen".', pattern: '[verb]-un', examples: [x('এখানে থামুন।', 'ekhane thamun.', 'Stop here.'), x('চলুন যাই।', 'cholun jai.', "Let's go."), x('আস্তে চালান।', 'aste chalan.', 'Drive slowly.')] },
  { type: 'compare', title: 'Going to a place', rows: [
    { a: x('বাজারে যাবেন?', 'bajare jaben?', 'will you go to the market?'), b: x('ভাড়া কত?', 'bhaRa koto?', "what's the fare?"), note: 'Ask both before you get on.' },
    { a: x('কতদূর?', 'kotodur?', 'how far?'), b: x('কাছে', 'kachhe', 'near'), note: '' } ] },
  { type: 'dialogue', title: 'Scouting by rickshaw', lines: [
    l('you', 'মামা, বাজারে যাবেন?', 'mama, bajare jaben?', 'Mama, will you go to the market?'),
    l('rahim', 'যাবো। চলুন!', 'jabo. cholun!', "I'll go. Let's go!"),
    l('you', 'ভাড়া কত? কতদূর?', 'bhaRa koto? kotodur?', "What's the fare? How far?"),
    l('rahim', 'বেশি দূরে না। ত্রিশ টাকা।', 'beshi dure na. trish Taka.', 'Not very far. Thirty Taka.'),
    l('you', 'আচ্ছা। ... মামা, এখানে থামুন।', 'achchha. ... mama, ekhane thamun.', 'OK. ... Mama, stop here.') ] },
  { type: 'tip', text: 'Always agree the "bhaRa" (fare) before riding. Saying the place name + "jaben?" is the standard opener.' },
  { type: 'try', prompt: 'Ask the rickshaw driver if he will go to the market.', answer: x('মামা, বাজারে যাবেন?', 'mama, bajare jaben?', 'Mama, will you go to the market?'), accept: ['mama bajare jaben', 'bajare jaben', 'mama bazare jaben', 'bazare jaben'] },
  { type: 'try', prompt: 'Tell him to stop here.', answer: x('এখানে থামুন', 'ekhane thamun', 'Stop here'), accept: ['ekhane thamun', 'ekhane thamen', 'ekhane rakhen', 'mama ekhane thamun'] } ] },

{ day: 18, title: 'Yesterday and telling the time', goal: 'By the end you can say what you did yesterday and ask the time.', minutes: 6, cards: [
  { type: 'intro', text: 'Rina passed her exam! Stories about yesterday use the simple past. You will also learn to ask what time it is.' },
  { type: 'vocab', items: ids(18, 7) },
  { type: 'culture', title: 'Six seasons, not four', text: 'The Bangla calendar has six seasons of about two months each, including grishsho (summer), borsha (the monsoon) and boshonto (spring). The monsoon brings roughly 70 to 85 percent of the year\'s rain.', sources: [{ name: 'Banglapedia: Season', url: 'https://en.banglapedia.org/index.php/Season' }] },
  { type: 'grammar', title: 'Simple past: -lam / -len', text: 'For finished events (yesterday, last week), use -lam (I) and -len (you, polite). Some verbs change: jai → gelam (I went).', pattern: 'ami + [verb]-lam', examples: [x('আমি পড়লাম।', 'ami poRlam.', 'I studied.'), x('গতকাল আমি বাজারে গেলাম।', 'gotokal ami bajare gelam.', 'Yesterday I went to the market.'), x('গতকাল কী করলেন?', 'gotokal ki korlen?', 'What did you do yesterday?')] },
  { type: 'compare', title: 'Two pasts', rows: [
    { a: x('আমি পাস করেছি', 'ami pash korechhi', 'I have passed'), b: x('আমি পড়লাম', 'ami poRlam', 'I studied'), note: '-echhi = just happened / has; -lam = finished story.' },
    { a: x('কয়টা বাজে?', 'koyTa baje?', 'what time is it?'), b: x('পাঁচটা বাজে', 'pãchTa baje', "it's five o'clock"), note: 'number-Ta + baje.' },
    { a: x('এগারোটা বাজে', 'egaroTa baje', "it's eleven o'clock"), b: x('বারোটা বাজে', 'baroTa baje', "it's twelve o'clock"), note: 'Two new numbers for the clock: egaro = 11, baro = 12.' },
    { a: x('কয়টায়?', 'koyTay?', 'at what time?'), b: x('ছয়টায়', 'chhoyTay', 'at six'), note: '-Tay = at ... o\'clock. Use koyTay? to ask when something starts.' } ] },
  { type: 'dialogue', title: 'Exam results', lines: [
    l('rina', 'আমি পাস করেছি!', 'ami pash korechhi!', 'I passed!'),
    l('you', 'অভিনন্দন! গতকাল কী করলেন?', 'obhinondon! gotokal ki korlen?', 'Congratulations! What did you do yesterday?'),
    l('rina', 'সারাদিন পড়লাম! পার্টি কাল সন্ধ্যায়। আসবেন?', 'sharadin poRlam! parTi kal shondhay. ashben?', 'I studied all day! The party is tomorrow evening. Will you come?'),
    l('you', 'অবশ্যই! কয়টায়?', 'oboshshoi! koyTay?', 'Of course! At what time?'),
    l('rina', 'ছয়টায়।', 'chhoyTay.', 'At six.'),
    l('you', 'ঠিক আছে। কাল দেখা হবে!', 'Thik achhe. kal dekha hobe!', 'OK. See you tomorrow!') ] },
  { type: 'tip', text: '"kal" means both yesterday and tomorrow. The verb tense tells you which. "gotokal" is only yesterday.' },
  { type: 'try', prompt: 'Ask: What did you do yesterday?', answer: x('গতকাল কী করলেন?', 'gotokal ki korlen?', 'What did you do yesterday?'), accept: ['gotokal ki korlen', 'gotokal ki korechhen', 'kal ki korlen', 'gotokal ki korlen apni'] },
  { type: 'try', prompt: 'Ask what time it is.', answer: x('কয়টা বাজে?', 'koyTa baje?', 'What time is it?'), accept: ['koyta baje', 'koyTa baje', 'koita baje', 'kotay baje'] } ] },

{ day: 19, title: 'Not feeling well', goal: 'By the end you can say you are unwell and give caring advice.', minutes: 5, cards: [
  { type: 'intro', text: 'Nusrat is exhausted and has a headache. Health phrases follow the same "to me" pattern you already know.' },
  { type: 'vocab', items: ids(19, 7) },
  { type: 'culture', title: 'piTha season', text: 'In winter, after the rice harvest, date-palm juice and molasses arrive and many families make piTha: rice cakes like steamed bhapa piTha and chitoi piTha. Banglapedia calls winter piTha the most delicious of all.', sources: [{ name: 'Banglapedia: Pitha', url: 'https://en.banglapedia.org/index.php/Pitha' }] },
  { type: 'grammar', title: 'Giving advice: polite commands', text: 'The polite command ends in -n / -un: khan (have, eat), dekhan (show, see a doctor), thakben (stay, future-polite: "take care").', pattern: '[thing] + [verb]-n', examples: [x('আদা চা খান।', 'ada cha khan.', 'Have some ginger tea.'), x('ডাক্তার দেখান।', 'Daktar dekhan.', 'See a doctor.'), x('ভালো থাকবেন।', 'bhalo thakben.', 'Take care.')] },
  { type: 'compare', title: 'How you feel', rows: [
    { a: x('আমার শরীর ভালো না', 'amar shorir bhalo na', "I don't feel well"), b: x('আমার মাথা ব্যথা', 'amar matha baetha', 'I have a headache'), note: 'Literally "my body isn\'t good", "my head pain".' },
    { a: x('আমি ব্যস্ত', 'ami baesto', "I'm busy"), b: x('আমি ক্লান্ত', 'ami klanto', "I'm tired"), note: 'No "am" needed.' } ] },
  { type: 'dialogue', title: 'A long day', lines: [
    l('nusrat', 'আজ আমার শরীরটা ভালো না। মাথা ব্যথা।', 'aj amar shorirTa bhalo na. matha baetha.', "I don't feel well today. Headache."),
    l('you', 'আদা চা খান। আপনি অনেক ব্যস্ত?', 'ada cha khan. apni onek baesto?', 'Have some ginger tea. Are you very busy?'),
    l('nusrat', 'হ্যাঁ, সন্ধ্যা পর্যন্ত অফিস।', 'hã, shondha porjonto ofish.', 'Yes, office until evening.'),
    l('you', 'ডাক্তার দেখান। ভালো থাকবেন।', 'Daktar dekhan. bhalo thakben.', 'See a doctor. Take care.') ] },
  { type: 'tip', text: '"bhalo thakben" (polite) / "bhalo theko" (friendly) is a warm way to end any conversation, not only with sick people.' },
  { type: 'try', prompt: 'Say: I have a headache.', answer: x('আমার মাথা ব্যথা', 'amar matha baetha', 'I have a headache'), accept: ['amar matha baetha', 'amar matha byatha', 'amar matha betha', 'amar matha bytha', 'amar matha batha'] },
  { type: 'try', prompt: 'Tell her to take care (polite).', answer: x('ভালো থাকবেন', 'bhalo thakben', 'Take care'), accept: ['bhalo thakben', 'valo thakben', 'bhalo thakben apni'] } ] },

{ day: 20, title: 'Keeping a story going', goal: 'By the end you can follow a story and say what you think.', minutes: 5, cards: [
  { type: 'intro', text: 'Dadu loves telling stories. Little reaction words keep a conversation alive, even when you only understand half.' },
  { type: 'vocab', items: ids(20, 7) },
  { type: 'culture', title: 'Victory Day', text: 'Elders like Dadu remember 1971: on 16 December that year Pakistani forces surrendered in Dhaka, and Bangladesh marks the day as Victory Day (bijoy dibosh). People lay flowers at the National Memorial in Savar.', sources: [{ name: 'Banglapedia: National Days', url: 'https://en.banglapedia.org/index.php/National_Days' }] },
  { type: 'grammar', title: 'Linking ideas: tarpor, karon, tai', text: 'tarpor = after that; karon = because; tai = so. Put them at the start of the second part.', pattern: '[idea], karon [reason]', examples: [x('আমি খুশি, কারণ চা ভালো।', 'ami khushi, karon cha bhalo.', "I'm happy because the tea is good."), x('তারপর কী হলো?', 'tarpor ki holo?', 'Then what happened?'), x('বৃষ্টি হলো, তাই আমি এলাম না।', 'brishTi holo, tai ami elam na.', "It rained, so I didn't come.")] },
  { type: 'compare', title: 'Reaction words', rows: [
    { a: x('তাই নাকি?', 'tai naki?', 'is that so?'), b: x('সত্যি?', 'shotti?', 'really?'), note: 'Use these every few sentences.' },
    { a: x('আমার মনে হয়...', 'amar mone hoy...', 'I think...'), b: x('আমি জানি না', 'ami jani na', "I don't know"), note: '"to me it seems".' } ] },
  { type: 'dialogue', title: 'Dadu remembers', lines: [
    l('dadu', 'আগে এখানে মাঠ ছিল।', 'age ekhane maTh chhilo.', 'There used to be a field here.'),
    l('you', 'তাই নাকি? তারপর কী হলো?', 'tai naki? tarpor ki holo?', 'Is that so? Then what happened?'),
    l('dadu', 'তারপর রাস্তা হলো, দোকান হলো।', 'tarpor rasta holo, dokan holo.', 'Then the road came, the shops came.'),
    l('you', 'আমার মনে হয় আগে সুন্দর ছিল।', 'amar mone hoy age shundor chhilo.', 'I think it was beautiful before.') ] },
  { type: 'tip', text: '"chhilo" means "was". It is the past of "achhe": ekhane maTh achhe (there is a field here) → chhilo (there was).' },
  { type: 'try', prompt: 'Keep Dadu talking: ask "then what happened?"', answer: x('তারপর কী হলো?', 'tarpor ki holo?', 'Then what happened?'), accept: ['tarpor ki holo', 'tarpore ki holo', 'tarpor ki hoyechhilo'] },
  { type: 'try', prompt: 'Say: I think it is good.', answer: x('আমার মনে হয় এটা ভালো', 'amar mone hoy eTa bhalo', 'I think it is good'), accept: ['amar mone hoy eta bhalo', 'amar mone hoy eTa bhalo', 'amar mone hoy bhalo', 'amar mone hoy eta valo'] } ] },

{ day: 21, title: 'Review: getting around', goal: 'By the end you are ready to help a lost tourist find her way.', minutes: 5, cards: [
  { type: 'intro', text: 'Boss day: a lost tourist. No new words, but you will need directions, time, the past and the rickshaw phrases together.' },
  { type: 'compare', title: 'Week 3 patterns', rows: [
    { a: x('বাঁয়ে / ডানে / সোজা', 'bãye / Dane / shoja', 'left / right / straight'), b: x('মসজিদের পাশে', 'mosjider pashe', 'next to the mosque'), note: 'Directions + landmarks.' },
    { a: x('আমি করেছি', 'ami korechhi', 'I have done'), b: x('আমি করলাম', 'ami korlam', 'I did'), note: 'Two pasts.' },
    { a: x('কয়টা বাজে?', 'koyTa baje?', 'what time is it?'), b: x('ভাড়া কত?', 'bhaRa koto?', "what's the fare?"), note: '' } ] },
  { type: 'grammar', title: 'Giving directions in steps', text: 'Chain directions with "tarpor" (then). End with near or far.', pattern: '[direction] jan, tarpor [direction]. [place] kachhe / dure', examples: [x('সোজা যান, তারপর বাঁয়ে।', 'shoja jan, tarpor bãye.', 'Go straight, then left.'), x('জাদুঘর বেশি দূরে না।', 'jadughor beshi dure na.', "The museum isn't far."), x('রিকশায় যান।', 'rikshay jan.', 'Go by rickshaw.')] },
  { type: 'culture', title: 'Durga Puja', text: 'Durga Puja, in autumn, is the most popular festival of Bengali Hindus, with images of the goddess in decorated pandals open to all. On the tenth day the images are carried to rivers and ponds; in Dhaka, to the Buriganga.', sources: [{ name: 'Banglapedia: Durga Puja', url: 'https://en.banglapedia.org/index.php/Durga_Puja' }] },
  { type: 'dialogue', title: 'Preview: the lost tourist', lines: [
    l('tourist', 'মাফ করবেন... আমি হারিয়ে গেছি। জাদুঘর কোথায়?', 'maf korben... ami hariye gechhi. jadughor kothay?', "Excuse me... I'm lost. Where is the museum?"),
    l('you', 'চিন্তা করবেন না। সোজা যান, তারপর ডানে।', 'chinta korben na. shoja jan, tarpor Dane.', "Don't worry. Go straight, then right."),
    l('tourist', 'কতদূর?', 'kotodur?', 'How far?'),
    l('you', 'একটু দূরে। রিকশায় যান। মামা, জাদুঘরে যাবেন?', 'ekTu dure. rikshay jan. mama, jadughore jaben?', "A bit far. Take a rickshaw. Mama, will you go to the museum?") ] },
  { type: 'try', prompt: 'Tell her: go straight, then right.', answer: x('সোজা যান, তারপর ডানে', 'shoja jan, tarpor Dane', 'Go straight, then right'), accept: ['shoja jan tarpor dane', 'soja jan tarpor dane', 'shoja jan tarpor Dane', 'shoja tarpor dane'] } ] },

/* ---------------- L4 ---------------- */
{ day: 22, title: 'Talking about plans: the future', goal: 'By the end you can say what you will do and ask about plans.', minutes: 6, cards: [
  { type: 'intro', text: 'The stall stays! Week 4 is festival prep for Pohela Boishakh, the Bengali New Year. Plans need the future tense.' },
  { type: 'vocab', items: ids(22, 7) },
  { type: 'culture', title: 'New Year at dawn', text: 'On Pohela Boishakh (14 April) crowds gather at dawn under the banyan tree in Ramna Park, Dhaka, where Chhayanaut singers welcome the new year. Many traders open a new account book, the halkhata, and offer customers sweets.', sources: [{ name: 'Banglapedia: Pahela Baishakh', url: 'https://en.banglapedia.org/index.php/Pahela_Baishakh' }] },
  { type: 'grammar', title: 'Future: -bo / -ben', text: 'Add -bo for "I will" and -ben for "you will" (polite), -be for tumi. jabo = I will go, korben = you will do.', pattern: 'ami + [verb]-bo', examples: [x('আমি মেলায় যাবো।', 'ami melay jabo.', "I'll go to the fair."), x('কাল কী করবেন?', 'kal ki korben?', 'What will you do tomorrow?'), x('আমরা দোকান সাজাবো।', 'amra dokan shajabo.', "We'll decorate the stall.")] },
  { type: 'compare', title: 'Now, past, future', rows: [
    { a: x('আমি যাই', 'ami jai', 'I go'), b: x('আমি যাবো', 'ami jabo', 'I will go'), note: '' },
    { a: x('আমি গেলাম', 'ami gelam', 'I went'), b: x('হয়তো যাবো', 'hoyto jabo', 'maybe I will go'), note: 'hoyto = maybe.' } ] },
  { type: 'dialogue', title: 'The stall stays', lines: [
    l('nusrat', 'সুখবর! দোকান সরাতে হবে না!', 'shukhobor! dokan shorate hobe na!', "Good news! The stall doesn't have to move!"),
    l('you', 'আলহামদুলিল্লাহ! পহেলা বৈশাখে কী করবেন?', 'alhamdulillah! Pohela Boishakhe ki korben?', 'Thank God! What will you do on Pohela Boishakh?'),
    l('nusrat', 'আমি মেলায় যাবো। আপনি?', 'ami melay jabo. apni?', "I'll go to the fair. You?"),
    l('you', 'আমরা দোকান সাজাবো। আসবেন?', 'amra dokan shajabo. ashben?', "We'll decorate the stall. Will you come?"),
    l('nusrat', 'অবশ্যই আসবো!', 'oboshshoi ashbo!', "Of course I'll come!") ] },
  { type: 'tip', text: 'Pohela Boishakh (mid-April) is the Bengali New Year. People wear red and white, eat panta-ilish and visit fairs (mela).' },
  { type: 'try', prompt: 'Say: I’ll go to the fair.', answer: x('আমি মেলায় যাবো', 'ami melay jabo', "I'll go to the fair"), accept: ['ami melay jabo', 'ami melai jabo', 'ami melay jabo kal', 'ami mela te jabo'] },
  { type: 'try', prompt: 'Ask: What will you do tomorrow?', answer: x('কাল কী করবেন?', 'kal ki korben?', 'What will you do tomorrow?'), accept: ['kal ki korben', 'agamikal ki korben', 'kal apni ki korben'] } ] },

{ day: 23, title: 'Need, but, then', goal: 'By the end you can say what you need, add "but", and close a deal.', minutes: 5, cards: [
  { type: 'intro', text: 'Shopping for the festival. You already know "lagbe" from saying no; today you use it to say what you need.' },
  { type: 'vocab', items: ids(23, 7) },
  { type: 'culture', title: 'Jamdani', text: 'Jamdani is a fine, sheer cotton cloth handwoven around Dhaka, with the patterns made right on the loom, slowly and by hand. It is mostly made into saris, and UNESCO listed the weaving art in 2013.', sources: [{ name: 'UNESCO: Traditional art of Jamdani weaving (2013)', url: 'https://ich.unesco.org/en/RL/traditional-art-of-jamdani-weaving-00879' }] },
  { type: 'grammar', title: 'amar ... lagbe = I need', text: 'Another "to me" pattern: amar + [thing] + lagbe (to me, it will be needed).', pattern: 'amar + [thing] + lagbe', examples: [x('আমার মাছ লাগবে।', 'amar machh lagbe.', 'I need fish.'), x('আপনার কী লাগবে?', 'apnar ki lagbe?', 'What do you need?'), x('এটা মেলার জন্য।', 'eTa melar jonno.', 'This is for the fair.')] },
  { type: 'compare', title: 'kintu and tahole', rows: [
    { a: x('ইলিশ ভালো, কিন্তু দাম বেশি', 'ilish bhalo, kintu dam beshi', 'hilsa is good, but expensive'), b: x('তাহলে আমি এটা নেবো', 'tahole ami eTa nebo', "then I'll take this"), note: 'kintu = but; tahole = then / in that case.' } ] },
  { type: 'tip', title: 'Hundreds', text: '"sho" means hundred: baro (12) + sho = barosho (1,200); egaro (11) + sho = egarosho (1,100). hajar = 1,000.' },
  { type: 'dialogue', title: 'Shopping for the fair', lines: [
    l('babul', 'মেলার জন্য কী কী লাগবে?', 'melar jonno ki ki lagbe?', 'What do you need for the fair?'),
    l('you', 'আমার ইলিশ মাছ লাগবে। দাম কত?', 'amar ilish machh lagbe. dam koto?', 'I need hilsa fish. How much?'),
    l('babul', 'বারোশো টাকা কেজি।', 'barosho Taka keji.', '1,200 Taka a kilo.'),
    l('you', 'ইলিশ ভালো, কিন্তু দাম বেশি। হাজার?', 'ilish bhalo, kintu dam beshi. hajar?', 'Hilsa is good, but expensive. A thousand?'),
    l('babul', 'এগারোশো।', 'egarosho.', '1,100.'),
    l('you', 'তাহলে ঠিক আছে।', 'tahole Thik achhe.', 'Then OK.') ] },
  { type: 'tip', text: 'Ilish (hilsa) is Bangladesh\'s national fish. Panta bhat with fried ilish is the classic Pohela Boishakh breakfast.' },
  { type: 'try', prompt: 'Say: I need fish.', answer: x('আমার মাছ লাগবে', 'amar machh lagbe', 'I need fish'), accept: ['amar machh lagbe', 'amar mach lagbe', 'amar maach lagbe', 'amar ilish lagbe'] },
  { type: 'try', prompt: 'Say: It is good, but expensive.', answer: x('ভালো, কিন্তু দাম বেশি', 'bhalo, kintu dam beshi', 'Good, but expensive'), accept: ['bhalo kintu dam beshi', 'valo kintu dam beshi', 'bhalo kintu onek dam', 'eta bhalo kintu dam beshi'] } ] },

{ day: 24, title: 'If ... then, and encouraging a friend', goal: 'By the end you can make "if" sentences and cheer someone on.', minutes: 6, cards: [
  { type: 'intro', text: 'Tuhin has stage fright before singing at the fair. Use tumi with a child, plus a new pattern: if ... then.' },
  { type: 'vocab', items: ids(24, 7) },
  { type: 'culture', title: 'Baul songs', text: 'Bauls are wandering mystic singers in rural Bangladesh who sing about finding God within the human body, often with a one-string ektara. UNESCO lists Baul songs as intangible cultural heritage of humanity.', sources: [{ name: 'UNESCO: Baul songs', url: 'https://ich.unesco.org/en/RL/baul-songs-00107' }] },
  { type: 'grammar', title: 'jodi ... tahole', text: '"jodi" (if) starts the condition, "tahole" (then) starts the result. The verbs are often present or future.', pattern: 'jodi [condition], tahole [result]', examples: [x('যদি ভালো গাও, তাহলে মিষ্টি পাবে।', 'jodi bhalo gao, tahole mishTi pabe.', "If you sing well, you'll get a sweet."), x('যদি বৃষ্টি হয়, তাহলে আমি আসবো না।', 'jodi brishTi hoy, tahole ami ashbo na.', "If it rains, I won't come."), x('তুমি পারবে।', 'tumi parbe.', 'You can do it.')] },
  { type: 'grammar', title: 'Do one thing and then another: -e', text: 'To say "having done X, do Y", put -e on the first verb: kheye ashi = having eaten, I come (I\'ll eat and come back).', pattern: '[verb1]-e + [verb2]', examples: [x('খেয়ে আসি।', 'kheye ashi.', "I'll eat and come back."), x('চা খেয়ে যান।', 'cha kheye jan.', 'Have tea before you go.')] },
  { type: 'dialogue', title: 'Tuhin’s stage fright', lines: [
    l('tuhin', 'মামা, আমি গান গাইতে ভয় পাই।', 'mama, ami gan gaite bhoy pai.', "Mama, I'm scared to sing."),
    l('you', 'ভয় পেয়ো না। তুমি পারবে! কোন গান গাইবে?', 'bhoy peyo na. tumi parbe! kon gan gaibe?', "Don't be afraid. You can do it! Which song will you sing?"),
    l('tuhin', '"আমার সোনার বাংলা"।', '"Amar Shonar Bangla".', '"My Golden Bengal".'),
    l('you', 'আমি শুনবো। যদি ভালো গাও, তাহলে মিষ্টি পাবে!', 'ami shunbo. jodi bhalo gao, tahole mishTi pabe!', "I'll listen. If you sing well, you'll get a sweet!") ] },
  { type: 'tip', text: '"Amar Shonar Bangla" is Bangladesh\'s national anthem, written by Rabindranath Tagore.' },
  { type: 'try', prompt: 'Encourage Tuhin: You can do it!', answer: x('তুমি পারবে!', 'tumi parbe!', 'You can do it!'), accept: ['tumi parbe', 'tumi parba', 'tumi parbe tuhin'] },
  { type: 'try', prompt: 'Tell him not to be afraid (tumi).', answer: x('ভয় পেয়ো না', 'bhoy peyo na', "Don't be afraid"), accept: ['bhoy peyo na', 'bhoy peo na', 'voy peyo na', 'bhoy paio na'] } ] },

{ day: 25, title: 'On the phone', goal: 'By the end you can handle a short phone call.', minutes: 5, cards: [
  { type: 'intro', text: 'Phone calls are hard in any language: no face, no gestures. A few fixed phrases make them manageable.' },
  { type: 'vocab', items: ids(25, 7) },
  { type: 'culture', title: 'Gaye holud', text: 'A few days before a wedding, each family holds a gaye holud ("turmeric on the body"): mothers and elders, then friends, smear turmeric paste on the bride or groom for blessing and a golden glow. Women often sing teasing songs about the other family.', sources: [{ name: 'Banglapedia: Gaye Halud', url: 'https://en.banglapedia.org/index.php/Gaye_Halud' }, { name: 'The Daily Star: A Bangladeshi wedding journal', url: 'https://www.thedailystar.net/a-bangladeshi-wedding-journal-49457' }] },
  { type: 'grammar', title: 'Right now: -chhi (present continuous)', text: 'For something happening now, add -chhi (I) / -chhen (you): ashchhi = I\'m coming, bolchhen = you are speaking.', pattern: 'ami + [verb]-chhi', examples: [x('আমি আসছি।', 'ami ashchhi.', "I'm coming."), x('কে বলছেন?', 'ke bolchhen?', "Who's speaking?"), x('শুনতে পাচ্ছি না।', 'shunte pachchhi na.', "I can't hear you.")] },
  { type: 'compare', title: 'Phone phrases', rows: [
    { a: x('আমার দেরি হবে', 'amar deri hobe', "I'll be late"), b: x('আমি পরে ফোন করবো', 'ami pore phon korbo', "I'll call later"), note: '' },
    { a: x('আপনার সময় আছে?', 'apnar shomoy achhe?', 'do you have time?'), b: x('আপনার নম্বরটা দেবেন?', 'apnar nombarTa deben?', 'could I have your number?'), note: '' } ] },
  { type: 'dialogue', title: 'A call from Rina', lines: [
    l('rina', 'হ্যালো, আমি রিনা বলছি!', 'haelo, ami Rina bolchhi!', "Hello, it's Rina speaking!"),
    l('you', 'হ্যালো? শুনতে পাচ্ছি না। আবার বলবেন?', 'haelo? shunte pachchhi na. abar bolben?', "Hello? I can't hear you. Could you say it again?"),
    l('rina', 'আপনার সময় আছে? আজ সাহায্য লাগবে।', 'apnar shomoy achhe? aj shahajjo lagbe.', 'Do you have time? I need help today.'),
    l('you', 'হ্যাঁ, আমি আসছি। একটু দেরি হবে।', 'hã, ami ashchhi. ekTu deri hobe.', "Yes, I'm coming. I'll be a little late.") ] },
  { type: 'tip', text: 'Bangladeshis answer the phone with "haelo" (hello) or "assalamu alaikum". Voice notes are also hugely popular.' },
  { type: 'try', prompt: 'Answer the phone and ask who is speaking.', answer: x('হ্যালো, কে বলছেন?', 'haelo, ke bolchhen?', "Hello, who's speaking?"), accept: ['haelo ke bolchhen', 'hyalo ke bolchhen', 'hello ke bolchen', 'hello ke bolchhen', 'halo ke bolchen'] },
  { type: 'try', prompt: 'Say: I’m coming.', answer: x('আমি আসছি', 'ami ashchhi', "I'm coming"), accept: ['ami ashchhi', 'ami ashchi', 'ami aschi', 'ami asachhi'] } ] },

{ day: 26, title: 'Opinions and blessings', goal: 'By the end you can compliment, bless and say who someone looks like.', minutes: 5, cards: [
  { type: 'intro', text: 'The baby has a name. Visiting a new baby has its own warm phrases: compliments, love and a blessing.' },
  { type: 'vocab', items: ids(26, 7) },
  { type: 'culture', title: 'akd and biye', text: 'At a Muslim wedding the akd is the marriage contract: a kaji asks the couple, each says "kobul" (I accept), and the kabinnama is signed. Family blessings and the big biye feast follow; Hindu weddings have their own rites, like seven steps together.', sources: [{ name: 'Wikipedia: Bengali Muslim wedding', url: 'https://en.wikipedia.org/wiki/Bengali_Muslim_wedding' }, { name: 'Banglapedia: Marriage', url: 'https://en.banglapedia.org/index.php/Marriage' }, { name: 'The Daily Star: A Bangladeshi wedding journal', url: 'https://www.thedailystar.net/a-bangladeshi-wedding-journal-49457' }] },
  { type: 'grammar', title: 'Wanting to do: -te chai', text: 'To say you want to DO something, put -te on the verb and add chai: dekhte chai (I want to see).', pattern: 'ami + [verb]-te + chai', examples: [x('আমি বাচ্চাটাকে দেখতে চাই।', 'ami bachchaTake dekhte chai.', 'I want to see the baby.'), x('আমি বাংলা শিখতে চাই।', 'ami Bangla shikhte chai.', 'I want to learn Bangla.'), x('আমি মেলায় যেতে চাই।', 'ami melay jete chai.', 'I want to go to the fair.')] },
  { type: 'compare', title: 'Kind words', rows: [
    { a: x('খুব সুন্দর', 'khub shundor', 'very beautiful'), b: x('আপনার মতো', 'apnar moto', 'like you'), note: 'moto = like (similar to).' },
    { a: x('দোয়া করি', 'doya kori', 'I pray for you'), b: x('অনেক ভালোবাসা', 'onek bhalobasha', 'lots of love'), note: 'Blessings are common and heartfelt.' } ] },
  { type: 'dialogue', title: 'The baby’s name', lines: [
    l('khala', 'বাচ্চার নাম ঠিক করেছি!', 'bachchar nam Thik korechhi!', "We've decided the baby's name!"),
    l('you', 'নাম কী রাখলেন?', 'nam ki rakhlen?', 'What name did you give?'),
    l('khala', 'আরিফ।', 'Arif.', 'Arif.'),
    l('you', 'খুব সুন্দর নাম! আমি বাচ্চাটাকে দেখতে চাই।', 'khub shundor nam! ami bachchaTake dekhte chai.', 'A very beautiful name! I want to see the baby.'),
    l('you', 'সে দেখতে আপনার মতো! দোয়া করি।', 'she dekhte apnar moto! doya kori.', 'He looks like you! Blessings to him.') ] },
  { type: 'tip', text: 'Saying a baby "looks like" a relative is a big compliment. "doya kori" is used by Muslims; "ashirbad" is the Hindu word for blessing.' },
  { type: 'try', prompt: 'Say: I want to see the baby.', answer: x('আমি বাচ্চাটাকে দেখতে চাই', 'ami bachchaTake dekhte chai', 'I want to see the baby'), accept: ['ami bachchatake dekhte chai', 'ami bachchake dekhte chai', 'ami bacchatake dekhte chai', 'ami baby ke dekhte chai'] },
  { type: 'try', prompt: 'Compliment the name.', answer: x('খুব সুন্দর নাম', 'khub shundor nam', 'A very beautiful name'), accept: ['khub shundor nam', 'khub sundor nam', 'khub shundor naam'] } ] },

{ day: 27, title: 'Why? Giving your opinion', goal: 'By the end you can ask why, give an opinion and agree to a plan.', minutes: 5, cards: [
  { type: 'intro', text: 'Shafiq wants to go into business with you. Time to ask "why", give your opinion and agree.' },
  { type: 'vocab', items: ids(27, 7) },
  { type: 'culture', title: 'Sharing at Eid ul-Adha', text: 'At Eid ul-Adha many Muslim families sacrifice a goat or a cow, and up to seven people can share one cow. Traditionally a third of the meat is kept, a third goes to relatives and a third to the poor.', sources: [{ name: 'Banglapedia: Eid-ul Azha', url: 'https://en.banglapedia.org/index.php/Eid-ul_Azha' }] },
  { type: 'grammar', title: 'Opinion + reason', text: 'Start with "amar mone hoy" (I think), give a reason with "karon" (because).', pattern: 'amar mone hoy [opinion], karon [reason]', examples: [x('আমার মনে হয় এটা ভালো বুদ্ধি।', 'amar mone hoy eTa bhalo buddhi.', "I think it's a good idea."), x('কেন?', 'keno?', 'Why?'), x('কারণ একসাথে কাজ সহজ।', 'karon ekshathe kaj shohoj.', 'Because working together is easier.')] },
  { type: 'compare', title: 'Agreeing', rows: [
    { a: x('আমি রাজি', 'ami raji', 'I agree'), b: x('ঠিক আছে', 'Thik achhe', 'all right'), note: '' },
    { a: x('আপনি কী বলেন?', 'apni ki bolen?', 'what do you say?'), b: x('অর্ধেক অর্ধেক', 'ordhek ordhek', 'half and half'), note: '' } ] },
  { type: 'dialogue', title: 'Partners', lines: [
    l('shafiq', 'চলেন, মেলায় একসাথে দোকান দিই!', 'cholen, melay ekshathe dokan dii!', "Let's run a stall together at the fair!"),
    l('you', 'কেন?', 'keno?', 'Why?'),
    l('shafiq', 'কারণ একসাথে কাজ সহজ। লাভ অর্ধেক অর্ধেক। আপনি কী বলেন?', 'karon ekshathe kaj shohoj. labh ordhek ordhek. apni ki bolen?', 'Because working together is easier. Profit half and half. What do you say?'),
    l('you', 'আমার মনে হয় এটা ভালো বুদ্ধি। আমি রাজি!', 'amar mone hoy eTa bhalo buddhi. ami raji!', "I think it's a good idea. I agree!") ] },
  { type: 'tip', text: '"cholen" is the casual spoken form of "cholun" (let\'s go). You will hear both in Dhaka.' },
  { type: 'try', prompt: 'Say: I think it’s a good idea.', answer: x('আমার মনে হয় এটা ভালো বুদ্ধি', 'amar mone hoy eTa bhalo buddhi', "I think it's a good idea"), accept: ['amar mone hoy eta bhalo buddhi', 'amar mone hoy eTa bhalo buddhi', 'amar mone hoy bhalo buddhi', 'amar mone hoy eta valo buddhi'] },
  { type: 'try', prompt: 'Agree to the deal.', answer: x('আমি রাজি', 'ami raji', 'I agree'), accept: ['ami raji', 'ami rajI', 'thik achhe ami raji', 'ami razi'] } ] },

{ day: 28, title: 'Telling your own story', goal: 'By the end you can tell a short story about your month.', minutes: 6, cards: [
  { type: 'intro', text: 'One month in. Today you put the past tenses together to tell Didi your own story.' },
  { type: 'vocab', items: ids(28, 6) },
  { type: 'culture', title: 'bou-bhat', text: 'After the wedding, the groom\'s family hosts the bou-bhat (literally "bride-rice"), a reception that introduces the new bride to their relatives and friends. In the older custom, guests ate food the bride had prepared.', sources: [{ name: 'The Daily Star: A Bangladeshi wedding journal', url: 'https://www.thedailystar.net/a-bangladeshi-wedding-journal-49457' }, { name: 'Wikipedia: Bengali Muslim wedding', url: 'https://en.wikipedia.org/wiki/Bengali_Muslim_wedding' }, { name: 'Banglapedia: Marriage', url: 'https://en.banglapedia.org/index.php/Marriage' }] },
  { type: 'grammar', title: 'Can do: -te pari', text: 'To say you CAN do something, put -te on the verb and add pari (I can) / paren (you can).', pattern: 'ami + [verb]-te + pari', examples: [x('আমি বাংলায় কথা বলতে পারি।', 'ami Banglay kotha bolte pari.', 'I can speak in Bangla.'), x('আমি চা বানাতে পারি।', 'ami cha banate pari.', 'I can make tea.'), x('আপনি বুঝতে পারেন?', 'apni bujhte paren?', 'Can you understand?')] },
  { type: 'grammar', title: 'A story in three steps', text: 'First (prothome), then (tarpor), now (ekhon). Use -lam for the story and -te pari for now.', pattern: 'prothome ... · tarpor ... · ekhon ...', examples: [x('প্রথমে আমি কিছু জানতাম না।', 'prothome ami kichhu jantam na.', "At first I didn't know anything."), x('তারপর আমি অনেক মানুষের সাথে দেখা করলাম।', 'tarpor ami onek manusher shathe dekha korlam.', 'Then I met lots of people.'), x('এখন আমি বাংলায় কথা বলতে পারি।', 'ekhon ami Banglay kotha bolte pari.', 'Now I can speak in Bangla.')] },
  { type: 'dialogue', title: 'One month later', lines: [
    l('didi', 'এক মাস হয়ে গেল! কেমন লাগলো?', 'aek mash hoye gelo! kemon laglo?', 'A whole month has gone by! How was it?'),
    l('you', 'খুব ভালো! প্রথম দিন আমি শুধু "আসসালামু আলাইকুম" জানতাম।', 'khub bhalo! prothom din ami shudhu "assalamu alaikum" jantam.', 'Very good! On the first day I only knew "assalamu alaikum".'),
    l('you', 'এখন আমি বাংলায় কথা বলতে পারি। আমি অনেক শিখেছি।', 'ekhon ami Banglay kotha bolte pari. ami onek shikhechhi.', "Now I can speak in Bangla. I've learned a lot."),
    l('didi', 'সত্যি! খুব ভালো।', 'shotti! khub bhalo.', 'Truly! Very good.') ] },
  { type: 'tip', text: 'Messy is fine. Native speakers care far more that you try than that your endings are perfect.' },
  { type: 'try', prompt: 'Say: I can speak in Bangla.', answer: x('আমি বাংলায় কথা বলতে পারি', 'ami Banglay kotha bolte pari', 'I can speak in Bangla'), accept: ['ami banglay kotha bolte pari', 'ami banglai kotha bolte pari', 'ami bangla bolte pari', 'ami banglay kotha bolte pari ekhon'] },
  { type: 'try', prompt: 'Say: I’ve learned a lot.', answer: x('আমি অনেক শিখেছি', 'ami onek shikhechhi', "I've learned a lot"), accept: ['ami onek shikhechhi', 'ami onek shikhechi', 'ami onek sikhechi', 'onek shikhechhi'] } ] },

{ day: 29, title: 'Getting ready and recognising "tui"', goal: 'By the end you can plan tomorrow morning and wish people a happy New Year.', minutes: 5, cards: [
  { type: 'intro', text: 'Festival eve. You will also meet "tui", the very close "you" that friends and family use. You only need to recognise it.' },
  { type: 'vocab', items: ids(29, 7) },
  { type: 'culture', title: 'The New Year parade', text: 'On New Year\'s morning, Dhaka University\'s Faculty of Fine Art leads a parade of giant masks and floats, made over about a month. UNESCO listed it in 2016 as Mangal Shobhajatra; since 2025 it is called Ananda Shobhajatra.', sources: [{ name: 'UNESCO: Mangal Shobhajatra on Pahela Baishakh (2016)', url: 'https://ich.unesco.org/en/RL/mangal-shobhajatra-on-pahela-baishakh-01091' }, { name: 'The Daily Star: Mangal Shobhajatra renamed, a return to roots', url: 'https://www.thedailystar.net/life-living/news/mangal-shobhajatra-renamed-return-roots-3869551' }] },
  { type: 'compare', title: 'Three yous', rows: [
    { a: x('আপনি কী করবেন?', 'apni ki korben?', 'what will you do? (polite)'), b: x('তুমি কী করবে?', 'tumi ki korbe?', 'what will you do? (friendly)'), note: '' },
    { a: x('তুই কী করবি?', 'tui ki korbi?', 'what will you do? (very close)'), b: x('তুই কোথায়?', 'tui kothay?', 'where are you? (very close)'), note: 'tui: only between close friends, siblings, with kids. Never use it with strangers.' } ] },
  { type: 'grammar', title: 'Time + -e', text: 'Add -e to a time word to say "in / at": shokal → shokale (in the morning), bhor → bhore (at dawn), kal shokale (tomorrow morning).', pattern: '[time]-e', examples: [x('কাল সকালে', 'kal shokale', 'tomorrow morning'), x('আমরা ভোরে উঠবো।', 'amra bhore uThbo.', "We'll get up at dawn."), x('রাতে ঘুমাতে যাই।', 'rate ghumate jai.', 'At night I go to sleep.')] },
  { type: 'dialogue', title: 'Festival eve', lines: [
    l('dadu', 'কাল মেলা! সব তৈরি?', 'kal mela! shob toiri?', 'The fair is tomorrow! Is everything ready?'),
    l('you', 'সব তৈরি, দাদু। আমরা ভোরে উঠবো।', 'shob toiri, dadu. amra bhore uThbo.', "Everything's ready, Dadu. We'll get up at dawn."),
    l('dadu', 'লাল আর সাদা পরবে!', 'lal ar shada porbe!', 'Wear red and white!'),
    l('you', 'অবশ্যই! শুভ নববর্ষ, দাদু! এখন ঘুমাতে যাই। আল্লাহ হাফেজ।', 'oboshshoi! shubho noboborsho, dadu! ekhon ghumate jai. Allah hafez.', "Of course! Happy New Year, Dadu! I'm off to sleep now. Goodbye.") ] },
  { type: 'tip', text: '"shubho noboborsho" is the New Year greeting everyone uses on Pohela Boishakh.' },
  { type: 'try', prompt: 'Wish someone a happy New Year.', answer: x('শুভ নববর্ষ', 'shubho noboborsho', 'Happy New Year'), accept: ['shubho noboborsho', 'shubho noboborsho dadu', 'subho noboborsho', 'shubho nobo borsho'] },
  { type: 'try', prompt: 'Say: Everything’s ready.', answer: x('সব তৈরি', 'shob toiri', "Everything's ready"), accept: ['shob toiri', 'sob toiri', 'shob ready', 'shob toiri achhe'] } ] },

{ day: 30, title: 'Review: your 5-minute conversation', goal: 'By the end you are ready to chat for five minutes at the New Year fair.', minutes: 6, cards: [
  { type: 'intro', text: 'Final boss: a free 5-minute conversation, no hints. Here are the building blocks from all four weeks.' },
  { type: 'compare', title: 'Tenses at a glance', rows: [
    { a: x('আমি করি', 'ami kori', 'I do'), b: x('আমি করছি', 'ami korchhi', "I'm doing"), note: 'present / right now' },
    { a: x('আমি করেছি', 'ami korechhi', 'I have done'), b: x('আমি করলাম', 'ami korlam', 'I did'), note: 'two pasts' },
    { a: x('আমি করবো', 'ami korbo', 'I will do'), b: x('আমি করতে পারি', 'ami korte pari', 'I can do'), note: 'future / can' } ] },
  { type: 'grammar', title: 'Topics to talk about', text: 'Be ready for these five. One or two sentences each is plenty.', pattern: 'you · family · likes · yesterday · tomorrow', examples: [x('আমার নাম মোমো। আমি আমেরিকা থেকে এসেছি।', 'amar nam Momo. ami Amerika theke eshechhi.', "I'm Momo. I'm from America."), x('আমার এক ভাই আছে।', 'amar aek bhai achhe.', 'I have a brother.'), x('আমার চা খুব ভালো লাগে।', 'amar cha khub bhalo lage.', 'I really like tea.'), x('গতকাল আমি দোকান সাজালাম।', 'gotokal ami dokan shajalam.', 'Yesterday I decorated the stall.'), x('কাল আমি বিশ্রাম নেবো।', 'kal ami bishram nebo.', "Tomorrow I'll rest.")] },
  { type: 'culture', title: 'Next step: the script', text: 'Bangla script grew from the ancient Brahmi script and has 11 vowels and 39 consonants. After day 30, the Script section in Learn More is your next adventure.', sources: [{ name: 'Banglapedia: Bangla Script', url: 'https://en.banglapedia.org/index.php/Bangla_Script' }] },
  { type: 'dialogue', title: 'Preview: the New Year fair', lines: [
    l('didi', 'শুভ নববর্ষ! আজ আপনার দোকানে অনেক ভিড়!', 'shubho noboborsho! aj apnar dokane onek bhiR!', 'Happy New Year! Your stall is so busy today!'),
    l('you', 'শুভ নববর্ষ! হ্যাঁ, আলহামদুলিল্লাহ। গতকাল আমরা দোকান সাজালাম।', 'shubho noboborsho! hã, alhamdulillah. gotokal amra dokan shajalam.', 'Happy New Year! Yes, thank God. Yesterday we decorated the stall.'),
    l('didi', 'এক মাসে কী শিখলেন?', 'aek mashe ki shikhlen?', 'What did you learn in a month?'),
    l('you', 'অনেক কিছু! এখন আমি বাংলায় কথা বলতে পারি।', 'onek kichhu! ekhon ami Banglay kotha bolte pari.', 'A lot! Now I can speak in Bangla.') ] },
  { type: 'tip', text: 'Your survival net still works: "abar bolben?", "aste bolun", "ami bujhini". Using them is not failing; it is how real conversations go.' },
  { type: 'try', prompt: 'Say what you did yesterday: Yesterday I went to the market.', answer: x('গতকাল আমি বাজারে গেলাম', 'gotokal ami bajare gelam', 'Yesterday I went to the market'), accept: ['gotokal ami bajare gelam', 'gotokal ami bazare gelam', 'kal ami bajare gelam', 'gotokal ami bajare giyechhilam'] },
  { type: 'try', prompt: 'Say what you will do tomorrow: Tomorrow I will rest.', answer: x('কাল আমি বিশ্রাম নেবো', 'kal ami bishram nebo', "Tomorrow I'll rest"), accept: ['kal ami bishram nebo', 'kal ami bisram nebo', 'agamikal ami bishram nebo', 'kal ami bishram nibo'] } ] }
];
})();
