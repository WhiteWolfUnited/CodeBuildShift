import { Routes } from '@angular/router';
import { AboutMeComponent } from './component/about-me/about-me.component';
import { AppComponent } from './app.component';
import { HomeComponent } from './component/home/home.component';

export const routes: Routes = [
    { path: '', component: HomeComponent, pathMatch: 'full'},
    { path: 'about', component: AboutMeComponent },
];
