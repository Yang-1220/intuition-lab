import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import ts from 'typescript'

const src = await readFile(new URL('../src/pointer-model.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(src, {compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText
const {buildSteps, comparison, questions} = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'))
let cases = 0, assessmentItems = 0
for(let row=0; row<3; row++) {
 const c = comparison(row)
 assert.equal(c.rowNext-c.address,16)
 assert.equal(c.elementNext-c.address,4)
 assert.equal(c.rowOnePast,row===2)
 for(let col=0;col<4;col++){
  const steps=buildSteps(row,col),base=1000+row*16,addr=base+col*4,value=row*4+col+1
  assert.deepEqual(steps.map(s=>s.addr),['1000',String(base),String(base),String(addr),String(value)])
  assert.deepEqual(steps.map(s=>s.stride),['16 B','16 B','4 B','4 B','—'])
  assert.deepEqual(steps.map(s=>[s.row,s.col]),[[0,0],[row,0],[row,0],[row,col],[row,col]])
  assert.equal(steps[4].expr,'*(*(b+'+row+')+'+col+')')
  assert.equal(steps[1].angle,0)
  assert.equal(steps[2].angle,Math.PI/2)
  const q=questions(row,col)
  assert.equal(q.length,4)
  assert.deepEqual(q.map(x=>x.options[x.answer]),[c.rowNext+' / '+c.elementNext,'转换为该行首元素的指针',steps[4].expr,'16 字节'])
  for(const item of q){assert.equal(new Set(item.options).size,item.options.length);assert.ok(item.explanation.length>0);assert.ok(item.answer>=0&&item.answer<item.options.length);assessmentItems++}
  cases++
 }
}
for(const pair of [[-1,0],[3,0],[0,-1],[0,4],[1.5,0],[0,NaN]])assert.throws(()=>buildSteps(...pair),RangeError)
assert.throws(()=>comparison(3),RangeError)
console.log('Pointer model verified: '+cases+' row/column cases, '+assessmentItems+' assessment items, address invariants and invalid coordinates.')

const extraSrc=await readFile(new URL('../src/extra-lessons.ts',import.meta.url),'utf8')
const extraJs=ts.transpileModule(extraSrc,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText
const {linearLesson,doubleLesson}=await import('data:text/javascript;base64,'+Buffer.from(extraJs).toString('base64'))
for(let i=0;i<4;i++){
 const steps=linearLesson(i)
 assert.equal(steps.length,5)
 assert.equal(steps[2].index,i)
 assert.equal(steps[2].result,'地址 '+(1000+4*i))
 assert.equal(steps[3].result,'读取值 '+(10*(i+1)))
 assert.ok(steps[3].read)
 assert.ok(steps.every(s=>s.code.includes(s.focus)))
}
for(const i of [-1,4,1.5,NaN])assert.throws(()=>linearLesson(i),RangeError)
const double=doubleLesson()
assert.equal(double.length,6)
assert.ok(double.every(s=>s.code.includes(s.focus)))
assert.deepEqual(double[3].cells.map(c=>c.value),['2000','1000','5'])
assert.deepEqual(double[5].cells.map(c=>c.value),['2000','1000','9'])
assert.equal(double[3].cells.find(c=>c.active).name,'p')
assert.equal(double[4].cells.find(c=>c.active).name,'a')
console.log('Additional lessons verified: 4 valid array indices, 4 invalid indices, 6 double-pointer steps.')

const electronicsSrc=await readFile(new URL('../src/electronics-quiz.ts',import.meta.url),'utf8')
const electronicsJs=ts.transpileModule(electronicsSrc,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText
const {electronicsQuestions,electronicsResult}=await import('data:text/javascript;base64,'+Buffer.from(electronicsJs).toString('base64'))
assert.equal(electronicsQuestions.length,6)
assert.deepEqual(electronicsQuestions.map(q=>q.options[q.answer]),['变成 10mA','63%','不会，通常涨得比两倍还多','电压不变，容量约翻倍','+3 dB','二极管'])
for(const q of electronicsQuestions){
 assert.equal(q.options.length,3)
 assert.equal(new Set(q.options).size,3)
 assert.ok(q.tag.length>0&&q.text.length>0&&q.explain.length>0&&q.sketch.includes('<svg'))
}
for(let score=0;score<=6;score++){
 const result=electronicsResult(score)
 assert.ok(result.title.length>0&&result.comment.length>0)
}
for(const score of [-1,7,1.5,NaN])assert.throws(()=>electronicsResult(score),RangeError)
console.log('Electronics quiz verified: 6 questions, unique options, answers, explanations, sketches and result bands.')
