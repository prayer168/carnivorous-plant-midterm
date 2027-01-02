// Public endpoint only. No student or teacher credential is bundled.
const classroomConfig={url:'https://wckehykutjepuwhkdyws.supabase.co',publishable:'sb_publishable_Qnrb2Ejxd2h6dx7NbLxncA__pgVUO0w'};

async function requestRoom(action,secret='',body={}){
 if(localDemo)return presentation(action,secret,body);
 if(location.protocol!=='https:')throw Error('正式班級限使用 HTTPS。');
 const local=(!classroomConfig&&location.protocol!=='file:');
 if(!local&&!classroomConfig)throw Error('離線模式，尚未設定班級服務。');
 const url=local?'/api/'+action:classroomConfig.url+'/rest/v1/rpc/plant_classroom';
 const headers={'Content-Type':'application/json'};
 if(local&&secret)headers.Authorization='Bearer '+secret;
 if(!local)headers.apikey=classroomConfig.publishable;
 const response=await fetch(url,{method:'POST',headers,cache:'no-store',credentials:'omit',
 body:JSON.stringify(local?body:{action,secret,payload:body}),signal:AbortSignal.timeout(15000)});
 if(response.status===409)throw Error('代號已存在');
 if([401,403].includes(response.status))throw Error('連線碼無效，請重新登入');
 if(!response.ok)throw Error('服務暫時無法使用');
 const result=await response.json();
 if(result?.error)throw Error(result.error);
 return result
}
