// Read or update the signed-in profile through /me; the auth interceptor supplies the identity token.


import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
    User,
    UserUpdateRequest
} from '../models/user.model';

@Injectable({
    providedIn: 'root'
})
export class UserService {

    private http = inject(HttpClient);

    private apiUrl = 'https://localhost:7140/api/users';

    getMyProfile(): Observable<User> {
        return this.http.get<User>(
            `${this.apiUrl}/me`
        );
    }

    updateMyProfile(
        request: UserUpdateRequest
    ): Observable<UserUpdateRequest> {

        return this.http.put<UserUpdateRequest>(
            `${this.apiUrl}/me`,
            request
        );
    }
}
