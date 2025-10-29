import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SessionWizardComponent } from './session-wizard.component';

describe('SessionWizardComponent', () => {
  let component: SessionWizardComponent;
  let fixture: ComponentFixture<SessionWizardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SessionWizardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SessionWizardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
