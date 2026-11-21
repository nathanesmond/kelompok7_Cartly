import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrdersListComponent } from './orders-list.component';

describe('OrdersListComponent', () => {
  let component: OrdersListComponent;
  let fixture: ComponentFixture<OrdersListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrdersListComponent]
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

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
