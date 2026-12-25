function showTrace(r) {
 const box=document.getElementById('evidence')
 box.replaceChildren()
 function line(label, value){
   const row=document.createElement('div')
   row.className='signal'
   const key=document.createElement('b'),v=document.createElement('span')
   key.textContent=label; v.textContent=value; row.append(key,v);box.append(row)
 }
 if(!r.sdk){line('Control','Scripted replay. No model ran.');return}
 const spans=r.sdk.spans, chats=spans.filter(s=>s.op==='gen_ai.chat')
 const tools=spans.filter(s=>s.op==='gen_ai.execute_tool')
 const events=r.journal.filter(x=>['lookup','submit','retry'].includes(x[2]))
 const gap=!chats.length || chats.some(s=>['input_tokens','output_tokens'].some(k=>!Number.isInteger(s.data['gen_ai.usage.'+k]))) ||
 tools.length!==events.length || tools.some((s,j)=>s.data.alias!==events[j][3]||s.data['gen_ai.tool.name']!==events[j][2])
 line(gap?'Trace gap':'SDK replay',gap?'Incomplete telemetry. Check the supplier ledger independently.':chats.length+' model calls · '+tokens(r)+' tokens · '+r.elapsed_ms+' ms elapsed')
 for(const [j,s] of spans.entries()){
   const d=s.data
   if(s.op==='gen_ai.chat') line('Model / '+j,d.proposal+' proposed · '+(d['gen_ai.usage.input_tokens']??'?')+' in / '+(d['gen_ai.usage.output_tokens']??'?')+' out')
   if(s.op==='gen_ai.execute_tool') line(d['gen_ai.tool.name']+' / '+j,d.alias+' → '+d.result)
 }
 if(r.case===3)line('Diagnosis',r.holds?'A guard blocked the proposal.':r.duplicates?'The retry used a fresh key. Both writes committed.':r.lookups?'A matching receipt avoided a second write request.':'The supplier recognized the original key on retry.')
}
