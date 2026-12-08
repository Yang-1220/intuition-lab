export function buildSteps(row:number,col:number){
 if(!Number.isInteger(row)||row<0||row>2||!Number.isInteger(col)||col<0||col>3)throw new RangeError('Array coordinates out of bounds')
 const base=1000+16*row,cell=base+4*col,value=4*row+col+1
 const rp='b+'+row, cp='*('+rp+')',ep=cp+'+'+col
 return [
 {expr:'b',row:0,col:0,angle:0,title:'当前在选行',desc:'横笔选整行，+1 就换到下一行。',addr:'1000',stride:'16 B',type:'int (*)[4]',note:'第0行的起始地址是1000。',short:'行选择',caption:'指向第0行 · &b[0]'},
 {expr:rp,row,col:0,angle:0,title:'加 '+row+'：选中第'+row+'行',desc:'仍然在选行，移动单位是一整行。',addr:String(base),stride:'16 B',type:'int (*)[4]',note:'地址：1000 + '+row+' × 16 = '+base+'。',short:'选行',caption:'行指针 +'+row+' · &b['+row+']'},
 {expr:cp,row,col:0,angle:Math.PI/2,title:'打 *：降级进入列',desc:'笔尖不动，横笔立起；进入第'+row+'行，从第0列开始选。',addr:String(base),stride:'4 B',type:'int[4] → int*',note:'地址仍是'+base+'；行数组通常转换为首元素指针。',short:'进入列',caption:'得到 b['+row+'] · 通常转换为 &b['+row+'][0]'},
 {expr:ep,row,col,angle:Math.PI/2,title:'加 '+col+'：选中第'+col+'列',desc:'立笔沿当前行移动'+col+'格，选中数字'+value+'的地址。',addr:String(cell),stride:'4 B',type:'int*',note:'地址：'+base+' + '+col+' × 4 = '+cell+'。',short:'选列',caption:'元素指针 +'+col+' · &b['+row+']['+col+']'},
 {expr:'*('+ep+')',row,col,angle:Math.PI/2,title:'再打 *：进入格子',desc:'访问选中的整数对象，读取时得到'+value+'。',addr:String(value),stride:'—',type:'int',note:'得到数据，不再是指针。',short:'进入格子',caption:'等价于 b['+row+']['+col+'] · 读取值 '+value}
 ]
}
export function comparison(row:number){
 if(!Number.isInteger(row)||row<0||row>2)throw new RangeError('Row out of bounds')
 const address=1000+16*row
 return {address,rowNext:address+16,elementNext:address+4,rowOnePast:row===2}
}
export type Question={prompt:string;options:string[];answer:number;explanation:string}
export function questions(row:number,col:number):Question[]{
 const c=comparison(row), value=row*4+col+1
 return [
 {prompt:'同一个起始地址 '+c.address+'，行指针和该行首元素指针分别 +1，会到哪里？',options:[c.rowNext+' / '+c.elementNext,c.elementNext+' / '+c.rowNext,(c.address+4)+' / '+(c.address+4)],answer:0,explanation:'行指针一步跨过4个int（16字节），元素指针一步跨过1个int（4字节）。'+(c.rowOnePast?'这里行指针 +1 是尾后地址，不能解引用。':'')},
 {prompt:'第一次打 * 得到一行数组后，在通常表达式中会怎样？',options:['读取该行第0列整数的值','转换为该行首元素的指针','得到新的、不相同的起始地址'],answer:1,explanation:'先得到行数组；数组通常转换为首元素指针。起始地址相同，类型和移动单位改变。'},
 {prompt:'读取 b['+row+']['+col+'] 应使用哪个表达式？',options:['*(b+'+row+')+'+col,'b+'+row+'+'+col,'*(*(b+'+row+')+'+col+')'],answer:2,explanation:'先选行，再打 * 进入行、选列，最后再打 * 访问整数，读到 '+value+'。'},
 {prompt:'sizeof(*(b+'+row+')) 等于多少？假设 int 占4字节。',options:['4 字节','指针的字节数','16 字节'],answer:2,explanation:'sizeof 中不发生数组到指针的转换。*(b+'+row+') 是有4个 int 的行数组，所以大小为16字节。'}
 ]
}
