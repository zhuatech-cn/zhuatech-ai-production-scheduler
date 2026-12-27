
/* 上海如静知华信息科技有限公司 · https://www.zhuatech.cn/ 商业授权或定制开发请微信添加微信号zhuatech或zhuatech2进行咨询。 */
import test from 'node:test'
import assert from 'node:assert/strict'
import {capacity} from '../public/line-capacity.js'
const plan=(items,day='480',work=true)=>capacity({asOf:'2026-12-25',records:items.map(([id,dueDate])=>({id,dueDate}))},
 items.map(([id,,requiredMinutes])=>({id,requiredMinutes})).reverse(),day,work)
test('每条都能满足但同线超量，按编号关联而非数组位置',()=>{
 const [a,b]=plan([['A','2026-12-25','300'],['B','2026-12-25','250'],['C','2026-12-28','50']])
 assert.equal(a.short,'70')
 assert.equal(b.short,'0')
 assert.equal(b.available,'960')
 assert.equal(b.demand,'600')
})
test('截止日与统计日均计入；跨周末和逾期',()=>{
 const items=[['a','2026-12-24','11'],['b','2026-12-27','400']]
 assert.deepEqual(plan(items).map(r=>r.workdays),[0,1])
 assert.equal(plan(items)[0].short,'11')
 assert.equal(plan(items,'480',false)[1].workdays,3)
})
test('微分钟精度与非法日期、空集、重复编号',()=>{
 assert.equal(plan([['A','2026-12-25','480.000001']])[0].short,'0.000001')
 for(const q of ['0','1.1','-1','1441',''])assert.throws(()=>plan([['a','2026-12-25','1']],q))
 assert.throws(()=>plan([['a','2026-02-30','1']]))
 assert.throws(()=>plan([]))
 assert.throws(()=>plan([['A','2026-12-25','1'],['A','2026-12-26','1']]))
})
