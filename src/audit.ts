export const MAX_ROWS = 500
export const MAX_LENGTH = 100
export const sample = ['09000000001','۰۹۰۰۰۰۰۰۰۰۱','+۹۸ ۹۰۰ ۰۰۰ ۰۰۰۱','0098-900-000-0001','٠٩٠٠٠٠٠٠٠٠٢','+98 900 000 0002','09000000003','+1 900 000 0001','09000000001 ext 2','+98 09000000001'].join('\n')
export type Reason = 'too-long' | 'characters' | 'shape'
export type Normalized = {ok:true; canonical:string} | {ok:false; reason:Reason}
export function normalizePhone(raw:string):Normalized {
  if(raw.length>MAX_LENGTH) return {ok:false,reason:'too-long'}
  const value=raw.replace(/^ +| +$/g,'').replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632))
  if(!/^\+?\d+(?:[ -]\d+)*$/.test(value)) return {ok:false,reason:'characters'}
  const d=value.replace(/[ -]/g,'')
  if(/^09\d{9}$/.test(d))return {ok:true,canonical:'+98'+d.slice(1)}
  if(/^\+989\d{9}$/.test(d))return {ok:true,canonical:d}
  if(/^00989\d{9}$/.test(d))return {ok:true,canonical:'+'+d.slice(2)}
  return {ok:false,reason:'shape'}
}
export function auditPhones(text:string){
  const lines=text.split(/\r?\n/), groups=new Map<string,{id:string;canonical:string;lines:number[];aliases:Set<string>}>()
  const rejected:{line:number;reason:Reason}[]=[]
  let blank=0
  for(const [index,raw] of lines.slice(0,MAX_ROWS).entries()){
    const line=index+1
    if(/^ *$/.test(raw)){blank++;continue}
    const n=normalizePhone(raw)
    if(!n.ok){rejected.push({line,reason:n.reason});continue}
    let g=groups.get(n.canonical)
    if(!g){g={id:'G'+(groups.size+1),canonical:n.canonical,lines:[],aliases:new Set()};groups.set(n.canonical,g)}
    g.lines.push(line);g.aliases.add(raw)
  }
  const results=Array.from(groups.values()).map(g=>({...g,distinct:g.aliases.size}))
  const accepted=results.reduce((sum,g)=>sum+g.lines.length,0)
  return {groups:results,rejected,accepted,blank,skipped:Math.max(0,lines.length-MAX_ROWS),duplicates:accepted-results.length,aliasGroups:results.filter(g=>g.distinct>1).length}
}
export function maskCanonical(value:string){return value.slice(0,5)+'•••••'+value.slice(-2)}
export function maskedExport(a:ReturnType<typeof auditPhones>){
  return {version:1,accepted:a.accepted,rejected:a.rejected,blank:a.blank,skipped:a.skipped,duplicates:a.duplicates,aliasGroups:a.aliasGroups,groups:a.groups.map(g=>({id:g.id,lines:g.lines,distinct:g.distinct}))}
}
