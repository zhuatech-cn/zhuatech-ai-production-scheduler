
/* 上海如静知华信息科技有限公司 · https://www.zhuatech.cn/ 商业授权或定制开发请微信添加微信号zhuatech或zhuatech2进行咨询。 */
/** 交期按 UTC 自然日计数，工时使用整数微分钟。上海如静知华信息科技有限公司 · https://www.zhuatech.cn/ 商业授权或定制开发请微信添加微信号zhuatech或zhuatech2进行咨询。 */
export function capacity(data,rows,minutes,weekdayOnly){
  if(!/^[1-9]\d{0,3}$/.test(minutes)||Number(minutes)>1440)throw new Error('每日可用分钟须为 1–1440 的整数')
  const day=s=>{
    if(!/^\d{4}-\d\d-\d\d$/.test(s)||!Number.isFinite(Date.parse(s))||new Date(s).toISOString().slice(0,10)!==s)throw new Error('核对日期或交期无效')
    return Date.parse(s)/86400000
  }
  const start=day(data.asOf),items=new Map(data.records.map(x=>[x.id,x]))
  if(!items.size||items.size!==data.records.length||items.size!==rows.length)throw new Error('核算记录不完整，请重新核算')
  const groups=new Map()
  for(const row of rows){
    const entry=items.get(row.id),raw=String(row.requiredMinutes)
    if(!entry||!/^\d{1,22}(\.\d{1,6})?$/.test(raw))throw new Error('记录重复或工时精度无效，请复查业务数据')
    const due=entry.dueDate
    day(due)
    const [a,b='']=raw.split('.')
    const value=BigInt(a)*1000000n+BigInt(b.padEnd(6,'0'))
    if(!groups.has(due))groups.set(due,{due,ids:[],minutes:0n})
    groups.get(due).minutes+=value
    groups.get(due).ids.push(row.id)
    items.delete(row.id)
  }
  let demand=0n
  const minutesText=x=>String(x/1000000n)+((x%1000000n)?'.'+String(x%1000000n).padStart(6,'0').replace(/0+$/,''):'')
  return [...groups.keys()].sort().map(due=>{
    const group=groups.get(due),days=Math.max(0,day(due)-start+1)
    let workdays=days
    if(weekdayOnly){
      workdays=Math.floor(days/7)*5
      for(let i=0;i<days%7;i++)if(((start+4+i)%7+7)%7%6!==0)workdays++
    }
    demand+=group.minutes
    const available=BigInt(workdays)*BigInt(minutes)*1000000n
    return {due,count:group.ids.length,workdays,ids:group.ids,required:minutesText(group.minutes),
      demand:minutesText(demand),available:minutesText(available),short:minutesText(demand>available?demand-available:0n)}
  })
}
