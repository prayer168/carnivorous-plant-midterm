// Only the selected classroom is sent to, or received from, the teacher RPC.
let roomId='',roomList=[],batch=[],issued=[],batchRoom='',busyBatch=false;
function resetSelection(){
 chosen='';roster=[];$('search').value='';$('state').selectedIndex=0;$('kind').selectedIndex=0;
 $('timeline').replaceChildren();$('person').textContent='';$('seen').textContent='';show()
}
function switchTo(id){
 roomId=id;roomName=roomList.find(r=>r.id===id)?.title||'';
 $('room').textContent=roomName;resetSelection();refresh()
}
$('rooms').onchange=()=>switchTo($('rooms').value);
function roomDialog(edit){
 $('roomDialog').dataset.mode=edit?'rename_room':'new_room';
 $('roomAction').textContent=edit?'修改班名':'新增班級';
 $('titleInput').value=edit?roomName:'';
 $('roomError').textContent='';$('roomDialog').showModal()
}
$('addRoom').onclick=()=>roomDialog(false);
$('editRoom').onclick=()=>roomDialog(true);
$('roomForm').onsubmit=async event=>{
 event.preventDefault();$('applyRoom').disabled=true;
 try{
  const r=await requestRoom($('roomDialog').dataset.mode,token,{title:$('titleInput').value.trim(),room:roomId});
  $('roomDialog').close();roomId=r.id;roomName=$('titleInput').value.trim();$('room').textContent=roomName;resetSelection();await refresh()
 }catch(err){$('roomError').textContent=err.message}
 finally{$('applyRoom').disabled=false}
};
function clearBatch(){
 batch=[];issued=[];$('pasted').value='';$('uploadRoster').value='';
 $('preview').textContent='';$('issued').replaceChildren();$('batchForm').hidden=false;
 $('saveCodes').hidden=true;$('importNow').disabled=true
}
$('batch').onclick=()=>{
 clearBatch();batchRoom=roomName;
 $('batchTitle').textContent='匯入學生 · '+batchRoom;
 $('importDialog').showModal()
};
$('importDialog').onclose=clearBatch;
$('importDialog').oncancel=e=>{if(busyBatch)e.preventDefault()};
function previewRows(){
 const values=$('pasted').value.replace(/^\uFEFF/,'').split(/\r?\n/).filter(s=>s.trim()).map(s=>s.split(/[,\t]/).map(x=>x.trim().replace(/^"(.*)"$/,'$1').trim()));
 let col=values[0]?.findIndex(s=>['學生代號','代號','座號','alias'].includes(s.toLowerCase()))??-1;
 if(col>=0)values.shift();
 else if(values.some(row=>row.length!==1)){batch=[];$('preview').textContent='多欄名單請在首列標明「學生代號」。';$('importNow').disabled=true;return}
 const seen=new Set(roster.map(p=>p.alias)),errors=[];batch=[];
 values.forEach((row,i)=>{
  const a=row[Math.max(col,0)]||'';
  if(!/^[A-Za-z0-9一-龥 _-]{1,18}$/.test(a))errors.push('第 '+(i+1)+' 筆代號無效');
  else if(seen.has(a))errors.push('第 '+(i+1)+' 筆重複 · '+a);
  else{seen.add(a);batch.push(a)}
 });
 if(values.length>100)errors.unshift('每次最多 100 人');
 $('preview').textContent=errors.length?'請修正後再匯入。'+errors.slice(0,6).join('、'):'預計新增 '+batch.length+' 人　'+batch.join('、');
 $('importNow').disabled=!!errors.length||!batch.length
}
$('pasted').oninput=previewRows;
$('uploadRoster').onchange=async()=>{
 const file=$('uploadRoster').files[0];if(!file)return;
 $('pasted').value='';$('importNow').disabled=true;$('preview').textContent='讀取中…';
 try{
  if(file.size>2097152)throw Error('檔案請小於 2 MB');
  if(/\.xlsx$/i.test(file.name)){
   const book=new ExcelJS.Workbook();await book.xlsx.load(await file.arrayBuffer());
   const sheet=book.worksheets[0],rows=[];
   if(!sheet||sheet.rowCount>1000||sheet.columnCount>100)throw Error('請只保留名單資料');
   const first=sheet.getRow(1).values;
   const idx=first.findIndex(v=>['學生代號','代號','座號','alias'].includes(String(v).trim().toLowerCase()));
   if(idx<1&&sheet.columnCount>1)throw Error('多欄檔案請在第一列標明「學生代號」。');
   sheet.eachRow((row,n)=>{
    if(idx>0&&n===1)return;
    const cell=row.getCell(idx>0?idx:1);
    if(cell.formula||/[\t\r\n,]/.test(cell.text))throw Error('第 '+n+' 列請使用純文字代號');
    if(!cell.text.trim())throw Error('第 '+n+' 列缺少代號');
    rows.push(cell.text)
   });
   $('pasted').value='學生代號\n'+rows.join('\n')
  }else $('pasted').value=await file.text();
  previewRows()
 }catch(e){$('preview').textContent='名單讀取失敗。'+e.message}
};
$('importNow').onclick=async()=>{
 previewRows();if($('importNow').disabled||busyBatch)return;
 busyBatch=true;$('batchForm').disabled=true;$('dismissBatch').disabled=true;
 try{
  const result=await requestRoom('batch',token,{room:roomId,aliases:batch});
  issued=result.issued;
  $('batchForm').hidden=true;$('saveCodes').hidden=false;
  $('issued').textContent='已新增 '+issued.length+' 人。連線碼只顯示一次，請先下載並個別發放。\n\n'+issued.map(p=>p.alias+'　'+p.code).join('\n');
  $('search').value='';$('state').selectedIndex=0;refresh()
 }catch(e){$('preview').textContent=e.message+'。請更新名單確認後再試。'}
 finally{busyBatch=false;$('batchForm').disabled=false;$('dismissBatch').disabled=false}
};
function sheet(book,title,headers,widths,rows,freeze=1){
 const s=book.addWorksheet(title,{views:[{state:'frozen',xSplit:freeze,ySplit:1,showGridLines:false}]});
 widths.forEach((w,i)=>s.getColumn(i+1).width=w);
 s.addRow(headers);s.addRows(rows);
 s.autoFilter={from:{row:1,column:1},to:{row:1,column:headers.length}};
 s.eachRow((row,n)=>{
  row.height=n===1?32:Math.min(400,Math.max(25,...row.values.slice(1).filter(v=>v!=null).map(v=>typeof v==='string'?18*(Math.ceil(v.length/38)+v.split('\n').length-1):24)));
  row.eachCell({includeEmpty:true},c=>{
   c.font={name:'Microsoft JhengHei',size:10,bold:n===1,color:{argb:n===1?'FFFFFFFF':'FF173D35'}};
   c.fill={type:'pattern',pattern:'solid',fgColor:{argb:n===1?'FF155746':n%2?'FFF0F6EF':'FFFFFFFF'}};
   c.alignment={vertical:'middle',wrapText:true};
  })
 });
 return s
}
async function download(book,name){
 const bytes=await book.xlsx.writeBuffer();
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
 a.download=name+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
$('template').onclick=()=>{
 const book=new ExcelJS.Workbook();
 sheet(book,'名單',['學生代號'],[28],[['A01'],['A02'],['A03']],0);
 return download(book,'學生代號範本')
};
$('saveCodes').onclick=()=>{
 const book=new ExcelJS.Workbook();
 sheet(book,'個人連線碼',['班級','學生代號','個人連線碼（請保密）'],[28,22,60],issued.map(p=>[batchRoom,p.alias,p.code]));
 return download(book,batchRoom+'-連線碼-請保密')
};
const stamp=t=>new Date(t+8*3600000).toISOString().slice(0,19).replace('T',' ');
$('excel').onclick=async()=>{
 const id=roomId,room=roomName;
 $('excel').disabled=true;
 try{
  const list=await requestRoom('roster',token,{room:id});
  if(id!==roomId||!token)return;
  const book=new ExcelJS.Workbook(),summary=[],matrix=[],details=[];
  for(const p of list){
   const done=new Set(p.events.filter(e=>e.kind==='完成'&&weeks[e.w-1][1]===e.i).map(e=>e.w));
   const count=k=>p.events.filter(e=>e.kind===k).length;
   summary.push([room,p.alias,done.size,done.size/36,count('實驗紀錄'),count('觀察筆記'),count('科學動畫'),count('模型操作'),p.events.length,p.seen?stamp(p.seen):'尚未同步',...Ledger.titles.slice(1).map((_,i)=>Ledger.stars(p.events,i+1))]);
   matrix.push([p.alias,...weeks.map((_,i)=>done.has(i+1)?'已完成':p.events.some(e=>e.w===i+1)?'進行中':'尚無紀錄')]);
   for(const e of p.events.sort((a,b)=>a.at-b.at))details.push([room,p.alias,e.w,weeks[e.w-1][0],Ledger.title(e,names[e.i]),e.kind,stamp(e.at),e.text])
  }
  const front=sheet(book,'班級總覽',['班級','學生代號','完成推薦任務週數','36 週完成率','實驗筆數','觀察筆數','動畫筆數','模型筆數','全部筆數','最近同步（臺灣時間）',...Ledger.titles.slice(1).map(n=>n+'星數')],[28,24,23,18,14,14,14,14,14,30,...Array(8).fill(20)],summary,2);
  front.getColumn(4).numFmt='0.0%';
  const grid=sheet(book,'每週進度',['學生代號',...weeks.map((_,i)=>'第 '+(i+1)+' 週')],[24,...weeks.map(()=>15)],matrix);
  grid.eachRow((row,r)=>{if(r>1)row.eachCell((cell,c)=>{
   if(c>1)cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:({'已完成':'FFDCEFE0','進行中':'FFFCEBC5','尚無紀錄':'FFF4F6F7'})[cell.value]}}
  })});
  sheet(book,'歷程明細',['班級','學生代號','週次','教案主題','活動','類型','臺灣時間','內容'],[28,24,10,36,27,17,26,82],details,2);
  await download(book,room+'-全班歷程-'+stamp(Date.now()).slice(0,10));
  $('notice').textContent='已匯出 '+room+' 全班 '+list.length+' 人，共 '+details.length+' 筆。含全部週次，不含連線碼。'
 }catch(e){$('notice').textContent='匯出失敗。'+e.message}
 finally{$('excel').disabled=false}
};