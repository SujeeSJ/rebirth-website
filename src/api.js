export async function api(path,{method='GET',data}={}){
  const response=await fetch('/api/'+path,{
    method,
    headers:data===undefined?undefined:{'Content-Type':'application/json','X-Rebirth-Request':'1'},
    body:data===undefined?undefined:JSON.stringify(data),
  });
  const result=await response.json();
  if(!response.ok)throw new Error(result.error??'The store is unavailable.');
  return result;
}
