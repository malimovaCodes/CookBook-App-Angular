import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemRecipesComponent } from './system-recipes.component';

describe('SystemRecipesComponent', () => {
  let component: SystemRecipesComponent;
  let fixture: ComponentFixture<SystemRecipesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SystemRecipesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SystemRecipesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
