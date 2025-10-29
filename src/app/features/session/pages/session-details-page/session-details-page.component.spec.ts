import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SessionDetailsPageComponent } from './session-details-page.component';

describe('SessionDetailsPageComponent', () => {
  let component: SessionDetailsPageComponent;
  let fixture: ComponentFixture<SessionDetailsPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SessionDetailsPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SessionDetailsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
