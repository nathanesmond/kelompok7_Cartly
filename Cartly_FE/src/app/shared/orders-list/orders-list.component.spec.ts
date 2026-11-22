import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { OrderHistory } from '../../models/order.model';
import { OrdersListComponent } from './orders-list.component';

describe('OrdersListComponent', () => {
  let component: OrdersListComponent;
  let fixture: ComponentFixture<OrdersListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrdersListComponent, HttpClientTestingModule]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OrdersListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('emits combined server filters and resets pagination', () => {
    const emit = spyOn(component.filtersChange, 'emit');
    component.searchTerm = ' desk ';
    component.selectedCategory = '3';
    component.startDate = '2026-01-01';
    component.endDate = '2026-01-31';
    component.currentPage = 4;
    component.selectStatus('SHIPPED');
    expect(emit).toHaveBeenCalledWith({
      keyword: 'desk', categoryId: 3, status: 'SHIPPED',
      startDate: '2026-01-01', endDate: '2026-01-31'
    });
    expect(component.currentPage).toBe(1);
  });

  it('clears every server filter', () => {
    const emit = spyOn(component.filtersChange, 'emit');
    component.searchTerm = 'desk';
    component.selectedCategory = '3';
    component.selectedStatus = 'SHIPPED';
    component.startDate = '2026-01-01';
    component.endDate = '2026-01-31';
    component.clearFilters();
    expect(emit).toHaveBeenCalledWith({
      keyword: '', categoryId: undefined, status: undefined,
      startDate: '', endDate: ''
    });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('only allows the appropriate role and state', () => {
    const order = { orderId: 8, status: 'PACKAGED' } as OrderHistory;
    expect(component.canConfirm(order)).toBeFalse();
    component.mode = 'seller';
    expect(component.canConfirm(order)).toBeTrue();
    order.status = 'SHIPPED';
    expect(component.canConfirm(order)).toBeFalse();
    component.mode = 'buyer';
    expect(component.canConfirm(order)).toBeTrue();
    order.status = 'DELIVERED';
    expect(component.canConfirm(order)).toBeFalse();
  });

  it('requires confirmation and prevents duplicate shipment requests', () => {
    const http = TestBed.inject(HttpTestingController);
    const updated = spyOn(component.orderUpdated, 'emit');
    component.mode = 'seller';
    component.requestConfirmation({ orderId: 8, status: 'PACKAGED' } as OrderHistory);
    http.expectNone('https://localhost:7140/api/orders/8/ship');
    component.confirmOrder();
    component.confirmOrder();
    const request = http.expectOne('https://localhost:7140/api/orders/8/ship');
    expect(request.request.method).toBe('POST');
    request.flush({ message: 'Shipped' });
    expect(updated).toHaveBeenCalledTimes(1);
    expect(component.pendingConfirmation).toBeNull();
    expect(component.updatingOrderId).toBeNull();
  });

  it('lets the buyer retry a failed receipt confirmation', () => {
    const http = TestBed.inject(HttpTestingController);
    const updated = spyOn(component.orderUpdated, 'emit');
    component.requestConfirmation({ orderId: 8, status: 'SHIPPED' } as OrderHistory);
    component.confirmOrder();
    http.expectOne('https://localhost:7140/api/orders/8/receive')
      .flush({ message: 'Order is not shipped.' }, { status: 409, statusText: 'Conflict' });
    expect(updated).not.toHaveBeenCalled();
    expect(component.actionError).toBe('Order is not shipped.');
    expect(component.pendingConfirmation?.orderId).toBe(8);
    expect(component.updatingOrderId).toBeNull();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
