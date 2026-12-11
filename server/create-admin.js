import { openStore,createUser } from './store.js';
const { REBIRTH_ADMIN_EMAIL:email, REBIRTH_ADMIN_PASSWORD:password, REBIRTH_ADMIN_NAME:name='Store administrator' }=process.env;
if(!email||!password){
  console.error('Set REBIRTH_ADMIN_EMAIL and REBIRTH_ADMIN_PASSWORD before running this command.');
  process.exitCode=1;
}else{
  const db=openStore();
  try{const user=await createUser(db,{email,password,name},'admin');console.log('Created administrator '+user.email);}
  catch(error){console.error(error.message);process.exitCode=1;}
  finally{db.close();}
}
