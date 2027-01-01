import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { RangeChart } from './range-chart';

describe('RangeChart', () => {
  let fixture: ComponentFixture<RangeChart>;

  async function show(age: number): Promise<void> {
    fixture ??= TestBed.createComponent(RangeChart);
    fixture.componentRef.setInput('age', age);
    await fixture.whenStable();
  }

  beforeEach(() => (fixture = TestBed.createComponent(RangeChart)));

  const reading = () => fixture.nativeElement.querySelector('.reading').textContent;
  const slider = () => fixture.nativeElement.querySelector('input') as HTMLInputElement;

  it("starts at the visitor's age and fast-forwards", async () => {
    await show(34);
    expect(reading()).toBe('At 34: 24–54');

    slider().value = '45';
    slider().dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(reading()).toBe('At 45: 30–76');

    await show(30);
    expect(reading()).toBe('At 30: 22–46');
    expect(slider().value).toBe('30');
  });

  it('never shows an age below 18', async () => {
    await show(18);

    expect(reading()).toBe('At 18: 18–22');
  });

  it('reaches as far as an age above 80', async () => {
    await show(100);

    expect(slider().max).toBe('100');
    expect(slider().value).toBe('100');
  });
});
