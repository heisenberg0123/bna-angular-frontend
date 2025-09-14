import { Component } from '@angular/core';
import { StorageService } from 'src/app/auth-services/storage-service/storage.service';

@Component({
  selector: 'app-dashboard-nav-bar',
  templateUrl: './dashboard-nav-bar.component.html',
  styleUrls: ['./dashboard-nav-bar.component.css']
})
export class DashboardNavBarComponent {

constructor(){}
q=true
vv(){
  if (StorageService.getUSerProfile() == "admin"){
this.q=false
  }
}
ngOnInit(){
  this.vv()
}
}
