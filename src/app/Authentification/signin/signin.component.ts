import { AuthService } from 'src/app/auth-services/auth-service/auth.service';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { StorageService } from 'src/app/auth-services/storage-service/storage.service';

@Component({
  selector: 'app-signin',
  templateUrl: './signin.component.html',
  styleUrls: ['./signin.component.css']
})
export class SigninComponent {
  constructor(private auth :AuthService,private router:Router) { }

  loginForm=new FormGroup({
email:new FormControl(null,[Validators.required]),
  password:new FormControl(null,[Validators.required])
})

 onLogin()  {
this.auth.login(this.loginForm.value).subscribe((res)=>{
  console.log(res);
  if(res.userId!=null){
    const user={
      id:res.userId,
      role:res.userRole,
      profile: res.profile
    }
    console.log(user);
    StorageService.saveToken(res.jwt);
StorageService.saveUser(user);
  if(StorageService.isAdminLogin()){
    this.router.navigateByUrl("/dashboard/signup")

  }else if (StorageService.isCustomerLogin()) {
    this.router.navigateByUrl("/dashboard")

  }

}
else{
     console.log("wrong credentiels");
}



})

}
}
