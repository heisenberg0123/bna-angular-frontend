import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { AuthService } from 'src/app/auth-services/auth-service/auth.service';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  signupForm: FormGroup;

constructor(private service: AuthService) {
  this.signupForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    profile: new FormControl('', [Validators.required]), // <-- add this line
    checkPassword: new FormControl('', [Validators.required, Validators.minLength(6)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6), this.checkPasswordMatchValidator()]),
  });
}
  checkPasswordMatchValidator() {
    return (control: AbstractControl): ValidationErrors | null => {
      const password = this.signupForm?.get('password')?.value; // Get password value
      const checkPassword = control.value; // Get checkPassword value

      return password === checkPassword ? null : { passwordMismatch: true };
    };
  }

  register() {
if(this.signupForm.valid){
  this.service.signup(this.signupForm.value).subscribe((res)=>{

    console.log(this.signupForm.value);
    if(res.id!==null){  window.alert("Your registration is successful!");


    }

    else {
  window.alert("Your registration failed!");    }
  })
}

}
}
