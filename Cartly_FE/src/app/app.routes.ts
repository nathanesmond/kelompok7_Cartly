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

export const routes: Routes = [
    {
        path: "",
        component: HomeComponent
    },
    {
        path: "products",
        component: ProductsComponent
    },
    {
        path: "products/:id",
        component: ProductDetailsComponent
    },
    {
        path: "cart",
        component: CartComponent
    },
    {
        path: "checkout",
        component: CheckoutComponent
    },

    {
        path: 'profile',
        component: ProfileComponent,
        children: [
            { path: '', pathMatch: 'full', component: OverviewComponent },
            { path: 'orders', component: OrdersComponent },
            { path: 'edit', component: EditProfileComponent }
        ]
    }
    ,

    {
        path: "seller",
        component: SellerDashboardComponent
    },
    {
        path: '**',
        component: NotFoundComponent
    },
];
