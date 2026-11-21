import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { ProductsComponent } from './pages/products/products.component';
import { ProductDetailsComponent } from './pages/product-details/product-details.component';
import { CartComponent } from './pages/cart/cart.component';
import { CheckoutComponent } from './pages/checkout/checkout.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { EditProfileComponent } from './pages/profile/edit-profile/edit-profile.component';
import { SellerDashboardComponent } from './pages/seller-dashboard/seller-dashboard.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { OverviewComponent } from './pages/profile/overview/overview.component';
import { OrdersComponent } from './pages/profile/orders/orders.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { authGuard } from './auth/auth.guard';
import { SellerProductsComponent } from './pages/seller-dashboard/seller-products/seller-products.component';
import { AddProductComponent } from './pages/seller-dashboard/add-product/add-product.component';
import { guestGuard } from './auth/guest.guard';
import { EditProductComponent } from './pages/seller-dashboard/edit-product/edit-product.component';
import { SellerOrdersComponent } from './pages/seller-dashboard/seller-orders/seller-orders.component';

export const routes: Routes = [
    {
        path: "",
        redirectTo: "home", pathMatch: "full"
    },
    {
        path: "home",
        component: HomeComponent,
    },
    {
        path: "login",
        component: LoginComponent,
        canActivate: [guestGuard]
    },
    {
        path: "register",
        component: RegisterComponent,
        canActivate: [guestGuard]
    },
    {
        path: "products",
        component: ProductsComponent,
    },
    {
        path: "products/:id",
        component: ProductDetailsComponent
    },
    {
        path: "cart",
        component: CartComponent,
        canActivate: [authGuard]
    },
    {
        path: "checkout",
        component: CheckoutComponent,
        canActivate: [authGuard]
    },

    {
        path: 'profile',
        component: ProfileComponent,
        canActivate: [authGuard],
        children: [
            { path: '', pathMatch: 'full', component: OverviewComponent },
            { path: 'orders', component: OrdersComponent },
            { path: 'edit', component: EditProfileComponent }
        ]
    }
    ,

    {
        path: 'sell',
        component: SellerDashboardComponent,
        canActivate: [authGuard],
        children: [
            {
                path: '',
                pathMatch: 'full',
                redirectTo: 'products'
            },
            {
                path: 'products',
                component: SellerProductsComponent
            },
            {
                path: 'products/add',
                component: AddProductComponent
            },
            {
                path: 'products/:id/edit',
                component: EditProductComponent
            },
            {
                path: 'orders',
                component: SellerOrdersComponent
            }
        ],
    },
    {
        path: '**',
        component: NotFoundComponent
    },
];
