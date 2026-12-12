export type ElectronicsQuestion = {
  tag: string
  text: string
  options: string[]
  answer: number
  explain: string
  sketch: string
}

export const electronicsQuestions: ElectronicsQuestion[] = [
  {
    tag: '并联',
    text: '5V 接在 1kΩ 电阻两端。再并联一个同样的 1kΩ，总电流会怎样？',
    options: ['变成 2.5mA', '还是 5mA', '变成 10mA'],
    answer: 2,
    explain: '每条支路仍是 5mA，两条相加就是 10mA；并联先想“多了一条路”。',
    sketch:
      '<svg viewBox="0 0 340 112" role="img" aria-label="5伏电源并联两个1千欧电阻">' +
      '<path class="eq-wire" d="M60 26 H290 M60 86 H290 M60 26 V44 M60 68 V86"/>' +
      '<path class="eq-accent" d="M52 48 H68 M56 56 H64 M52 64 H68"/>' +
      '<text x="18" y="60" class="eq-strong">5V</text>' +
      '<path class="eq-accent" d="M150 26 l-9 10 l18 10 l-18 10 l18 10 l-9 10"/>' +
      '<path class="eq-accent" d="M240 26 l-9 10 l18 10 l-18 10 l18 10 l-9 10"/>' +
      '<text x="166" y="60">1kΩ</text><text x="256" y="60">1kΩ</text>' +
      '<circle class="eq-node" cx="150" cy="26" r="4"/><circle class="eq-node" cx="240" cy="26" r="4"/>' +
      '<circle class="eq-node" cx="150" cy="86" r="4"/><circle class="eq-node" cx="240" cy="86" r="4"/>' +
      '</svg>',
  },
  {
    tag: '时间常数',
    text: '电容通过电阻充电，经过 1 个时间常数 τ 后，电容电压大约达到电源电压的多少？',
    options: ['63%', '37%', '99%'],
    answer: 0,
    explain: '充电曲线先快后慢，1τ 约到 63%，剩下的 37% 还没充上。',
    sketch:
      '<svg viewBox="0 0 340 112" role="img" aria-label="电容充电曲线在一个时间常数处的位置">' +
      '<path class="eq-wire" d="M46 14 V92 H316"/>' +
      '<path class="eq-dash" d="M46 24 H316"/>' +
      '<text x="258" y="18">电源电压</text>' +
      '<path class="eq-accent" d="M46 92 C96 34, 150 26, 316 25"/>' +
      '<path class="eq-dash" d="M132 92 V44"/>' +
      '<circle class="eq-node" cx="132" cy="44" r="4.5"/>' +
      '<text x="124" y="108" class="eq-strong">1τ</text>' +
      '<text x="140" y="40">?</text>' +
      '</svg>',
  },
  {
    tag: 'LED',
    text: 'LED 串一个电阻接在电源上。电源电压翻倍、电阻不变，电流会精确翻倍吗？',
    options: ['不会，电流几乎不变', '会，欧姆定律说了算', '不会，通常涨得比两倍还多'],
    answer: 2,
    explain: 'LED 有近似固定的正向压降，真正落在电阻上的电压涨幅超过两倍，所以电流也涨得更多（前提是还没烧坏）。',
    sketch:
      '<svg viewBox="0 0 340 112" role="img" aria-label="电源电压翻倍时电阻与LED串联">' +
      '<path class="eq-wire" d="M24 56 H86 M206 56 H316"/>' +
      '<path class="eq-accent" d="M86 56 l10 -15 l15 30 l15 -30 l15 30 l10 -15"/>' +
      '<text x="104" y="30">R</text>' +
      '<path class="eq-wire" d="M151 56 H176"/>' +
      '<path class="eq-accent" d="M176 38 L206 56 L176 74 Z M206 38 V74"/>' +
      '<path class="eq-accent" d="M196 30 l10 -12 M206 30 l10 -12"/>' +
      '<text x="222" y="34">LED</text>' +
      '<text x="24" y="30" class="eq-strong">电源 ×2</text>' +
      '<text x="272" y="82">I = ?</text>' +
      '</svg>',
  },
  {
    tag: '电池并联',
    text: '两节完全相同的电池理想地并联，输出电压和容量怎样变？',
    options: ['电压不变，容量约翻倍', '两者都翻倍', '电压翻倍，容量不变'],
    answer: 0,
    explain: '并联是“一起出力”，不是“叠高”；串联才叠电压。',
    sketch:
      '<svg viewBox="0 0 340 112" role="img" aria-label="两节相同电池并联">' +
      '<path class="eq-wire" d="M70 26 H300 M70 86 H300 M70 26 V86"/>' +
      '<path class="eq-accent" d="M140 26 V46 M124 52 H156 M132 60 H148 M140 60 V86"/>' +
      '<path class="eq-accent" d="M240 26 V46 M224 52 H256 M232 60 H248 M240 60 V86"/>' +
      '<text x="160" y="58">+</text><text x="260" y="58">+</text>' +
      '<circle class="eq-node" cx="140" cy="26" r="4"/><circle class="eq-node" cx="240" cy="26" r="4"/>' +
      '<circle class="eq-node" cx="140" cy="86" r="4"/><circle class="eq-node" cx="240" cy="86" r="4"/>' +
      '</svg>',
  },
  {
    tag: '分贝',
    text: '功率翻倍，换算成 dB 大约增加多少？',
    options: ['+3 dB', '+10 dB', '+1 dB'],
    answer: 0,
    explain: '10·log₁₀(2) ≈ 3.01，所以功率翻倍约 +3 dB；+10 dB 是十倍。',
    sketch:
      '<svg viewBox="0 0 340 112" role="img" aria-label="功率从P增加到2P的柱状图">' +
      '<path class="eq-wire" d="M40 94 H316"/>' +
      '<rect class="eq-bar" x="96" y="58" width="52" height="36" rx="4"/>' +
      '<rect class="eq-bar-strong" x="196" y="22" width="52" height="72" rx="4"/>' +
      '<text x="118" y="110">P</text><text x="210" y="110">2P</text>' +
      '<path class="eq-dash" d="M148 58 H196"/>' +
      '<text x="256" y="34" class="eq-strong">+ ? dB</text>' +
      '</svg>',
  },
  {
    tag: '元器件认图',
    text: '电路图里一个三角形顶着一条竖线，这个符号通常是什么？',
    options: ['电容', '电感', '二极管'],
    answer: 2,
    explain: '三角形指向竖线，暗示电流的正向；认图时先看它在“指路”。',
    sketch:
      '<svg viewBox="0 0 340 112" role="img" aria-label="三角形顶着竖线的电路符号">' +
      '<path class="eq-wire" d="M40 56 H128 M212 56 H300"/>' +
      '<path class="eq-accent" d="M128 26 L188 56 L128 86 Z"/>' +
      '<path class="eq-accent" d="M200 26 V86"/>' +
      '<path class="eq-wire" d="M188 56 H200"/>' +
      '<text x="158" y="108">?</text>' +
      '</svg>',
  },
]

const resultTitles = [
  '反向全对（不是）',
  '慢慢醒来',
  '样本收集完毕',
  '校准完成',
  '热身到位',
  '状态在线',
  '直觉满格',
]

const resultComments = [
  '全军覆没，但六条解释全收下了——这波学习量拉满。',
  '今天直觉还在赖床，喝口水，改天再战也不迟。',
  '没关系，错题才是实验室里最有用的样本，今天收获不小。',
  '一半对一半错，不是运气问题，是直觉正在校准中。',
  '很稳，错的那两处正好当今天的小钩子，挂在脑子里慢慢想。',
  '只差一格——脑子明显比咖啡先醒了。',
  '全对！这直觉已经通电了。',
]

export function electronicsResult(score: number) {
  if (!Number.isInteger(score) || score < 0 || score > electronicsQuestions.length) {
    throw new RangeError('Invalid electronics quiz score')
  }
  return { title: resultTitles[score], comment: resultComments[score] }
}
