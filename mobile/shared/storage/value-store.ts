/** Anything that can hold one validated value: a JSON file on desktop, localStorage on the web. */
export interface ValueStore<T> {
  get(): T;
  set(next: T): T;
}
