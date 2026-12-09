
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { LoginRequest } from '../../models/auth.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  loginData: LoginRequest = {
    email: '',
    password: ''
  };

  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  onLogin(): void {
    this.errorMessage = '';

    this.authService.login(this.loginData).subscribe({
      next: (response) => {

        // Admin navigation remains unchanged.
        if (response.role === 'Admin') {
          this.router.navigate(['/admin/products']);
          return;
        }

        // Get the page the customer originally wanted to visit.
        const returnUrl =
          this.route.snapshot.queryParamMap.get('returnUrl');

        const addAfterLogin =
          this.route.snapshot.queryParamMap.get('addAfterLogin');

        // Return to the selected product and automatically add it.
        if (
          returnUrl &&
          returnUrl.startsWith('/') &&
          !returnUrl.startsWith('//') &&
          !returnUrl.includes('\\') &&
          addAfterLogin === 'true'
        ) {
          const targetUrl = this.router.parseUrl(returnUrl);

          targetUrl.queryParams = {
            ...targetUrl.queryParams,
            addToCart: 'true'
          };

          this.router.navigateByUrl(targetUrl);
          return;
        }

        // Normal customer login.
        this.router.navigate(['/customer']);
      },

      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Invalid email or password';
      }
    });
  }
}
