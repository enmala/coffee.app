import { describe, test, expect } from 'vitest';
import { isDeepEqual, cloneFormData } from '../src/utils/formUtils';

describe('isDeepEqual', () => {
  test('returns true for identical primitives', () => {
    expect(isDeepEqual(1, 1)).toBe(true);
    expect(isDeepEqual('a', 'a')).toBe(true);
    expect(isDeepEqual(null, null)).toBe(true);
    expect(isDeepEqual(undefined, undefined)).toBe(true);
  });

  test('returns false for different primitives', () => {
    expect(isDeepEqual(1, 2)).toBe(false);
    expect(isDeepEqual('a', 'b')).toBe(false);
    expect(isDeepEqual(null, undefined)).toBe(false);
    expect(isDeepEqual(0, false)).toBe(false);
  });

  test('compares nested objects by value, not reference', () => {
    const a = { name: 'V60', steps: [{ title: 'Bloomer', water_g: 50 }] };
    const b = { name: 'V60', steps: [{ title: 'Bloomer', water_g: 50 }] };
    expect(isDeepEqual(a, b)).toBe(true);
  });

  test('detects changes in nested values', () => {
    const a = { steps: [{ water_g: 50 }] };
    const b = { steps: [{ water_g: 60 }] };
    expect(isDeepEqual(a, b)).toBe(false);
  });

  test('ignores object key order', () => {
    expect(isDeepEqual({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true);
  });

  test('detects extra or missing keys', () => {
    expect(isDeepEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(isDeepEqual({ a: 1, b: 2 }, { a: 1 })).toBe(false);
  });

  test('compares arrays element-wise', () => {
    expect(isDeepEqual([1, 2, 3], [1, 2, 3])).toBe(true);
    expect(isDeepEqual([1, 2, 3], [1, 2])).toBe(false);
    expect(isDeepEqual([1, 2, 3], [1, 3, 2])).toBe(false);
  });

  test('array vs object mismatch returns false', () => {
    expect(isDeepEqual([], {})).toBe(false);
    expect(isDeepEqual({}, [])).toBe(false);
  });

  test('null vs object returns false', () => {
    expect(isDeepEqual(null, {})).toBe(false);
    expect(isDeepEqual({}, null)).toBe(false);
  });
});

describe('cloneFormData', () => {
  test('deep clones nested structures', () => {
    const original = { name: 'V60', steps: [{ title: 'Paso 1', water_g: 50 }] };
    const clone = cloneFormData(original);

    expect(clone).toEqual(original);
    expect(clone).not.toBe(original);
    expect(clone.steps).not.toBe(original.steps);
    expect(clone.steps[0]).not.toBe(original.steps[0]);
  });

  test('returns primitives unchanged', () => {
    expect(cloneFormData(5)).toBe(5);
    expect(cloneFormData('texto')).toBe('texto');
    expect(cloneFormData(null)).toBe(null);
  });
});