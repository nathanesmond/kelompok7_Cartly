import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { CheckoutComponent } from './checkout.component';

describe('CheckoutComponent', () => {
  let fixture: ComponentFixture<CheckoutComponent>;
  let component: CheckoutComponent;
  let http: HttpTestingController;
  const apiUrl = 'https://localhost:7140/api';
  const membership = { tier: 'SILVER', spending: 10000000, discountRate: 0.05, discountLimit: 150000,
    nextTier: 'GOLD', nextTierMinimum: 50000000, remaining: 40000000, progress: 0 };
  const cart = { cartId: 1, totalItems: 1, totalPrice: 100000, discount: 5000, totalAmount: 95000,
    membership, items: [{ cartItemId: 1, productId: 2, productName: 'Desk', quantity: 1,
      price: 100000, subtotal: 100000, stock: 5, status: true, image: '' }] };
  const user = { name: 'Test Buyer', phone: '', address: '', membership };
  const pending = { orderId: 3, orderNumber: 100003, paymentId: 4, status: 'AWAITING_PAYMENT',
    paymentStatus: 'PENDING', paymentMethod: 'TRANSFER', total: 95000, subTotal: 100000,
    discount: 5000, orderDate: '2026-01-01T00:00:00Z', items: [] };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckoutComponent, HttpClientTestingModule],
      providers: [provideRouter([])]
    }).compileComponents();
    fixture = TestBed.createComponent(CheckoutComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  function load(orders: unknown[] = []): void {
    fixture.detectChanges();
    http.expectOne(apiUrl + '/cart').flush(cart);
    const request = http.expectOne(req => req.url === apiUrl + '/orders/mine');
    expect(request.request.params.get('status')).toBe('AWAITING_PAYMENT');
    request.flush(structuredClone(orders));
    http.expectOne(apiUrl + '/users/me').flush(user);
  }

  it('simulates card payment without sending card fields', () => {
    load();
    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('#sampleCard') as HTMLInputElement;
    card.value = 'anything';
    component.pay();
    const request = http.expectOne(apiUrl + '/checkout');
    expect(request.request.body).toEqual({ paymentMethod: 'CREDIT_CARD' });
    request.flush({ ...pending, orderStatus: 'AWAITING_PAYMENT', totalAmount: 95000, items: [] });
    http.expectOne(apiUrl + '/payment/4/confirm').flush({ success: true, message: 'Confirmed' });
    http.expectOne(apiUrl + '/cart').flush({ ...cart, items: [] });
    http.expectOne(apiUrl + '/users/me').flush(user);
    expect(component.order?.paymentStatus).toBe('SUCCESS');
  });

  it('recovers unpaid orders on reload without creating another order', () => {
    load([pending]);
    expect(component.order?.paymentId).toBe(4);
    component.placeOrder();
    http.expectNone(apiUrl + '/checkout');
  });

  it('submits only the selected method and displays server-calculated totals', () => {
    load();
    component.paymentMethod = 'E_WALLET';
    component.placeOrder();
    const request = http.expectOne(apiUrl + '/checkout');
    expect(request.request.body).toEqual({ paymentMethod: 'E_WALLET' });
    request.flush({ ...pending, orderStatus: 'AWAITING_PAYMENT', totalAmount: 94000, items: [] });
    expect(component.order?.total).toBe(94000);
  });

  it('confirms payment and refreshes membership and cart', () => {
    load([pending]);
    component.confirmPayment();
    component.confirmPayment();
    const request = http.expectOne(apiUrl + '/payment/4/confirm');
    expect(request.request.method).toBe('POST');
    request.flush({ success: true, message: 'Confirmed' });
    expect(component.order?.status).toBe('PACKAGED');
    http.expectOne(apiUrl + '/cart').flush({ ...cart, items: [], totalItems: 0 });
    http.expectOne(apiUrl + '/users/me').flush({ ...user, membership: { ...membership, tier: 'GOLD' } });
    expect(component.user?.membership.tier).toBe('GOLD');
    expect(component.cart?.items.length).toBe(0);
  });

  it('cancels payment and preserves the cart', () => {
    load([pending]);
    component.cancelPayment();
    http.expectOne(apiUrl + '/payment/4/cancel').flush({ success: true, message: 'Cancelled' });
    http.expectOne(apiUrl + '/cart').flush(cart);
    http.expectOne(apiUrl + '/users/me').flush(user);
    expect(component.order?.status).toBe('CANCELLED');
    expect(component.cart?.items.length).toBe(1);
  });

  it('keeps unpaid orders recoverable after an API error', () => {
    load([pending]);
    component.confirmPayment();
    http.expectOne(apiUrl + '/payment/4/confirm').flush({ message: 'Insufficient stock.' },
      { status: 409, statusText: 'Conflict' });
    expect(component.order?.paymentStatus).toBe('PENDING');
    expect(component.errorMessage).toBe('Insufficient stock.');
    expect(component.isSaving).toBeFalse();
  });
});
