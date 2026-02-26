import { Gift, QuizQuestion } from '../../shared/types';

// ---- Gift Catalog ----
export const GIFTS: Gift[] = [
  { id: 'cheer-stick', name: '加油棒', icon: '🎪', price: 50, teamBonus: 50, isTeamGift: true },
  { id: 'flag', name: '助威旗', icon: '🚩', price: 200, teamBonus: 200, isTeamGift: true },
  { id: 'trophy', name: '冠军奖杯', icon: '🏆', price: 1000, teamBonus: 1200, isTeamGift: true },
  { id: 'firework', name: '烟花', icon: '🎆', price: 500, teamBonus: 500, isTeamGift: true },
  { id: 'heart', name: '爱心', icon: '❤️', price: 10, teamBonus: 10, isTeamGift: true },
  { id: 'star', name: '星星', icon: '⭐', price: 30, teamBonus: 30, isTeamGift: true },
  { id: 'rose', name: '玫瑰', icon: '🌹', price: 100, isTeamGift: false },
  { id: 'ring', name: '戒指', icon: '💍', price: 2000, isTeamGift: false },
  { id: 'rocket', name: '火箭', icon: '🚀', price: 1500, teamBonus: 1800, isTeamGift: true },
  { id: 'crown', name: '皇冠', icon: '👑', price: 3000, teamBonus: 3600, isTeamGift: true },
  { id: 'beer', name: '啤酒', icon: '🍺', price: 20, isTeamGift: false },
  { id: 'cake', name: '蛋糕', icon: '🎂', price: 80, isTeamGift: false },
];

// ---- Quiz Question Bank ----
export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1', topic: '🏔️ 冬奥知识',
    text: '2022年北京冬奥会，中国代表团共获得多少枚金牌？',
    options: ['8枚', '9枚', '10枚', '11枚'], correctIndex: 1, timeLimit: 15,
  },
  {
    id: 'q2', topic: '⚽ 足球知识',
    text: '世界杯历史上哪支球队获得冠军次数最多？',
    options: ['德国', '阿根廷', '巴西', '意大利'], correctIndex: 2, timeLimit: 15,
  },
  {
    id: 'q3', topic: '🌍 地理知识',
    text: '世界上面积最大的国家是？',
    options: ['中国', '美国', '加拿大', '俄罗斯'], correctIndex: 3, timeLimit: 15,
  },
  {
    id: 'q4', topic: '🎬 娱乐知识',
    text: '电影《泰坦尼克号》的导演是谁？',
    options: ['史蒂芬·斯皮尔伯格', '詹姆斯·卡梅隆', '克里斯托弗·诺兰', '马丁·斯科塞斯'], correctIndex: 1, timeLimit: 15,
  },
  {
    id: 'q5', topic: '🔬 科学知识',
    text: '光在真空中的传播速度约为每秒多少公里？',
    options: ['20万', '25万', '30万', '35万'], correctIndex: 2, timeLimit: 15,
  },
  {
    id: 'q6', topic: '📚 文学知识',
    text: '《红楼梦》的作者是谁？',
    options: ['施耐庵', '曹雪芹', '罗贯中', '吴承恩'], correctIndex: 1, timeLimit: 15,
  },
  {
    id: 'q7', topic: '🎵 音乐知识',
    text: 'BTS（防弹少年团）来自哪个国家？',
    options: ['日本', '中国', '韩国', '泰国'], correctIndex: 2, timeLimit: 15,
  },
  {
    id: 'q8', topic: '🏔️ 冬奥知识',
    text: '冬奥会每隔几年举办一次？',
    options: ['2年', '3年', '4年', '5年'], correctIndex: 2, timeLimit: 15,
  },
  {
    id: 'q9', topic: '⚽ 足球知识',
    text: '梅西在2022年世界杯决赛中的对手是哪支队伍？',
    options: ['德国', '巴西', '克罗地亚', '法国'], correctIndex: 3, timeLimit: 15,
  },
  {
    id: 'q10', topic: '🌍 地理知识',
    text: '世界上人口最多的城市是？',
    options: ['北京', '东京', '上海', '孟买'], correctIndex: 1, timeLimit: 15,
  },
  {
    id: 'q11', topic: '🏛️ 历史知识',
    text: '中国第一个统一的封建王朝是？',
    options: ['汉朝', '秦朝', '唐朝', '周朝'], correctIndex: 1, timeLimit: 15,
  },
  {
    id: 'q12', topic: '💻 科技知识',
    text: 'iPhone第一代发布于哪一年？',
    options: ['2005年', '2006年', '2007年', '2008年'], correctIndex: 2, timeLimit: 15,
  },
  {
    id: 'q13', topic: '🎬 娱乐知识',
    text: '漫威电影宇宙中钢铁侠的扮演者是？',
    options: ['克里斯·埃文斯', '小罗伯特·唐尼', '克里斯·海姆斯沃斯', '汤姆·荷兰德'], correctIndex: 1, timeLimit: 15,
  },
  {
    id: 'q14', topic: '🔬 科学知识',
    text: '水的化学式是什么？',
    options: ['CO2', 'H2O', 'O2', 'NaCl'], correctIndex: 1, timeLimit: 15,
  },
  {
    id: 'q15', topic: '📚 文学知识',
    text: '《哈利·波特》系列共有几部？',
    options: ['5部', '6部', '7部', '8部'], correctIndex: 2, timeLimit: 15,
  },
  {
    id: 'q16', topic: '🎵 音乐知识',
    text: '贝多芬的《命运交响曲》是他的第几交响曲？',
    options: ['第三', '第五', '第七', '第九'], correctIndex: 1, timeLimit: 15,
  },
  {
    id: 'q17', topic: '⚽ 足球知识',
    text: 'C罗（克里斯蒂亚诺·罗纳尔多）来自哪个国家？',
    options: ['西班牙', '巴西', '葡萄牙', '阿根廷'], correctIndex: 2, timeLimit: 15,
  },
  {
    id: 'q18', topic: '🌍 地理知识',
    text: '世界上最长的河流是？',
    options: ['长江', '亚马逊河', '密西西比河', '尼罗河'], correctIndex: 3, timeLimit: 15,
  },
  {
    id: 'q19', topic: '💻 科技知识',
    text: 'ChatGPT的开发公司是？',
    options: ['Google', 'Meta', 'OpenAI', 'Microsoft'], correctIndex: 2, timeLimit: 15,
  },
  {
    id: 'q20', topic: '🏛️ 历史知识',
    text: '第二次世界大战结束于哪一年？',
    options: ['1943年', '1944年', '1945年', '1946年'], correctIndex: 2, timeLimit: 15,
  },
];

// ---- Hot Topic Templates ----
export const HOT_TOPICS = [
  { topic: '世界杯 C罗 vs 梅西', optionRed: 'C罗是球王', optionBlue: '梅西是球王' },
  { topic: '全职带娃 vs 出去工作', optionRed: '全职带娃更累', optionBlue: '出去工作更累' },
  { topic: '猫派 vs 狗派', optionRed: '猫是最佳宠物', optionBlue: '狗是最佳宠物' },
  { topic: '早起 vs 熬夜', optionRed: '早起效率高', optionBlue: '熬夜灵感多' },
  { topic: '外卖 vs 做饭', optionRed: '外卖更方便', optionBlue: '自己做饭更好' },
  { topic: '城市生活 vs 乡村生活', optionRed: '城市更精彩', optionBlue: '乡村更舒适' },
  { topic: '学英语 vs 学中文', optionRed: '英语更有用', optionBlue: '中文更有魅力' },
  { topic: '夏天 vs 冬天', optionRed: '夏天最棒', optionBlue: '冬天最美' },
];

// ---- Mock Users ----
export const MOCK_AVATARS = ['😀', '😎', '🥳', '🤩', '😻', '🦊', '🐼', '🦁', '🐯', '🐶', '🐱', '🐰'];
export const MOCK_NAMES = [
  'Alice', 'Bob', 'Charlie', 'Diana', 'Echo', 'Frank',
  'Grace', 'Henry', 'Ivy', 'Jack', 'Kate', 'Leo',
];
