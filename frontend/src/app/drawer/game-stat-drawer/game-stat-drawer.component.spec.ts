import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameStatDrawerComponent } from './game-stat-drawer.component';

describe('GameStatDrawerComponent', () => {
  let component: GameStatDrawerComponent;
  let fixture: ComponentFixture<GameStatDrawerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GameStatDrawerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GameStatDrawerComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
