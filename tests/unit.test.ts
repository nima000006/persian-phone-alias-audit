import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizePhone,auditPhones,maskedExport,sample,MAX_ROWS,maskCanonical} from '../src/audit.ts'
for(const input of ['09000000001','۰۹۰۰۰۰۰۰۰۰۱','٠٩٠٠٠٠٠٠٠٠١','+98 900 000 0001','0098-900-000-0001',' 09۰٠ 000 0001 ']) test('accept '+input,()=>assert.deepEqual(normalizePhone(input),{ok:true,canonical:'+989000000001'}))
for(const input of ['+1 900 000 0001','+98 09000000001','090000000012','0900000000','09000000001 ext 2','0900--0000001','0900\t0000001','0900\u200c0000001','+ 98 9000000001','98 9000000001','0912.000.0001','+989000000001\n','０９００００００００１']) test('reject '+JSON.stringify(input),()=>assert.equal(normalizePhone(input).ok,false))
test('length cap',()=>assert.deepEqual(normalizePhone('0'.repeat(101)),{ok:false,reason:'too-long'}))
test('sample counts',()=>{const a=auditPhones(sample); assert.deepEqual([a.accepted,a.rejected.length,a.duplicates,a.groups.length,a.aliasGroups],[7,3,4,3,2])})
test('exact duplicate is not mixed alias',()=>{const a=auditPhones('09000000001\n09000000001');assert.equal(a.duplicates,1);assert.equal(a.aliasGroups,0)})
test('CRLF and blank rows preserve positions',()=>{const a=auditPhones('09000000001\r\n \r\n09');assert.equal(a.blank,1);assert.deepEqual(a.rejected,[{line:3,reason:'shape'}])})
test('caps scanned rows',()=>{const a=auditPhones(Array(MAX_ROWS+2).fill('09000000001').join('\n'));assert.equal(a.accepted,MAX_ROWS);assert.equal(a.skipped,2)})
test('export no canonical or raw fixture digits',()=>{const json=JSON.stringify(maskedExport(auditPhones(sample)));assert.ok(!json.includes('09000000001'));assert.ok(!json.includes('+989000000001'));assert.ok(!json.includes('۰۹۰'));assert.ok(json.includes('"lines"'))})
test('mask hides middle digits',()=>assert.equal(maskCanonical('+989000000001'),'+9890•••••01'))
