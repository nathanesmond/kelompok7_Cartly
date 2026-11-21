import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { CartComponent } from './cart.component';
import { Cart } from '../../models/cart.model';

describe('CartComponent', () => {
  let fixture: ComponentFixture<CartComponent>;
  let component: CartComponent;
  let http: HttpTestingController;
  const apiUrl = 'https://localhost:7140/api/cart';
  const cart: Cart = {
    cartId: 1, totalItems: 2, totalPrice: 200000, discount: 10000, totalAmount: 190000,
    membership: { tier: 'SILVER', spending: 10000000, discountRate: 0.05, discountLimit: 150000,
      nextTier: 'GOLD', nextTierMinimum: 50000000, remaining: 40000000, progress: 0 },
    items: [{ cartItemId: 7, productId: 2, productName: 'Desk', price: 100000, image: '',
      quantity: 2, subtotal: 200000, stock: 5, status: true }]
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CartComponent, HttpClientTestingModule],
      providers: [provideRouter([])]
    }).compileComponents();
    fixture = TestBed.createComponent(CartComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(apiUrl).flush(structuredClone(cart));
  });
  afterEach(() => http.verify());

  it('renders missing images and legacy membership data without blanking the page', () => {
    component.cart = { ...structuredClone(cart), membership: undefined } as unknown as Cart;
    component.cart.items[0].image = null as unknown as string;
    expect(() => fixture.detectChanges()).not.toThrow();
    expect(fixture.nativeElement.textContent).toContain('Desk');
    expect(fixture.nativeElement.textContent).toContain('Restart the backend');
    expect(component.canCheckout).toBeFalse();
    expect(component.imageUrl(null)).toContain('product-placeholder');
  });

  it('uses backend membership totals and permits valid checkout', () => {
    expect(component.cart?.totalAmount).toBe(190000);
    expect(component.cart?.membership.tier).toBe('SILVER');
    expect(component.canCheckout).toBeTrue();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('SILVER');
  });

  it('updates quantity through the API and prevents concurrent changes', () => {
    const input = document.createElement('input');
    input.value = '3';
    component.updateQuantity(component.cart!.items[0], { target: input } as unknown as Event);
    expect(component.isSaving).toBeTrue();
    const request = http.expectOne(apiUrl + '/7');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ quantity: 3 });
    request.flush({ ...cart, totalItems: 3, totalPrice: 300000, totalAmount: 285000 });
    expect(component.cart?.totalAmount).toBe(285000);
    expect(component.isSaving).toBeFalse();
  });

  it('keeps the last saved quantity when the server rejects an update', () => {
    const input = document.createElement('input');
    input.value = '3';
    component.updateQuantity(component.cart!.items[0], { target: input } as unknown as Event);
    http.expectOne(apiUrl + '/7').flush({ message: 'Insufficient product stock.' },
      { status: 409, statusText: 'Conflict' });
    expect(input.value).toBe('2');
    expect(component.errorMessage).toBe('Insufficient product stock.');
    expect(component.isSaving).toBeFalse();
  });

  it('removes through the API then refreshes server totals', () => {
    component.removeItem(component.cart!.items[0]);
    const request = http.expectOne(apiUrl + '/7');
    expect(request.request.method).toBe('DELETE');
    request.flush({ message: 'Removed' });
    http.expectOne(apiUrl).flush({ ...cart, items: [], totalItems: 0, totalPrice: 0, totalAmount: 0 });
    expect(component.canCheckout).toBeFalse();
  });
});
