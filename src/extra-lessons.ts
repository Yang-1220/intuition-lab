export type LabCell={name:string;type:string;value:string;address:number;active?:boolean;arrow?:string}
export type LabStep={title:string;code:string;focus:string;result:string;explain:string;next:string;cells:LabCell[];index?:number;read?:boolean;whole?:boolean;onePast?:boolean}
export function linearLesson(index:number):LabStep[]{
 if(!Number.isInteger(index)||index<0||index>3)throw new RangeError('Invalid array index')
 const addr=1000+4*index,value=[10,20,30,40][index]
 return [
 {title:'数组是一排连续的格子',code:'int a[4] = {10,20,30,40};',focus:'a[4]',result:'4 个整数，占 16 字节',explain:'假设一个 int 占 4 字节。每个格子都有自己的地址，相邻格子相差 4。',next:'观察数组名 a',cells:[],whole:true},
 {title:'数组名通常变成首元素指针',code:'a',focus:'a',result:'通常转换为 &a[0]，即 1000',explain:'数组本身并不是指针变量。这里的数组表达式转换为 int*，从第 0 格开始。',next:'移动指针',cells:[],index:0},
 {title:'加法移动的是元素位置',code:'a+'+index,focus:'+'+index,result:'地址 '+addr,explain:'int* 加 '+index+'，实际移动 '+index*4+' 字节。点击任意格子试试，代码与地址会同步变化。',next:'打星号取值',cells:[],index},
 {title:'打星号，从地址进入格子',code:'*(a+'+index+')',focus:'*',result:'读取值 '+value,explain:'解引用得到选中的整数对象，读取其值。它与 a['+index+'] 等价。',next:'比较数组和指针',cells:[],index,read:true},
 {title:'同一个地址，不一定是同一种类型',code:'sizeof(a)',focus:'sizeof',result:'sizeof(a) = 16 字节',explain:'sizeof 的操作数是数组时不退化。a 在普通表达式中通常转成 int*，而 &a 是 int (*)[4]，加 1 跨过整个数组（到尾后位置）。',next:'进入二级指针',cells:[],whole:true}
 ]
}
export function doubleLesson():LabStep[]{
 const a=(value:string,active=false):LabCell=>({name:'a',type:'int',value,address:1000,active})
 const p=(active=false,arrow='指向'):LabCell=>({name:'p',type:'int*',value:'1000',address:2000,active,arrow})
 const q=(active=false,arrow='指向'):LabCell=>({name:'q',type:'int**',value:'2000',address:3000,active,arrow})
 return [
 {title:'一级指针存放整数的地址',code:'int *p = &a;',focus:'&a',result:'p 存的是 1000',explain:'已知 int a = 5。p 指向 a，但 p 本身也是一个变量，有自己的地址 2000。',next:'取得 p 的地址',cells:[p(true),a('5')]},
 {title:'指针变量也可以被取地址',code:'&p',focus:'&',result:'&p 得到 2000，类型为 int**',explain:'这里取得的是 p 自身的位置，而不是 p 里面存储的 1000。',next:'创建二级指针',cells:[p(true),a('5')]},
 {title:'二级指针指向指针变量',code:'int **q = &p;',focus:'&p',result:'q 存的是 2000',explain:'q 指向 p，p 再指向 a。三个变量各自拥有自己的地址。',next:'第一次解引用',cells:[q(true),p(),a('5')]},
 {title:'第一次 *：找到一级指针 p',code:'*q',focus:'*',result:'*q 读取为 1000，类型为 int*',explain:'沿着 q 中的 2000 找到 p。现在取得的是 p 所存储的地址，而不是整数 5。',next:'第二次解引用',cells:[q(false,'读取'),p(true),a('5')]},
 {title:'第二次 *：找到整数 a',code:'**q',focus:'**',result:'**q 读取为 5',explain:'继续沿 p 中的 1000 找到 a。每次解引用只进入下一层；二级指针并不等于二维数组。',next:'间接修改数据',cells:[q(false,'访问'),p(false,'读取'),a('5',true)]},
 {title:'两次解引用也能修改目标',code:'**q = 9;',focus:'9',result:'a 变为 9，p 和 q 的内容不变',explain:'沿 q → p → a 找到整数对象并修改。没有改变任何指针的指向。',next:'返回全部关卡',cells:[q(false,'访问'),p(false,'写入'),a('9',true)]}
 ]
}
