import { Injectable } from '@angular/core';

const TOKEN='token'
const User='user'
@Injectable({
  providedIn: 'root'
})
export class StorageService {

  constructor() { }



  static saveToken(token:string):void{

    window.localStorage.removeItem(TOKEN);
    window.localStorage.setItem(TOKEN,token);
  }

  static saveUser(user:any):void{
    window.localStorage.removeItem(User);
    window.localStorage.setItem(User,JSON.stringify(user));
  }


  static getToken():string{
    return localStorage.getItem(TOKEN) ?? '';
  }




  static getUser():any{
    return JSON.parse(localStorage.getItem(User) || '{}');
  }



  static getUSerRole():string{
    const user=this.getUser();
    if(user==null){return 'no user';}
    return user.role;
  }



  static getUSerProfile():string{
    const user=this.getUser();
    if(user==null){return 'no user';}
    return user.profile;
  }


  static isAdminLogin():boolean{
    if(this.getToken()==null){
      return false;
    }
    const role=this.getUSerRole();
    return role=="Admin" ;
  }



  static isCustomerLogin():boolean{
    if(this.getToken()==null){
      return false;
    }
    const role=this.getUSerRole();
    return role=="Customer";

  }

static logout(){
    window.localStorage.removeItem(TOKEN);
    window.localStorage.removeItem(User);
}


}
